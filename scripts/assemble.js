// Puts the app back together from src/index.html + src/css/*.css + src/js/*.js.
// Each @include(path) is replaced by that file's text, so the shipped app is one file
// exactly like before; the source is just easier to work on in pieces.
const fs=require('fs'),path=require('path');
module.exports=function assemble(root){const src=path.join(root||path.join(__dirname,'..'),'src');
  return fs.readFileSync(path.join(src,'index.html'),'utf8').replace(/@include\(([\w\/.-]+)\)/g,(m,p)=>fs.readFileSync(path.join(src,p),'utf8'))};
