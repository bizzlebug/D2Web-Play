// Render the Barbarian's skinned body and rigid equipment together in depth order.
const barbarianGearRoot='assets/d2r-barbarian-preview/gear/';
let barbarianGearRenderer;
function barbarianGearCache(load){
 const entries=new Map();
 return key=>{
  if(!entries.has(key)){
   entries.set(key,null);
   load(key).then(value=>entries.set(key,value)).catch(error=>console.warn('Barbarian preview asset:',key,error));
  }
  return entries.get(key);
 };
}
async function barbarianGearFile(name){
 const response=await fetch(barbarianGearRoot+name);
 if(!response.ok)throw Error(name+' '+response.status);
 return response;
}
function barbarianGearPlan(catalog,equipment){
 const parts=['torso','legs','rarm','larm','special1','special2'];
 const armor=catalog.armor[originalEquipmentCode(equipment.body)]||[];
 const pieces=['head',...parts.map((p,i)=>p+'_'+(['lit','med','hvy'][armor[i]]||'lit'))].map(key=>({key,socket:0}));
 for(const [slot,socket] of [['head',3],['main',0],['off',equipment.off?.type==='weapon'?1:2]]){
  const item=equipment[slot];if(!item)continue;
  const key=catalog.items[originalEquipmentCode(item)];
  if(!key)return null;
  pieces.push({key,socket});
 }
 const weapon=equipment.main,kind=weapon?.weaponType;
 const family=!weapon?'hth':equipment.off?.type==='weapon'?'1st':kind==='bow'?'bow':kind==='crossbow'?'xbw':kind==='staff'?'stf':weapon.twoHanded?(kind==='spear'||kind==='polearm'?'2ht':'2hs'):'1hs';
 return {pieces,family};
}
function createBarbarianGearRenderer(){
 const surface=document.createElement('canvas');surface.width=surface.height=256;
 const gl=surface.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
 if(!gl)return null;
 const program=gl.createProgram();
 function compile(type,source){
  const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);
 }
 compile(gl.VERTEX_SHADER,`#version 300 es
 precision highp float;
 layout(location=0) in vec3 position;
 layout(location=1) in vec2 uv;
 layout(location=2) in vec4 joints;
 layout(location=3) in vec4 weights;
 uniform highp sampler2D poses;
 uniform int frame,bones,socket;
 uniform vec2 facing;
 out vec2 texcoord;
 out vec3 worldPosition;
 mat4 bone(int index){
  int x=4*(index+(index==bones?socket:0));
  return mat4(texelFetch(poses,ivec2(x,frame),0),texelFetch(poses,ivec2(x+1,frame),0),texelFetch(poses,ivec2(x+2,frame),0),texelFetch(poses,ivec2(x+3,frame),0));
 }
 void main(){
  mat4 skin=bone(int(joints.x))*weights.x+bone(int(joints.y))*weights.y+bone(int(joints.z))*weights.z+bone(int(joints.w))*weights.w;
  vec3 p=(skin*vec4(position,1.)).xyz;
  float depth=dot(p.xz,facing.yx);
  float x=dot(p.xz,vec2(facing.x,-facing.y));
  gl_Position=vec4(x*8.8/64.,(p.y*.88-depth*.475)*8.8/64.-37./64.,-(depth*.88+p.y*.475)/25.,1.);
  texcoord=uv;worldPosition=p;
 }`);
 compile(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 uniform sampler2D albedo;in vec2 texcoord;in vec3 worldPosition;out vec4 color;
 void main(){
  vec4 sampleColor=texture(albedo,texcoord);if(sampleColor.a<.35)discard;
  vec3 normal=normalize(cross(dFdx(worldPosition),dFdy(worldPosition)));
  float light=.76+.34*abs(dot(normal,normalize(vec3(-.4,.8,.45))));
  color=vec4(sampleColor.rgb*light,1.);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);const loc=name=>gl.getUniformLocation(program,name);
 const frameLoc=loc('frame'),facingLoc=loc('facing'),socketLoc=loc('socket');
 gl.uniform1i(loc('poses'),1);gl.uniform1i(loc('albedo'),0);gl.enable(gl.DEPTH_TEST);
 const catalog=barbarianGearCache(async()=>{const c=await (await barbarianGearFile('catalog.json')).json();gl.uniform1i(loc('bones'),c.boneCount);return c;});
 const mesh=barbarianGearCache(async key=>{
  const data=await (await barbarianGearFile(key+'.bin')).arrayBuffer(),vao=gl.createVertexArray();gl.bindVertexArray(vao);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(const [index,count,type,normalized,offset] of [[0,3,gl.FLOAT,false,0],[1,2,gl.FLOAT,false,12],[2,4,gl.UNSIGNED_BYTE,false,20],[3,4,gl.UNSIGNED_BYTE,true,24]]){
   gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,count,type,normalized,28,offset);
  }
  return vao;
 });
 const pose=barbarianGearCache(async family=>{
  const data=new Float32Array(await (await barbarianGearFile(family+'.pose')).arrayBuffer());
  const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,data.length/(48*4),48,0,gl.RGBA,gl.FLOAT,data);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);return texture;
 });
 const material=barbarianGearCache(async name=>{
  const image=await createImageBitmap(await (await barbarianGearFile(name+'.webp')).blob());
  const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.generateMipmap(gl.TEXTURE_2D);image.close();return texture;
 });
 let lastDraw='';
 return (equipment,clip,frame,direction)=>{
  const data=catalog('catalog');if(!data)return null;
  const plan=barbarianGearPlan(data,equipment);if(!plan)return null;
  const signature=[plan.family,clip,frame,direction,...plan.pieces.map(p=>p.key+':'+p.socket)].join('|');
  if(signature===lastDraw)return surface;
  const animation=pose(plan.family),draws=[];let ready=!!animation;
  for(const piece of plan.pieces){
   const vao=mesh(piece.key);let start=0;
   for(const [tid,count] of data.parts[piece.key]){
    const texture=material(data.textures[tid]);if(!texture||!vao)ready=false;
    draws.push({vao,texture,socket:piece.socket,start,count});start+=count;
   }
  }
  if(!ready)return null;
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,animation);gl.activeTexture(gl.TEXTURE0);
  gl.uniform1i(frameLoc,['neutral','walk','run','attack1'].indexOf(clip)*12+frame);
  gl.uniform2f(facingLoc,Math.cos(direction),Math.sin(direction));
  for(const d of draws){gl.uniform1i(socketLoc,d.socket);gl.bindVertexArray(d.vao);gl.bindTexture(gl.TEXTURE_2D,d.texture);gl.drawArrays(gl.TRIANGLES,d.start,d.count);}
  lastDraw=signature;return surface;
 };
}
