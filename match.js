// Compare two clips by the look of their frames.
// Input: an array of frames, each a plain array of W*H grey values (0-255), sampled at the same rate.
const W=64,H=36;

// Bars added around a repost stay the same color for the whole clip. Find the box that isn't bars.
function pictureBox(frames){
  const lo=(vals)=>{let a=255,b=0;for(const v of vals){if(v<a)a=v;if(v>b)b=v}return b-a};
  const row=y=>{const v=[];for(const f of frames)for(let x=0;x<W;x++)v.push(f[y*W+x]);return lo(v)<14};
  const col=x=>{const v=[];for(const f of frames)for(let y=0;y<H;y++)v.push(f[y*W+x]);return lo(v)<14};
  let t=0,b=H,l=0,r=W;
  while(t<b-8&&row(t))t++;while(b>t+8&&row(b-1))b--;
  while(l<r-9&&col(l))l++;while(r>l+9&&col(r-1))r--;
  return {l,t,r,b};
}
// Average the box down to 9x8, then ask of each cell: is it brighter than the one to its right?
function dhash(f,{l,t,r,b},mirror=false){
  const g=[],bw=(r-l)/9,bh=(b-t)/8;let s=0,q=0;
  for(let j=0;j<8;j++)for(let i=0;i<9;i++){
    let sum=0,n=0;
    for(let y=Math.floor(t+j*bh);y<Math.max(Math.floor(t+(j+1)*bh),Math.floor(t+j*bh)+1);y++)
      for(let x=Math.floor(l+i*bw);x<Math.max(Math.floor(l+(i+1)*bw),Math.floor(l+i*bw)+1);x++){sum+=f[y*W+x];n++}
    const v=sum/n;g.push(v);s+=v;q+=v*v;
  }
  if(Math.sqrt(Math.max(0,q/72-(s/72)**2))<6)return null;      // blank or faded frame: matches anything, so skip it
  const h=new Uint8Array(64);
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){
    const [p,n]=mirror?[g[y*9+8-x],g[y*9+7-x]]:[g[y*9+x],g[y*9+x+1]];h[y*8+x]=p>n?1:0;
  }
  return h;
}
const dist=(a,b)=>{let d=0;for(let i=0;i<64;i++)d+=a[i]^b[i];return d};

// Slide A along B. At least half of the shorter clip has to overlap.
function slide(a,b){
  const min=Math.max(4,Math.ceil(Math.min(a.length,b.length)/2));let best=null;
  for(let off=min-a.length;off<=b.length-min;off++){
    let n=0,sum=0;
    for(let i=0;i<a.length;i++){const x=a[i],y=b[i+off];if(x&&y){n++;sum+=dist(x,y)}}
    if(n<4)continue;
    const bits=sum/n;if(!best||bits<best.bits)best={bits,pairs:n,offset:off};
  }
  return best;
}
// Try the clip as it is and mirrored. bits: 0 = same picture, about 32 = unrelated.
function compare(A,B){
  const ba=pictureBox(A),bb=pictureBox(B),b=B.map(f=>dhash(f,bb));
  const plain=slide(A.map(f=>dhash(f,ba)),b),flip=slide(A.map(f=>dhash(f,ba,true)),b);
  if(!plain&&!flip)return null;
  return flip&&(!plain||flip.bits<plain.bits)?{...flip,mirrored:true}:{...plain,mirrored:false};
}
if(typeof module!=='undefined')module.exports={W,H,compare,pictureBox,dhash,dist,slide};
