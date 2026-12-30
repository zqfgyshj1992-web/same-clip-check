// node test.js source.mp4 [different.mp4 ...]   needs ffmpeg on the PATH
const {execFileSync:run}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const {W,H,compare}=require('./match.js'),T=fs.mkdtempSync(path.join(os.tmpdir(),'clip-')),FPS=4;
function frames(f){
  const b=run('ffmpeg',['-v','error','-i',f,'-vf',`fps=${FPS},scale=${W}:${H}:flags=area,format=gray`,'-f','rawvideo','-'],{maxBuffer:1e8});
  const r=[];for(let i=0;i+W*H<=b.length;i+=W*H)r.push(b.subarray(i,i+W*H));return r}
const [src,...others]=process.argv.slice(2),A=frames(src);
const edits=[['same file',[]],['4 s cut from the middle',['-ss','3','-t','4']],['240 px wide, heavy compression',['-vf','scale=240:-2','-crf','40']],
 ['brighter, more contrast',['-vf','eq=brightness=0.08:contrast=1.25']],['white caption bar on bottom 15%',['-vf','drawbox=y=ih*0.85:h=ih*0.15:w=iw:color=white:t=fill']],
 ['cropped 5% per side',['-vf','crop=iw*0.9:ih*0.9']],['cropped 15% per side',['-vf','crop=iw*0.7:ih*0.7']],['cropped 25% per side',['-vf','crop=iw*0.5:ih*0.5']],
 ['black bars to 9:16',['-vf','scale=360:-2,pad=360:640:0:(oh-ih)/2']],['mirrored',['-vf','hflip']],['sped up 1.25x',['-vf','setpts=PTS/1.25']],['mirrored + bars + 5% crop',['-vf','crop=iw*0.9:ih*0.9,hflip,scale=360:-2,pad=360:640:0:(oh-ih)/2']]];
const show=(n,r)=>console.log(n.padEnd(34),r?`${r.bits.toFixed(1).padStart(5)} bits  ${String(r.pairs).padStart(3)} pairs  starts ${(r.offset/FPS).toFixed(2)}s${r.mirrored?'  mirrored':''}`:'no result');
for(const [n,a] of edits){const o=path.join(T,'e.mp4');run('ffmpeg',['-v','error','-y','-i',src,...a,'-an','-pix_fmt','yuv420p',o]);show(n,compare(frames(o),A))}
for(const f of others)show('different: '+path.basename(f),compare(frames(f),A));
fs.rmSync(T,{recursive:true});
