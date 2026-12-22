// ==UserScript==
// @name         网页附件弹窗预览（轻量版）
// @namespace    https://github.com/MisRivers/WebAttachmentPreview
// @version      1.0.2
// @description  轻量 @require 版：大依赖（PDF / Office / WPS 渲染器）通过 jsDelivr 远程加载，入口脚本更小，适合 Greasy Fork 等有代码长度限制的平台。在任意网页点击 PDF / Word / Excel / PPT / WPS / 旧版 Office 等附件，先弹窗预览，确认后再下载；支持 11 大分类 108 种格式、可视化设置中心与 JSON 配置导入导出。
// @author       MisRivers
// @license      MIT
// @icon         https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/assets/icon-128.png
// @homepageURL  https://github.com/MisRivers/WebAttachmentPreview
// @supportURL   https://github.com/MisRivers/WebAttachmentPreview/issues
// @downloadURL  https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.require.user.js
// @updateURL    https://raw.githubusercontent.com/MisRivers/WebAttachmentPreview/main/dist/attachment-preview.require.user.js
// @require      https://cdn.jsdelivr.net/gh/MisRivers/WebAttachmentPreview@v1.0.2/dist/vendor/attachment-preview-pdf.js#sha256=14832d09317019a3bd2eea18931a6bbaec3830275e5eb6d74cd5c1776523ddea
// @require      https://cdn.jsdelivr.net/gh/MisRivers/WebAttachmentPreview@v1.0.2/dist/vendor/attachment-preview-office.js#sha256=0cb55ab7eb0c32b668a3d973e9f351f1e85ee0515a84d1c350f6475884bf6f99
// @tag          附件预览
// @tag          文档预览
// @tag          PDF
// @tag          Word
// @tag          Excel
// @tag          PPT
// @tag          WPS
// @tag          办公工具
// @tag          效率工具
// @match        *://*/*
// @run-at       document-idle
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @connect      *
// ==/UserScript==
//
// 轻量版说明：
//   PDF 引擎（pdf.js + worker + CMap/标准字体）与 Office 渲染依赖（docx-preview / mammoth / xlsx /
//   ppt-codec / @mdgate/ppt / @aiden0z/pptx-renderer + ECharts 等）通过 @require 从本仓库 v1.0.2
//   标签的 dist/vendor/ 远程加载；其余解析器（代码/PSD/EPS/DXF/DWG/DWF/压缩包等）与设置中心内置于本脚本。
//   两条 @require 均附带构建时生成的 #sha256= SRI 校验值：Greasy Fork 允许带 SRI 哈希的未收录外部脚本，
//   脚本管理器也会在加载时校验依赖完整性。完整离线单文件版请使用 dist/attachment-preview.user.js。


(()=>{var Qc=Object.create;var Sr=Object.defineProperty;var Nc=Object.getOwnPropertyDescriptor;var Oc=Object.getOwnPropertyNames;var zc=Object.getPrototypeOf,Uc=Object.prototype.hasOwnProperty;var $c=(t,e,n)=>e in t?Sr(t,e,{enumerable:!0,configurable:!0,writable:!0,value:n}):t[e]=n;var ot=(t,e)=>()=>{try{return e||t((e={exports:{}}).exports,e),e.exports}catch(n){throw e=0,n}};var Hc=(t,e,n,r)=>{if(e&&typeof e=="object"||typeof e=="function")for(let i of Oc(e))!Uc.call(t,i)&&i!==n&&Sr(t,i,{get:()=>e[i],enumerable:!(r=Nc(e,i))||r.enumerable});return t};var Ir=(t,e,n)=>(n=t!=null?Qc(zc(t)):{},Hc(e||!t||!t.__esModule?Sr(n,"default",{value:t,enumerable:!0}):n,t));var Ae=(t,e,n)=>$c(t,typeof e!="symbol"?e+"":e,n);var bs=ot((yx,As)=>{var xs=[0,1,3,7,15,31,63,127,255],mn=function(t){this.stream=t,this.bitOffset=0,this.curByte=0,this.hasByte=!1};mn.prototype._ensureByte=function(){this.hasByte||(this.curByte=this.stream.readByte(),this.hasByte=!0)};mn.prototype.read=function(t){for(var e=0;t>0;){this._ensureByte();var n=8-this.bitOffset;if(t>=n)e<<=n,e|=xs[n]&this.curByte,this.hasByte=!1,this.bitOffset=0,t-=n;else{e<<=t;var r=n-t;e|=(this.curByte&xs[t]<<r)>>r,this.bitOffset+=t,t=0}}return e};mn.prototype.seek=function(t){var e=t%8,n=(t-e)/8;this.bitOffset=e,this.stream.seek(n),this.hasByte=!1};mn.prototype.pi=function(){var t=new Buffer(6),e;for(e=0;e<t.length;e++)t[e]=this.read(8);return t.toString("hex")};As.exports=mn});var ws=ot((wx,ys)=>{var Dt=function(){};Dt.prototype.readByte=function(){throw new Error("abstract method readByte() not implemented")};Dt.prototype.read=function(t,e,n){for(var r=0;r<n;){var i=this.readByte();if(i<0)return r===0?-1:r;t[e++]=i,r++}return r};Dt.prototype.seek=function(t){throw new Error("abstract method seek() not implemented")};Dt.prototype.writeByte=function(t){throw new Error("abstract method readByte() not implemented")};Dt.prototype.write=function(t,e,n){var r;for(r=0;r<n;r++)this.writeByte(t[e++]);return n};Dt.prototype.flush=function(){};ys.exports=Dt});var Es=ot((Cx,Cs)=>{Cs.exports=(function(){var t=new Uint32Array([0,79764919,159529838,222504665,319059676,398814059,445009330,507990021,638119352,583659535,797628118,726387553,890018660,835552979,1015980042,944750013,1276238704,1221641927,1167319070,1095957929,1595256236,1540665371,1452775106,1381403509,1780037320,1859660671,1671105958,1733955601,2031960084,2111593891,1889500026,1952343757,2552477408,2632100695,2443283854,2506133561,2334638140,2414271883,2191915858,2254759653,3190512472,3135915759,3081330742,3009969537,2905550212,2850959411,2762807018,2691435357,3560074640,3505614887,3719321342,3648080713,3342211916,3287746299,3467911202,3396681109,4063920168,4143685023,4223187782,4286162673,3779000052,3858754371,3904687514,3967668269,881225847,809987520,1023691545,969234094,662832811,591600412,771767749,717299826,311336399,374308984,453813921,533576470,25881363,88864420,134795389,214552010,2023205639,2086057648,1897238633,1976864222,1804852699,1867694188,1645340341,1724971778,1587496639,1516133128,1461550545,1406951526,1302016099,1230646740,1142491917,1087903418,2896545431,2825181984,2770861561,2716262478,3215044683,3143675388,3055782693,3001194130,2326604591,2389456536,2200899649,2280525302,2578013683,2640855108,2418763421,2498394922,3769900519,3832873040,3912640137,3992402750,4088425275,4151408268,4197601365,4277358050,3334271071,3263032808,3476998961,3422541446,3585640067,3514407732,3694837229,3640369242,1762451694,1842216281,1619975040,1682949687,2047383090,2127137669,1938468188,2001449195,1325665622,1271206113,1183200824,1111960463,1543535498,1489069629,1434599652,1363369299,622672798,568075817,748617968,677256519,907627842,853037301,1067152940,995781531,51762726,131386257,177728840,240578815,269590778,349224269,429104020,491947555,4046411278,4126034873,4172115296,4234965207,3794477266,3874110821,3953728444,4016571915,3609705398,3555108353,3735388376,3664026991,3290680682,3236090077,3449943556,3378572211,3174993278,3120533705,3032266256,2961025959,2923101090,2868635157,2813903052,2742672763,2604032198,2683796849,2461293480,2524268063,2284983834,2364738477,2175806836,2238787779,1569362073,1498123566,1409854455,1355396672,1317987909,1246755826,1192025387,1137557660,2072149281,2135122070,1912620623,1992383480,1753615357,1816598090,1627664531,1707420964,295390185,358241886,404320391,483945776,43990325,106832002,186451547,266083308,932423249,861060070,1041341759,986742920,613929101,542559546,756411363,701822548,3316196985,3244833742,3425377559,3370778784,3601682597,3530312978,3744426955,3689838204,3819031489,3881883254,3928223919,4007849240,4037393693,4100235434,4180117107,4259748804,2310601993,2373574846,2151335527,2231098320,2596047829,2659030626,2470359227,2550115596,2947551409,2876312838,2788305887,2733848168,3165939309,3094707162,3040238851,2985771188]),e=function(){var n=4294967295;this.getCRC=function(){return~n>>>0},this.updateCRC=function(r){n=n<<8^t[(n>>>24^r)&255]},this.updateCRCRun=function(r,i){for(;i-- >0;)n=n<<8^t[(n>>>24^r)&255]}};return e})()});var Ss=ot((Ex,Sd)=>{Sd.exports={name:"seek-bzip",version:"2.0.0",contributors:["C. Scott Ananian (http://cscott.net)","Eli Skeggs","Kevin Kwok","Rob Landley (http://landley.net)"],description:"a pure-JavaScript Node.JS module for random-access decoding bzip2 data",main:"./lib/index.js",repository:{type:"git",url:"https://github.com/cscott/seek-bzip.git"},license:"MIT",bin:{"seek-bunzip":"./bin/seek-bunzip","seek-table":"./bin/seek-bzip-table"},directories:{test:"test"},dependencies:{commander:"^6.0.0"},devDependencies:{fibers:"^5.0.0",mocha:"^8.1.0"},scripts:{test:"mocha"}}});var Ms=ot((Sx,Ts)=>{var Id=bs(),xn=ws(),Fs=Es(),Ps=Ss(),lr=20,Is=258,ks=0,kd=1,vd=2,Fd=6,Pd=50,Bd="314159265359",Td="177245385090",vs=function(t,e){var n=t[e],r;for(r=e;r>0;r--)t[r]=t[r-1];return t[0]=n,n},be={OK:0,LAST_BLOCK:-1,NOT_BZIP_DATA:-2,UNEXPECTED_INPUT_EOF:-3,UNEXPECTED_OUTPUT_EOF:-4,DATA_ERROR:-5,OUT_OF_MEMORY:-6,OBSOLETE_INPUT:-7,END_OF_BLOCK:-8},kt={};kt[be.LAST_BLOCK]="Bad file checksum";kt[be.NOT_BZIP_DATA]="Not bzip data";kt[be.UNEXPECTED_INPUT_EOF]="Unexpected input EOF";kt[be.UNEXPECTED_OUTPUT_EOF]="Unexpected output EOF";kt[be.DATA_ERROR]="Data error";kt[be.OUT_OF_MEMORY]="Out of memory";kt[be.OBSOLETE_INPUT]="Obsolete (pre 0.9.5) bzip format not supported.";var Me=function(t,e){var n=kt[t]||"unknown error";e&&(n+=": "+e);var r=new TypeError(n);throw r.errorCode=t,r},Oe=function(t,e){this.writePos=this.writeCurrent=this.writeCount=0,this._start_bunzip(t,e)};Oe.prototype._init_block=function(){var t=this._get_next_block();return t?(this.blockCRC=new Fs,!0):(this.writeCount=-1,!1)};Oe.prototype._start_bunzip=function(t,e){var n=new Buffer(4);(t.read(n,0,4)!==4||String.fromCharCode(n[0],n[1],n[2])!=="BZh")&&Me(be.NOT_BZIP_DATA,"bad magic");var r=n[3]-48;(r<1||r>9)&&Me(be.NOT_BZIP_DATA,"level out of range"),this.reader=new Id(t),this.dbufSize=1e5*r,this.nextoutput=0,this.outputStream=e,this.streamCRC=0};Oe.prototype._get_next_block=function(){var t,e,n,r=this.reader,i=r.pi();if(i===Td)return!1;i!==Bd&&Me(be.NOT_BZIP_DATA),this.targetBlockCRC=r.read(32)>>>0,this.streamCRC=(this.targetBlockCRC^(this.streamCRC<<1|this.streamCRC>>>31))>>>0,r.read(1)&&Me(be.OBSOLETE_INPUT);var o=r.read(24);o>this.dbufSize&&Me(be.DATA_ERROR,"initial position out of bounds");var a=r.read(16),s=new Buffer(256),c=0;for(t=0;t<16;t++)if(a&1<<15-t){var l=t*16;for(n=r.read(16),e=0;e<16;e++)n&1<<15-e&&(s[c++]=l+e)}var f=r.read(3);(f<vd||f>Fd)&&Me(be.DATA_ERROR);var u=r.read(15);u===0&&Me(be.DATA_ERROR);var p=new Buffer(256);for(t=0;t<f;t++)p[t]=t;var h=new Buffer(u);for(t=0;t<u;t++){for(e=0;r.read(1);e++)e>=f&&Me(be.DATA_ERROR);h[t]=vs(p,e)}var m=c+2,d=[],A;for(e=0;e<f;e++){var y=new Buffer(m),C=new Uint16Array(lr+1);for(a=r.read(5),t=0;t<m;t++){for(;(a<1||a>lr)&&Me(be.DATA_ERROR),!!r.read(1);)r.read(1)?a--:a++;y[t]=a}var w,k;for(w=k=y[0],t=1;t<m;t++)y[t]>k?k=y[t]:y[t]<w&&(w=y[t]);A={},d.push(A),A.permute=new Uint16Array(Is),A.limit=new Uint32Array(lr+2),A.base=new Uint32Array(lr+1),A.minLen=w,A.maxLen=k;var F=0;for(t=w;t<=k;t++)for(C[t]=A.limit[t]=0,a=0;a<m;a++)y[a]===t&&(A.permute[F++]=a);for(t=0;t<m;t++)C[y[t]]++;for(F=a=0,t=w;t<k;t++)F+=C[t],A.limit[t]=F-1,F<<=1,a+=C[t],A.base[t+1]=F-a;A.limit[k+1]=Number.MAX_VALUE,A.limit[k]=F+C[k]-1,A.base[w]=0}var I=new Uint32Array(256);for(t=0;t<256;t++)p[t]=t;var S=0,P=0,v=0,D,T=this.dbuf=new Uint32Array(this.dbufSize);for(m=0;;){for(m--||(m=Pd-1,v>=u&&Me(be.DATA_ERROR),A=d[h[v++]]),t=A.minLen,e=r.read(t);t>A.maxLen&&Me(be.DATA_ERROR),!(e<=A.limit[t]);t++)e=e<<1|r.read(1);e-=A.base[t],(e<0||e>=Is)&&Me(be.DATA_ERROR);var R=A.permute[e];if(R===ks||R===kd){S||(S=1,a=0),R===ks?a+=S:a+=2*S,S<<=1;continue}if(S)for(S=0,P+a>this.dbufSize&&Me(be.DATA_ERROR),D=s[p[0]],I[D]+=a;a--;)T[P++]=D;if(R>c)break;P>=this.dbufSize&&Me(be.DATA_ERROR),t=R-1,D=vs(p,t),D=s[D],I[D]++,T[P++]=D}for((o<0||o>=P)&&Me(be.DATA_ERROR),e=0,t=0;t<256;t++)n=e+I[t],I[t]=e,e=n;for(t=0;t<P;t++)D=T[t]&255,T[I[D]]|=t<<8,I[D]++;var b=0,E=0,B=0;return P&&(b=T[o],E=b&255,b>>=8,B=-1),this.writePos=b,this.writeCurrent=E,this.writeCount=P,this.writeRun=B,!0};Oe.prototype._read_bunzip=function(t,e){var n,r,i;if(this.writeCount<0)return 0;for(var o=0,a=this.dbuf,s=this.writePos,c=this.writeCurrent,l=this.writeCount,f=this.outputsize,u=this.writeRun;l;){for(l--,r=c,s=a[s],c=s&255,s>>=8,u++===3?(n=c,i=r,c=-1):(n=1,i=c),this.blockCRC.updateCRCRun(i,n);n--;)this.outputStream.writeByte(i),this.nextoutput++;c!=r&&(u=0)}return this.writeCount=l,this.blockCRC.getCRC()!==this.targetBlockCRC&&Me(be.DATA_ERROR,"Bad block CRC (got "+this.blockCRC.getCRC().toString(16)+" expected "+this.targetBlockCRC.toString(16)+")"),this.nextoutput};var xi=function(t){if("readByte"in t)return t;var e=new xn;return e.pos=0,e.readByte=function(){return t[this.pos++]},e.seek=function(n){this.pos=n},e.eof=function(){return this.pos>=t.length},e},Bs=function(t){var e=new xn,n=!0;if(t)if(typeof t=="number")e.buffer=new Buffer(t),n=!1;else{if("writeByte"in t)return t;e.buffer=t,n=!1}else e.buffer=new Buffer(16384);return e.pos=0,e.writeByte=function(r){if(n&&this.pos>=this.buffer.length){var i=new Buffer(this.buffer.length*2);this.buffer.copy(i),this.buffer=i}this.buffer[this.pos++]=r},e.getBuffer=function(){if(this.pos!==this.buffer.length){if(!n)throw new TypeError("outputsize does not match decoded input");var r=new Buffer(this.pos);this.buffer.copy(r,0,0,this.pos),this.buffer=r}return this.buffer},e._coerced=!0,e};Oe.Err=be;Oe.decode=function(t,e,n){for(var r=xi(t),i=Bs(e),o=new Oe(r,i);!("eof"in r&&r.eof());)if(o._init_block())o._read_bunzip();else{var a=o.reader.read(32)>>>0;if(a!==o.streamCRC&&Me(be.DATA_ERROR,"Bad stream CRC (got "+o.streamCRC.toString(16)+" expected "+a.toString(16)+")"),n&&"eof"in r&&!r.eof())o._start_bunzip(r,i);else break}if("getBuffer"in i)return i.getBuffer()};Oe.decodeBlock=function(t,e,n){var r=xi(t),i=Bs(n),o=new Oe(r,i);o.reader.seek(e);var a=o._get_next_block();if(a&&(o.blockCRC=new Fs,o.writeCopies=0,o._read_bunzip()),"getBuffer"in i)return i.getBuffer()};Oe.table=function(t,e,n){var r=new xn;r.delegate=xi(t),r.pos=0,r.readByte=function(){return this.pos++,this.delegate.readByte()},r.delegate.eof&&(r.eof=r.delegate.eof.bind(r.delegate));var i=new xn;i.pos=0,i.writeByte=function(){this.pos++};for(var o=new Oe(r,i),a=o.dbufSize;!("eof"in r&&r.eof());){var s=r.pos*8+o.reader.bitOffset;if(o.reader.hasByte&&(s-=8),o._init_block()){var c=i.pos;o._read_bunzip(),e(s,i.pos-c)}else{var l=o.reader.read(32);if(n&&"eof"in r&&!r.eof())o._start_bunzip(r,i),console.assert(o.dbufSize===a,"shouldn't change block size within multistream file");else break}}};Oe.Stream=xn;Oe.version=Ps.version;Oe.license=Ps.license;Ts.exports=Oe});var Ai=ot(()=>{});var Rs=ot((An,bi)=>{(function(e,n){typeof An=="object"&&typeof bi=="object"?bi.exports=n(Ai()):typeof define=="function"&&define.amd?define(["stream/web"],n):typeof An=="object"?An["xz-decompress"]=n(Ai()):e["xz-decompress"]=n(e["stream/web"])})(An,t=>(()=>{"use strict";var e=[,(o=>{o.exports="data:application/wasm;base64,AGFzbQEAAAABOApgAX8Bf2ABfwBgAABgA39/fwF/YAABf2ACf38AYAN/f34BfmACf38Bf2AEf39/fwF/YAN/f38AAyEgAAABAgMDAwMEAQUAAgMCBgcIBwUDAAMHAQcABwcBAwkFAwEAAgYIAX8BQfCgBAsHTgUGbWVtb3J5AgAOY3JlYXRlX2NvbnRleHQACA9kZXN0cm95X2NvbnRleHQACQxzdXBwbHlfaW5wdXQACg9nZXRfbmV4dF9vdXRwdXQACwqQYCDfAgEFf0EAIQECQCAAQQdqIgJBEEkNAEEBIQEgAkEDdiIDQQJGDQBBAiEBIAJBIEkNAEEDIQEgA0EERg0AQQQhASACQTBJDQBBBSEBIANBBkYNAEEGIQEgAkHIAEkNAEEHIQEgAkHYAEkNAEEIIQEgAkGIAUkNAEEJIQEgAkGIAkkNACAAEIGAgIAAIgBBCGpBACAAGw8LAkACQCABQQJ0QcCIgIAAaiIEKAIAIgANAEEAIQACQAJAQQAoAuSIgIAAIgJFDQBBACACKAIANgLkiICAAAwBC0EAEIGAgIAAIgJFDQILIAJBgIB8cSIAIAJBCHZB/wFxIgJyIAE6AAAgACACQQh0ckGAAmohAEEAIQJBACABQQJ0QYCIgIAAaigCACIDayEFIAMhAQNAIAAgBWoiACACNgIAIAAhAiABIANqIgFBgQJJDQALIAQgADYCAAsgBCAAKAIANgIACyAAC/QHAQh/QQAoArCIgIAAIQECQAJAAkACQAJAQQAtALSIgIAARQ0AQQBBADoAtIiAgAAgAUUNAUGwiICAACECA0ACQAJAIAFBCGoiAyABKAIEIgRqIgVBCHZB/wFxIgYNACABIQIMAQsCQANAIAVBgIB8cSAGai0AAEH+AUcNAUGwiICAACEGA0AgBiIHKAIAIgYgBUcNAAsgByAFKAIANgIAIAEgBCAFKAIEakEIaiIENgIEIAcgAiACIAVGGyECIAMgBGoiBUEIdkH/AXEiBg0ACwsgAigCACECCyACKAIAIgENAAtBACgCsIiAgAAhAQsgAUUNACAAQYcCakGAfnEhCEF/IQJBsIiAgAAhBEEAIQNBsIiAgAAhBgNAIAYhBwJAIAEiBigCBCIFIABJDQAgBSACTw0AIAUhAiAHIQQgBiEDIAVBCGogCEcNACAHIQQgBSECIAYhAwwECyAGKAIAIgENAAsgAw0CDAELQbCIgIAAIQQLPwBBEHQhASAAQYgCaiEHQQAhAwJAAkBBACgCuIiAgAAiAkUNAEEAIQUgASEGDAELQQAgAUHwoISAAEH//wNqQYCAfHEiBmsiAjYCuIiAgAAgAiEFCwJAIAcgBU0NACACQQF2IgIgByAFayIHIAIgB0sbQf//A2oiB0EQdkAAQX9GDQJBAEEAKAK4iICAACAHQYCAfHEiA2o2AriIgIAACyAGRQ0BIAZB/wE6AAEgBkEAKAKwiICAADYCgAIgBkGEAmogAyAFakGAgHxxQfh9aiICNgIAIAZBgAJqIQMLIANBgIB8cSIGIANBCHZB/wFxckH/AToAACAEIAMoAgA2AgACQCACIABrQYB+cSIFDQAgAw8LIAMhAQJAIAYgBUF/cyADQQhqIgQgAmoiB2pBgIB8cUYNACAEQf//A3EhBQJAIABB9/0DSw0AIAYgBEEIdkH/AXFqQf4BOgAAIANBACgCsIiAgAA2AgAgA0GAgAQgBWsiBTYCBEEAIAM2ArCIgIAAEIOAgIAAIAZBhIIEaiACIAVrQfh9aiIFNgIAIAZBgYAEakH/AToAACAGQYCCBGohASAFIABrQYB+cSEFDAELIAIgBWogACAFakH//3tqQYCAfHFrQYCAeGohBSADIQELIAEgASgCBCAFazYCBCAFQfgBaiEGIAcgBWtBCHZB/wFxIQUCQANAIAYiB0GAfmohBiAFIgQNAUEBIQUgB0H4AUcNAAsLAkAgB0H4AUYNACACIANqIAZrQYCAfHEiBSAEakH+AToAACAFIARBCHRqIgVBACgCsIiAgAA2AgAgBSAGNgIEQQAgBTYCsIiAgAAQg4CAgAALIAEPC0EAC3wBAn8CQCAARQ0AAkAgAEGAgHxxIABBCHZB/wFxciIBLQAAIgJB/wFHDQAgAEF4aiIAQQAoArCIgIAANgIAQQAgADYCsIiAgAAgAUH+AToAAEEAQQE6ALSIgIAADwsgACACQQJ0QcCIgIAAaiICKAIANgIAIAIgADYCAAsLawECfwJAQQAoArCIgIAAIgAoAgRB/wFLDQAgAEGAgHxxIgEgAEEIdkH/AXEiAHJBCToAAEEAQQAoArCIgIAAKAIANgKwiICAACABIABBCHRyIgBBACgC5IiAgAA2AgBBACAANgLkiICAAAsLTgECfwJAIAAgAUYNACACRQ0AA0ACQCAALQAAIgMgAS0AACIERg0AQQFBfyADIARLGw8LIAFBAWohASAAQQFqIQAgAkF/aiICDQALC0EAC3gBAX8CQAJAIAAgAU8NACACRQ0BIAAhAwNAIAMgAS0AADoAACABQQFqIQEgA0EBaiEDIAJBf2oiAg0ADAILCyAAIAFNDQAgAkUNACABQX9qIQEgAEF/aiEDA0AgAyACaiABIAJqLQAAOgAAIAJBf2oiAg0ACwsgAAssAQF/AkAgAkUNACAAIQMDQCADIAE6AAAgA0EBaiEDIAJBf2oiAg0ACwsgAAt/AQF/AkACQCABIAByIAJyQQNxRQ0AIAJFDQEgACEDA0AgAyABLQAAOgAAIAFBAWohASADQQFqIQMgAkF/aiICDQAMAgsLIAJBBEkNACACQQJ2IQIgACEDA0AgAyABKAIANgIAIAFBBGohASADQQRqIQMgAkF/aiICDQALCyAAC4gBAQJ/AkBBAC0A6IiAgAANAEEAQQE6AOiIgIAAEIyAgIAAEI6AgIAAC0GggAgQgICAgAAiAEGAgAQ2AgBBAkGAgIAgEJeAgIAAIQEgAEEUakKAgICAgIDAADcCACAAQRBqIABBoIAEajYCACAAQQhqQgA3AgAgACAAQSBqNgIEIAAgATYCHCAACxUAIAAoAhwQmICAgAAgABCCgICAAAsWACAAQQxqIAE2AgAgAEEIakEANgIACxsAIAAoAhwgAEEEaiAAQQxqKAIARRCWgICAAAtUAQN/QQAhAANAQQghASAAIQIDQEEAIAJBAXFrQaCG4u1+cSACQQF2cyECIAFBf2oiAQ0ACyAAQQJ0QfCIgIAAaiACNgIAIABBAWoiAEGAAkcNAAsLTgACQCABRQ0AIAJBf3MhAgNAIAJB/wFxIAAtAABzQQJ0QfCIgIAAaigCACACQQh2cyECIABBAWohACABQX9qIgENAAsgAkF/cyECCyACC10DAX4BfwF+QgAhAANAQQghASAAIQIDQEIAIAJCAYN9QsKenLzd8pW2SYMgAkIBiIUhAiABQX9qIgENAAsgAKdBA3RB8JCAgABqIAI3AwAgAEIBfCIAQoACUg0ACwtPAAJAIAFFDQAgAkJ/hSECA0AgAkL/AYMgADEAAIWnQQN0QfCQgIAAaikDACACQgiIhSECIABBAWohACABQX9qIgENAAsgAkJ/hSECCyACC8oQAgx/An4CQAJAIAAoAiRFDQAgACgCACECDAELQQAhAiAAQQA6ACggAEIANwMAIABCADcDGCAAQcgAakEAQeQAEIaAgIAAGiAAQawBakEMNgIACyAAIAEoAgQiAzYCECAAQeAAaiEEIABByABqIQUgAEG2AWohBiAAQbABaiEHIABBqAFqIQggASgCECEJAkACQAJAAkADQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQCACDgoBAgAEBQYHCAkKDwsgASgCACEKIAAoAqgBIQIgACgCrAEhCyABKAIEIQwgASgCCCENDAILIAcgACgCqAEiDGogASgCACABKAIEIgJqIAEoAgggAmsiAiAAKAKsASAMayIMIAIgDEkbIgIQh4CAgAAaIAEgASgCBCACajYCBEEAIQwgAEEAIAAoAqgBIAJqIgIgAiAAKAKsASILRhs2AqgBIAIgC0cNESAAQQE2AgACQCAHQaiIgIAAQQYQhICAgABFDQBBBSEMDBILIAZBAkEAEI2AgIAAIAAoALgBRw0QQQYhDCAGLQAADREgACAALQC3ASICNgIgIAJBBEsNEUEBIAJ0QRNxRQ0RCyABKAIEIgwgASgCCCINRg0OAkAgASgCACIKIAxqLQAAIgsNACAAIAw2AhAgASAMQQFqNgIEQQYhAgwMC0EAIQIgAEEANgKoASAAQQI2AgAgACALQQJ0QQRqIgs2AqwBIAAgCzYCQAsgByACaiAKIAxqIA0gDGsiDCALIAJrIgIgDCACSRsiAhCHgICAABogASABKAIEIAJqNgIEQQAhDCAAQQAgACgCqAEgAmoiAiACIAAoAqwBIgtGGzYCqAEgAiALRw0PIAAgAkF8aiICNgKsAUEHIQwgByACQQAQjYCAgAAgByAAKAKsASICaigAAEcNDyAAQQI2AqgBIAAtALEBIgtBP3ENDAJAAkAgC0HAAHFFDQAgACAHIAggAhCRgICAAEEBRw0RIAAgACkDCDcDMCAAKAKsASECIAAtALEBIQsMAQsgAEJ/NwMwC0J/IQ4CQCALwEF/Sg0AIAAgByAIIAIQkYCAgABBAUcNECAAKAKsASECIAApAwghDgsgACAONwM4IAIgACgCqAEiC2tBAkkNDyAAIAtBAWoiCjYCqAEgCCALakEIai0AAEEhRw0MIAAgC0ECaiINNgKoASAIIApqQQhqLQAAQQFHDQwgAiANRg0PIAAgC0EDajYCqAEgACgCsAkgCCANakEIai0AABCcgICAACIMDQ8gACgCrAEiAiAAKAKoASIMIAIgDEsbIQ0CQANAIA0gDEYNASAAIAxBAWoiAjYCqAEgACAMaiELIAIhDCALQbABai0AAA0ODAALCyAFQgA3AwAgAEEANgKoASAAQQM2AgAgBUEIakIANwMACyAAIAEoAgQ2AhAgACABKAIQNgIUIAAoArAJIAEQmYCAgAAhDCAAIAApA0ggASgCBCAAKAIQa618Ig43A0ggACAAKQNQIAEoAhAgACgCFCICayILrXwiDzcDUCAOIAApAzBWDQ0gDyAAKQM4Vg0NAkACQAJAAkAgACgCIEF/ag4EAAMDAQMLIAEoAgwgAmogCyAAKAIYEI2AgIAArSEODAELIAEoAgwgAmogCyAAKQMYEI+AgIAAIQ4LIAAgDjcDGAsgDEEBRw0OAkAgACkDMCIOQn9RDQAgDiAFKQMAUg0OCwJAIAApAzgiDkJ/UQ0AQQchDCAOIAApA1BSDQ8LIAAgACkDSCAANQJAfCAAKQNgfCIPNwNgQgQhDgJAAkACQCAAKAIgQX9qDgQBAgIAAgtCCCEOCyAEIA4gD3w3AwALIAAgACkDaCAAKQNQfDcDaCAAIARBGCAAKAJwEI2AgIAANgJwIABBBDYCACAAIAApA1hCAXw3A1gLAkAgBSkDACIOQgODUA0AIA5CAXwhDiABKAIEIQwgASgCCCELA0AgCyAMRg0NIAEgDEEBaiICNgIEIAEoAgAgDGotAAANDiAFIA43AwAgDkIDgyEPIA5CAXwhDiACIQwgD0IAUg0ACwsgAEEFNgIAC0EBIQIgACgCIEF/ag4EBgcHBQcLIAAgARCSgICAACIMQQFHDQsgAEEHNgIAC0EAIAAoAhBrIQUgAEGAAWopAwAhDiABKAIEIQwCQANAIA4gBSAMaq18QgODUA0BAkAgDCABKAIIRw0AIAAgARCTgICAAAwLCyABIAxBAWoiAjYCBCABKAIAIAxqIQsgAiEMIAstAAANCwwACwsgACABEJOAgIAAQQchDCAEIABBkAFqQRgQhICAgAANCiAAQQg2AgALIAAgAUEgEJSAgIAAIgxBAUcNCSAAQQk2AgBBDCELIABBDDYCrAEMAQsgACgCrAEhCwsgByAAKAKoASIMaiABKAIAIAEoAgQiAmogASgCCCACayICIAsgDGsiDCACIAxJGyICEIeAgIAAGiABIAEoAgQgAmo2AgRBACEMIABBACAAKAKoASACaiICIAIgACgCrAEiC0YbNgKoASACIAtHDQcgABCVgICAACEMDAcLQQEhAiAAIAFBwAAQlICAgAAiDEEBRw0GDAELQQEhAiAAIAFBIBCUgICAACIMQQFHDQULIAAgAjYCAAwACwtBBiEMDAILQQAhDAwBC0EHIQwLAkACQCAAKAIkDQACQAJAIAwOAgADAQtBB0EIIAEoAgQgASgCCEYbIQwLIAEgCTYCECABIAM2AgQgDA8LAkAgDA0AIAMgASgCBEcNACAJIAEoAhBHDQAgAC0AKCEBIABBAToAKCABQQN0DwsgAEEAOgAoCyAMC6YBAQN/AkAgACgCBCIEDQAgAEIANwMICyACKAIAIgUgAyAFIANLGyEGA0ACQCAGIAVHDQBBAA8LIAEgBWotAAAhAyACIAVBAWoiBTYCACAAIANB/wBxrSAErYYgACkDCIQ3AwgCQAJAIAPAIgNBAEgNAAJAIAMNAEEHIQMgBA0CCyAAQQA2AgRBAQ8LQQchAyAAIARBB2oiBDYCBCAEQT9HDQELCyADC6ECAgN/AX4gAEGQAWohAiABQQRqIQMDQAJAIAAgASgCACADIAEoAggQkYCAgAAiBEEBRg0AIABBgAFqIgMgAykDACABKAIEIAAoAhAiA2siAq18NwMAIAAgAyABKAIAaiACIAAoAhgQjYCAgACtNwMYIAQPCwJAAkACQAJAAkAgACgCeA4DAAIBAwsgACAAKQMIIgU3A4gBAkAgBSAAKQNYUQ0AQQcPCyAAQQE2AngMAwsgACAAKQOYASAAKQMIfDcDmAEgACACQRggACgCoAEQjYCAgAA2AqABIABBATYCeCAAIAApA4gBQn98IgU3A4gBDAILIABBAjYCeCAAIAApA5ABIAApAwh8NwOQAQsgACkDiAEhBQsgBUIAUg0AC0EBC0ABAn8gAEGAAWoiAiACKQMAIAEoAgQgACgCECICayIDrXw3AwAgACACIAEoAgBqIAMgACgCGBCNgICAAK03AxgLfAEEfyABKAIEIQMgASgCCCEEA0ACQCAEIANHDQBBAA8LIAEgA0EBaiIFNgIEAkAgASgCACADai0AACAAKQMYIAAoAgQiA62Ip0H/AXFGDQBBBw8LIAAgA0EIaiIGNgIEIAUhAyAGIAJJDQALIABBADYCBCAAQgA3AxhBAQtvAQF/QQchAQJAIABBugFqLwAAQdm0AUcNACAAQbQBakEGQQAQjYCAgAAgAEGwAWooAABHDQAgAEGAAWopAwBCAoggADUAtAFSDQAgAEG4AWotAAANAEEBQQcgACgCICAAQbkBai0AAEYbIQELIAELwAIBA38CQAJAAkAgACgCJA0AIABBADoAKCAAQQA2AgBBASECDAELAkAgACgCAEEKRw0AQQAhAwwCC0ECIQMMAQtBASEDCwJAAkADQAJAAkACQAJAIAMOAwABAwMLIAEoAgQiAyABKAIIIgRGDQQgASgCACEFAkADQCAFIANqLQAADQEgASADQQFqIgM2AgQgACAAKAIEQQFqQQNxNgIEIAQgA0YNBgwACwsCQCAAKAIERQ0AQQcPCyAAKAIkRQ0BIABBADoAKCAAQQA2AgBBASEDDAMLIABCADcDGCAAQQA2AgQgAEHIAGpBAEHkABCGgICAABogAEGsAWpBDDYCAAtBAiEDDAELIAAgARCQgICAACIDQQFHDQIgAEEKNgIAQQAhAwwACwsCQCACDQBBAA8LQQdBASAAKAIEGyEDCyADC3UBAX8CQEG4CRCAgICAACICRQ0AIAIgADYCJCACIAAgARCbgICAACIANgKwCQJAIABFDQAgAkEAOgAoIAJCADcDACACQgA3AxggAkHIAGpBAEHkABCGgICAABogAkGsAWpBDDYCACACDwsgAhCCgICAAAtBAAseAAJAIABFDQAgACgCsAkQnYCAgAAgABCCgICAAAsL3RABCn8gAEHo3QFqIQIgAEHUAGohAyAAQRxqIgRBCGohBQJAAkADQCAAKAJAIQYCQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkAgASgCBCIHIAEoAghJDQAgBkEHRg0BDBELIAYOCQECAwQFBgcACQ4LIAAoAkwhBgwHC0EBIQYgASAHQQFqNgIEIAEoAgAgB2otAAAiB0UNCAJAAkAgB0HfAUsNACAHQQFHDQELIABBgAI7AVACQCAAKAI8DQAgACABKAIMIAEoAhAiBmo2AhggACABKAIUIAZrNgIsCyAEQgA3AgAgBUIANwIADAoLIAAtAFBFDQkMDQsgASAHQQFqNgIEIAEoAgAgB2otAAAhByAAQQI2AkAgACAHQQh0IAAoAkhqNgJIDAsLIAEgB0EBajYCBCABKAIAIAdqLQAAIQcgAEEDNgJAIAAgByAAKAJIakEBajYCSAwKCyABIAdBAWo2AgQgASgCACAHai0AACEHIABBBDYCQCAAIAdBCHQ2AkwMCQsgASAHQQFqNgIEIAEoAgAgB2otAAAhByAAIAAoAkQ2AkAgACAHIAAoAkxqQQFqNgJMDAgLIAEgB0EBajYCBEEHIQYgASgCACAHai0AACIHQeABSw0DQQAhCAJAAkAgB0EtTw0AQQAhCQwBCyAHQVNqIgcgB0H/AXFBLW4iCUEtbGshByAJQQFqIQkLIABBfyAJdEF/czYCdAJAIAdB/wFxQQlJDQAgB0F3aiIHIAdB/wFxQQluIghBCWxrIQcgCEEBaiEICyAAIAg2AnAgACAHQf8BcSIHNgJsIAggB2pBBEsNAyADQgA3AgAgA0EIakIANwIAIANBEGpBADYCACAAQX8gCHRBf3M2AnBB+AAhBwNAIAAgB2pBgAg7AQAgB0ECaiIHQeTdAUcNAAsgAEEGNgJAIABBBTYCCCAAQv////8PNwIACyAAKAJMIgpBBUkNBwJAIAAoAggiB0UNACAHQX9qIQYgASgCBCEHIAEoAgghCQNAIAkgB0YNCiABIAdBAWoiCDYCBCABKAIAIAdqLQAAIQcgACAGNgIIIAAgByAAKAIEQQh0cjYCBCAIIQcgBkF/aiIGQX9HDQALCyAAQQc2AkAgACAKQXtqIgY2AkwLIAAgACgCICIHIAEoAhQgASgCEGsiCCAAKAJIIgkgCCAJSRsiCGogACgCLCIJIAkgB2sgCEsbNgIoIAEoAggiCiABKAIEIghrIQcCQAJAAkAgACgC5N0BIgkNACAGDQFBACEGCyACIAlqIAEoAgAgCGpBKiAJayIIIAYgCWsiBiAIIAZJGyIGIAcgBiAHSRsiBxCHgICAABoCQAJAIAAoAuTdASIIIAdqIgYgACgCTEcNACACIAhqIAdqQQBBPyAGaxCGgICAABogACgC5N0BIAdqIQYMAQsCQCAGQRRLDQAgACAGNgLk3QEgASABKAIEIAdqNgIEDAMLIAZBa2ohBgsgAEEANgIQIAAgAjYCDCAAIAY2AhRBByEGIAAQmoCAgABFDQMgACgCECIIIAAoAuTdASIJIAdqSw0DIAAgACgCTCAIayIGNgJMAkAgCCAJTw0AIAAgCSAIayIHNgLk3QEgAiACIAhqIAcQhYCAgAAaDAILIABBADYC5N0BIAEgASgCBCAIIAlraiIINgIEIAEoAggiCiAIayEHCwJAIAdBFUkNACAAIAg2AhAgACABKAIANgIMIAAgCkFraiAIIAZqIAcgBkEVakkbNgIUQQchBiAAEJqAgIAARQ0DIAAoAkwiByAAKAIQIgggASgCBGsiCUkNAyABIAg2AgQgACAHIAlrIgY2AkwgASgCCCAIayIHQRRLDQELIAIgASgCACAIaiAHIAYgByAGSRsiBxCHgICAABogACAHNgLk3QEgASABKAIEIAdqNgIECyAAKAIgIgYgACgCHCIIayEHAkAgACgCPEUNAAJAIAYgACgCLEcNACAAQQA2AiALIAEoAgwgASgCEGogACgCGCAIaiAHEIeAgIAAGiAAKAIgIQYLIAAgBjYCHCABIAEoAhAgB2oiCDYCECAAIAAoAkgiBiAHazYCSAJAIAYgB0cNAEEHIQYgACgCTA0CIAAoAmgNAiAAKAIEDQIgAEEANgJADAQLQQAhBiAIIAEoAhRGDQEgASgCBCABKAIIRw0FIAAoAuTdASAAKAJMTw0FDAELAkADQCAAKAJMIghFDQFBACEGIAEoAggiCSAHTQ0CIAEoAhQiCiABKAIQIgtNDQIgACAIIAkgB2siBiAKIAtrIgkgBiAJSRsiBiAAKAIsIAAoAiAiCWsiCiAGIApJGyIGIAggBiAISRsiBms2AkwgCSAAKAIYaiABKAIAIAdqIAYQhYCAgAAaIAAgACgCICAGaiIHNgIgAkAgACgCJCAHTw0AIAAgBzYCJAsCQCAAKAI8RQ0AAkAgByAAKAIsRw0AIABBADYCIAsgASgCDCABKAIQaiABKAIAIAEoAgRqIAYQhYCAgAAaIAAoAiAhBwsgACAHNgIcIAEgASgCECAGajYCECABIAEoAgQgBmoiBzYCBAwACwsgAEEANgJADAQLIAYPCyAHwEF/Sg0BIABBATYCQCAAIAdBEHRBgID8AHE2AkgCQCAHQcABSQ0AIABBBTYCRCAAQQA6AFEMAwsgAC0AUQ0DIABBBjYCRCAHQaABSQ0CIANCADcCACADQRBqQQA2AgAgA0EIakIANwIAQfgAIQcDQCAAIAdqQYAIOwEAIAdBAmoiB0Hk3QFHDQALCyAAQQU2AgggAEL/////DzcCAAwBCyAHQQJLDQEgAEKDgICAgAE3AkAMAAsLQQcPC0EAC5wYARR/IABBGGohAQJAIABBIGooAgAiAiAAQShqKAIAIgNPDQAgAEHoAGoiBCgCAEUNACABIAQgACgCVBCegICAABogACgCKCEDIAAoAiAhAgsCQCACIANPDQAgAEHYC2ohBSAAQbwNaiEGIABB3A1qIQcgAEHoAGohCCAAQeAVaiEJIABB1ABqIQoDQCAAKAIQIgsgACgCFEsNASAAIAAoAmQiDEEFdGogACgCdCACcSINQQF0aiIOQfgAaiEPAkACQCAAKAIAIgNBgICACEkNACAAKAIEIRAMAQsgACADQQh0IgM2AgAgACALQQFqIgQ2AhAgACAAKAIEQQh0IAAoAgwgC2otAAByIhA2AgQgBCELCwJAAkAgECADQQt2IA8vAQAiEWwiBE8NACAAIAQ2AgAgDyARQYAQIBFrQQV2ajsBACACQX9qIQMCQCACDQAgACgCLCADaiEDCwJAAkAgACgCJCIRDQBBACEDDAELIAEoAgAgA2otAAAhAwsgACAAKAJwIAJxIAAoAmwiD3QgA0EIIA9rdmpBgAxsakHkHWohDgJAAkAgDEEGSw0AQQEhAwNAIA4gA0EBdCIDaiEQAkACQCAAKAIAIgRBgICACEkNACAAKAIEIQwMAQsgACAEQQh0IgQ2AgAgACAAKAIQIg9BAWo2AhAgACAAKAIEQQh0IA8gACgCDGotAAByIgw2AgQLAkACQCAMIARBC3YgEC8BACIRbCIPSQ0AIAAgDCAPazYCBCAEIA9rIQ8gA0EBciEDIBEgEUEFdmshBAwBCyARQYAQIBFrQQV2aiEECyAAIA82AgAgECAEOwEAIANBgAJJDQALIAAoAiAhAgwBCyACIAAoAlQiD0F/c2ohAwJAIAIgD0sNACAAKAIsIANqIQMLAkACQCARDQBBACESDAELIAEoAgAgA2otAAAhEgtBASEDQYACIQ8DQCAOIBJBAXQiEiAPcSITIA9qIANqQQF0aiERAkACQCAEQf///wdNDQAgBCENDAELIAAgBEEIdCINNgIAIAAgC0EBaiIENgIQIAAgEEEIdCAAKAIMIAtqLQAAciIQNgIEIAQhCwsCQAJAIBAgDUELdiARLwEAIgxsIgRPIhQNACAMQYAQIAxrQQV2aiEMDAELIAAgECAEayIQNgIEIA0gBGshBCAMIAxBBXZrIQxBACEPCyAAIAQ2AgAgESAMOwEAIA8gE3MhDyADQQF0IBRyIgNBgAJJDQALCyAAIAJBAWo2AiAgACgCGCACaiADOgAAAkAgACgCJCAAKAIgIgJPDQAgACACNgIkC0EAIQMCQCAAKAJkIgRBBEkNAAJAIARBCUsNACAEQX1qIQMMAQsgBEF6aiEDCyAAIAM2AmQMAQsgACADIARrIgM2AgAgACAQIARrIgQ2AgQgDyARIBFBBXZrOwEAIAAgDEEBdGoiEkH4A2ohDwJAAkAgA0H///8HTQ0AIAshEwwBCyAAIANBCHQiAzYCACAAIAtBAWoiEzYCECAAIARBCHQgACgCDCALai0AAHIiBDYCBAsCQAJAIAQgA0ELdiAPLwEAIhBsIhFJDQAgACADIBFrIgw2AgAgACAEIBFrIgM2AgQgDyAQIBBBBXZrOwEAIBJBkARqIQ8CQAJAIAxB////B00NACATIREMAQsgACAMQQh0Igw2AgAgACATQQFqIhE2AhAgACADQQh0IAAoAgwgE2otAAByIgM2AgQLAkACQCADIAxBC3YgDy8BACIQbCIETw0AIAAgBDYCACAPIBBBgBAgEGtBBXZqOwEAIA5B2ARqIQ8CQCAEQf///wdLDQAgACAEQQh0IgQ2AgAgACARQQFqNgIQIAAgA0EIdCAAKAIMIBFqLQAAciIDNgIECwJAIAMgBEELdiAPLwEAIhBsIhFJDQAgACAEIBFrNgIAIAAgAyARazYCBCAPIBAgEEEFdms7AQAMAgsgACARNgIAIA8gEEGAECAQa0EFdmo7AQAgAEEBNgJoIABBCUELIAAoAmRBB0kbNgJkDAMLIAAgDCAEayIMNgIAIAAgAyAEayIDNgIEIA8gECAQQQV2azsBACASQagEaiEEAkACQCAMQf///wdNDQAgESEODAELIAAgDEEIdCIMNgIAIAAgEUEBaiIONgIQIAAgA0EIdCAAKAIMIBFqLQAAciIDNgIECwJAAkAgAyAMQQt2IAQvAQAiD2wiEE8NACAAIBA2AgAgBCAPQYAQIA9rQQV2ajsBACAAKAJYIQMMAQsgACAMIBBrIhE2AgAgACADIBBrIgM2AgQgBCAPIA9BBXZrOwEAIBJBwARqIQ8CQCARQf///wdLDQAgACARQQh0IhE2AgAgACAOQQFqNgIQIAAgA0EIdCAAKAIMIA5qLQAAciIDNgIECwJAAkAgAyARQQt2IA8vAQAiEGwiBE8NACAQQYAQIBBrQQV2aiEQIAAoAlwhAwwBCyAAIAMgBGs2AgQgACgCYCEDIAAgACgCXDYCYCARIARrIQQgECAQQQV2ayEQCyAAIAQ2AgAgDyAQOwEAIAAgACgCWDYCXAsgACAAKAJUNgJYIAAgAzYCVAsgAEEIQQsgACgCZEEHSRs2AmQgACAJIA0Qn4CAgAAMAQsgACARNgIAIA8gEEGAECAQa0EFdmo7AQAgACAAKAJcNgJgIAAgACkCVDcCWCAAQQdBCiAAKAJkQQdJGzYCZCAAIAcgDRCfgICAACAKIAAoAmgiA0F+akEDIANBBkkbQQd0akGEB2ohDUEBIQMDQCANIANBAXQiA2ohEAJAAkAgACgCACIEQYCAgAhJDQAgACgCBCEMDAELIAAgBEEIdCIENgIAIAAgACgCECIPQQFqNgIQIAAgACgCBEEIdCAPIAAoAgxqLQAAciIMNgIECwJAAkAgDCAEQQt2IBAvAQAiEWwiD0kNACAAIAwgD2s2AgQgBCAPayEPIANBAXIhAyARIBFBBXZrIQQMAQsgEUGAECARa0EFdmohBAsgACAPNgIAIBAgBDsBACADQcAASQ0ACwJAIANBQGoiBEEDSw0AIAAgBDYCVAwBCyAAIANBAXFBAnIiDzYCVCAEQQF2IRACQCAEQQ1LDQAgACAPIBBBf2oiDnQiBDYCVEEBIQ8gBSAEQQF0akHAACADa0EBdGpBfmohEkEAIQwDQCASIA9BAXQiD2ohEAJAAkAgACgCACIDQYCAgAhJDQAgACgCBCENDAELIAAgA0EIdCIDNgIAIAAgACgCECIEQQFqNgIQIAAgACgCBEEIdCAEIAAoAgxqLQAAciINNgIECwJAAkAgDSADQQt2IBAvAQAiEWwiBEkNACAAIA0gBGs2AgQgACAAKAJUQQEgDHRqNgJUIAMgBGshBCAPQQFyIQ8gESARQQV2ayEDDAELIBFBgBAgEWtBBXZqIQMLIAAgBDYCACAQIAM7AQAgDiAMQQFqIgxHDQAMAgsLIBBBe2ohECAAKAIEIQQgACgCACEDA0ACQCADQf///wdLDQAgACADQQh0IgM2AgAgACAAKAIQIhFBAWo2AhAgBEEIdCARIAAoAgxqLQAAciEECyAAIANBAXYiAzYCACAAIAQgA2siBEEfdSIRIA9BAXRqQQFqIg82AlQgACARIANxIARqIgQ2AgQgEEF/aiIQDQALIAAgD0EEdDYCVEEAIQxBASEPA0AgBiAPQQF0Ig9qIRACQAJAIAAoAgAiA0GAgIAISQ0AIAAoAgQhDQwBCyAAIANBCHQiAzYCACAAIAAoAhAiBEEBajYCECAAIAAoAgRBCHQgBCAAKAIMai0AAHIiDTYCBAsCQAJAIA0gA0ELdiAQLwEAIhFsIgRJDQAgACANIARrNgIEIAAgACgCVEEBIAx0ajYCVCADIARrIQQgD0EBciEPIBEgEUEFdmshAwwBCyARQYAQIBFrQQV2aiEDCyAAIAQ2AgAgECADOwEAIAxBAWoiDEEERw0ACwsCQCABIAggACgCVBCegICAAA0AQQAPCyAAKAIgIQILIAIgACgCKEkNAAsLQQEhAwJAIAAoAgAiBEH///8HSw0AIAAgBEEIdDYCAEEBIQMgACAAKAIQIgRBAWo2AhAgACAAKAIEQQh0IAQgACgCDGotAAByNgIECyADC3ABAX8CQEGo3gEQgICAgAAiAkUNACACQTRqIAE2AgAgAkE8aiAANgIAAkACQAJAIABBf2oOAgABAgsgAiABEICAgIAAIgA2AhggAA0BIAIQgoCAgAAMAgsgAkEANgIYIAJBOGpBADYCAAsgAg8LQQAL0gEBAn9BBiECAkAgAUEnSw0AIABBMGogAUEBcUECciABQQF2QQtqdCIBNgIAAkACQCAAQTxqKAIAIgNFDQBBBCECIAEgAEE0aigCAEsNAiAAQSxqIAE2AgAgA0ECRw0AIABBOGoiAygCACABTw0AIAAgATYCOCAAKAIYEIKAgIAAIAAgACgCMBCAgICAACIBNgIYIAENAEEDIQIMAQtBACECIABBADYCQCAAQdAAakEBOgAAIABB6ABqQQA2AgAgAEHk3QFqIQMLIANBADYCAAsgAgsjAAJAIABBPGooAgBFDQAgACgCGBCCgICAAAsgABCCgICAAAvHAQEDf0EAIQMCQCAAKAIMIAJNDQAgACgCGCACTQ0AIAEgASgCACIDIAAoAhAgACgCCCIEayIFIAMgBSADSRsiBWs2AgAgBCACQX9zaiEDAkAgBCACSw0AIAAoAhQgA2ohAwsDQCAAKAIAIgIgA2otAAAhASAAIAAoAggiBEEBajYCCCACIARqIAE6AABBACADQQFqIgMgAyAAKAIURhshAyAFQX9qIgUNAAtBASEDIAAoAgwgACgCCCIFTw0AIAAgBTYCDAsgAwvoBAEGfwJAAkAgACgCACIDQYCAgAhJDQAgACgCBCEEDAELIAAgA0EIdCIDNgIAIAAgACgCECIFQQFqNgIQIAAgACgCBEEIdCAFIAAoAgxqLQAAciIENgIECwJAAkAgBCADQQt2IAEvAQAiBWwiBk8NACAAIAY2AgAgASAFQYAQIAVrQQV2ajsBACABIAJBBHRqQQRqIQdBCCEIQQIhAQwBCyAAIAMgBmsiAzYCACAAIAQgBmsiBDYCBCABIAUgBUEFdms7AQACQCADQf///wdLDQAgACADQQh0IgM2AgAgACAAKAIQIgVBAWo2AhAgACAEQQh0IAUgACgCDGotAAByIgQ2AgQLAkAgBCADQQt2IAEvAQIiBWwiBk8NACAAIAY2AgAgASAFQYAQIAVrQQV2ajsBAiABIAJBBHRqQYQCaiEHQQghCEEKIQEMAQsgACADIAZrNgIAIAAgBCAGazYCBCABIAUgBUEFdms7AQIgAUGEBGohB0GAAiEIQRIhAQsgAEHoAGogATYCAEEBIQEDQCAHIAFBAXQiAWohBAJAAkAgACgCACIDQYCAgAhJDQAgACgCBCECDAELIAAgA0EIdCIDNgIAIAAgACgCECIFQQFqNgIQIAAgACgCBEEIdCAFIAAoAgxqLQAAciICNgIECwJAAkAgAiADQQt2IAQvAQAiBmwiBUkNACAAIAIgBWs2AgQgAyAFayEFIAFBAXIhASAGIAZBBXZrIQMMAQsgBkGAECAGa0EFdmohAwsgACAFNgIAIAQgAzsBACABIAhJDQALIABB6ABqIgAgASAIayAAKAIAajYCAAsLNQEAQYAICy4IAAAAEAAAABgAAAAgAAAAKAAAADAAAABAAAAAUAAAAIAAAAAAAQAA/Td6WFoA"}),(o=>{o.exports=t})],n={};function r(o){var a=n[o];if(a!==void 0)return a.exports;var s=n[o]={exports:{}};return e[o](s,s.exports,r),s.exports}r.d=(o,a)=>{for(var s in a)r.o(a,s)&&!r.o(o,s)&&Object.defineProperty(o,s,{enumerable:!0,get:a[s]})},r.o=(o,a)=>Object.prototype.hasOwnProperty.call(o,a),r.r=o=>{typeof Symbol<"u"&&Symbol.toStringTag&&Object.defineProperty(o,Symbol.toStringTag,{value:"Module"}),Object.defineProperty(o,"__esModule",{value:!0})};var i={};return(()=>{r.r(i),r.d(i,{XzReadableStream:()=>u});var o=r(1);let a=globalThis.ReadableStream||r(2).ReadableStream,s=0,c=1;class l{constructor(m){this.exports=m.exports,this.memory=this.exports.memory,this.ptr=this.exports.create_context(),this._refresh(),this.bufSize=this.mem32[0],this.inStart=this.mem32[1]-this.ptr,this.inEnd=this.inStart+this.bufSize,this.outStart=this.mem32[4]-this.ptr}supplyInput(m){this._refresh(),this.mem8.subarray(this.inStart,this.inEnd).set(m,0),this.exports.supply_input(this.ptr,m.byteLength),this._refresh()}getNextOutput(){let m=this.exports.get_next_output(this.ptr);if(this._refresh(),m!==s&&m!==c)throw new Error(`get_next_output failed with error code ${m}`);return{outChunk:this.mem8.slice(this.outStart,this.outStart+this.mem32[5]),finished:m===c}}needsMoreInput(){return this.mem32[2]===this.mem32[3]}outputBufferIsFull(){return this.mem32[5]===this.bufSize}resetOutputBuffer(){this.outPos=this.mem32[5]=0}dispose(){this.exports.destroy_context(this.ptr),this.exports=null}_refresh(){this.memory.buffer!==this.mem8?.buffer&&(this.mem8=new Uint8Array(this.memory.buffer,this.ptr),this.mem32=new Uint32Array(this.memory.buffer,this.ptr))}}class f{constructor(){this.locked=!1,this.waitQueue=[]}async acquire(){if(!this.locked){this.locked=!0;return}return new Promise(m=>{this.waitQueue.push(m)})}release(){this.waitQueue.length>0?this.waitQueue.shift()():this.locked=!1}}let p=class p extends a{static async _getModuleInstance(){let m=o.replace("data:application/wasm;base64,",""),d=Uint8Array.from(atob(m),C=>C.charCodeAt(0)).buffer,A={},y=await WebAssembly.instantiate(d,A);p._moduleInstance=y.instance}constructor(m){let d,A=null,y=m.getReader();super({async start(C){await p._contextMutex.acquire();try{p._moduleInstance||await(p._moduleInstancePromise||(p._moduleInstancePromise=p._getModuleInstance())),d=new l(p._moduleInstance)}catch(w){throw p._contextMutex.release(),w}},async pull(C){try{if(d.needsMoreInput()){if(A===null||A.byteLength===0){let{done:F,value:I}=await y.read();F||(A=I)}let k=Math.min(d.bufSize,A.byteLength);d.supplyInput(A.subarray(0,k)),A=A.subarray(k)}let w=d.getNextOutput();C.enqueue(w.outChunk),d.resetOutputBuffer(),w.finished&&(d.dispose(),p._contextMutex.release(),C.close())}catch(w){throw d&&d.dispose(),p._contextMutex.release(),w}},cancel(){try{return d&&d.dispose(),y.cancel()}finally{p._contextMutex.release()}}})}};Ae(p,"_moduleInstancePromise"),Ae(p,"_moduleInstance"),Ae(p,"_contextMutex",new f);let u=p})(),i})())});var Ls=ot(fr=>{"use strict";fr.byteLength=Rd;fr.toByteArray=_d;fr.fromByteArray=Nd;var st=[],Ze=[],Md=typeof Uint8Array<"u"?Uint8Array:Array,yi="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";for(_t=0,Ds=yi.length;_t<Ds;++_t)st[_t]=yi[_t],Ze[yi.charCodeAt(_t)]=_t;var _t,Ds;Ze[45]=62;Ze[95]=63;function _s(t){var e=t.length;if(e%4>0)throw new Error("Invalid string. Length must be a multiple of 4");var n=t.indexOf("=");n===-1&&(n=e);var r=n===e?0:4-n%4;return[n,r]}function Rd(t){var e=_s(t),n=e[0],r=e[1];return(n+r)*3/4-r}function Dd(t,e,n){return(e+n)*3/4-n}function _d(t){var e,n=_s(t),r=n[0],i=n[1],o=new Md(Dd(t,r,i)),a=0,s=i>0?r-4:r,c;for(c=0;c<s;c+=4)e=Ze[t.charCodeAt(c)]<<18|Ze[t.charCodeAt(c+1)]<<12|Ze[t.charCodeAt(c+2)]<<6|Ze[t.charCodeAt(c+3)],o[a++]=e>>16&255,o[a++]=e>>8&255,o[a++]=e&255;return i===2&&(e=Ze[t.charCodeAt(c)]<<2|Ze[t.charCodeAt(c+1)]>>4,o[a++]=e&255),i===1&&(e=Ze[t.charCodeAt(c)]<<10|Ze[t.charCodeAt(c+1)]<<4|Ze[t.charCodeAt(c+2)]>>2,o[a++]=e>>8&255,o[a++]=e&255),o}function Ld(t){return st[t>>18&63]+st[t>>12&63]+st[t>>6&63]+st[t&63]}function Qd(t,e,n){for(var r,i=[],o=e;o<n;o+=3)r=(t[o]<<16&16711680)+(t[o+1]<<8&65280)+(t[o+2]&255),i.push(Ld(r));return i.join("")}function Nd(t){for(var e,n=t.length,r=n%3,i=[],o=16383,a=0,s=n-r;a<s;a+=o)i.push(Qd(t,a,a+o>s?s:a+o));return r===1?(e=t[n-1],i.push(st[e>>2]+st[e<<4&63]+"==")):r===2&&(e=(t[n-2]<<8)+t[n-1],i.push(st[e>>10]+st[e>>4&63]+st[e<<2&63]+"=")),i.join("")}});var Qs=ot(wi=>{wi.read=function(t,e,n,r,i){var o,a,s=i*8-r-1,c=(1<<s)-1,l=c>>1,f=-7,u=n?i-1:0,p=n?-1:1,h=t[e+u];for(u+=p,o=h&(1<<-f)-1,h>>=-f,f+=s;f>0;o=o*256+t[e+u],u+=p,f-=8);for(a=o&(1<<-f)-1,o>>=-f,f+=r;f>0;a=a*256+t[e+u],u+=p,f-=8);if(o===0)o=1-l;else{if(o===c)return a?NaN:(h?-1:1)*(1/0);a=a+Math.pow(2,r),o=o-l}return(h?-1:1)*a*Math.pow(2,o-r)};wi.write=function(t,e,n,r,i,o){var a,s,c,l=o*8-i-1,f=(1<<l)-1,u=f>>1,p=i===23?Math.pow(2,-24)-Math.pow(2,-77):0,h=r?0:o-1,m=r?1:-1,d=e<0||e===0&&1/e<0?1:0;for(e=Math.abs(e),isNaN(e)||e===1/0?(s=isNaN(e)?1:0,a=f):(a=Math.floor(Math.log(e)/Math.LN2),e*(c=Math.pow(2,-a))<1&&(a--,c*=2),a+u>=1?e+=p/c:e+=p*Math.pow(2,1-u),e*c>=2&&(a++,c/=2),a+u>=f?(s=0,a=f):a+u>=1?(s=(e*c-1)*Math.pow(2,i),a=a+u):(s=e*Math.pow(2,u-1)*Math.pow(2,i),a=0));i>=8;t[n+h]=s&255,h+=m,s/=256,i-=8);for(a=a<<i|s,l+=i;l>0;t[n+h]=a&255,h+=m,a/=256,l-=8);t[n+h-m]|=d*128}});var ec=ot(Jt=>{"use strict";var Ci=Ls(),Xt=Qs(),Ns=typeof Symbol=="function"&&typeof Symbol.for=="function"?Symbol.for("nodejs.util.inspect.custom"):null;Jt.Buffer=N;Jt.SlowBuffer=Wd;Jt.INSPECT_MAX_BYTES=50;var pr=2147483647;Jt.kMaxLength=pr;N.TYPED_ARRAY_SUPPORT=Od();!N.TYPED_ARRAY_SUPPORT&&typeof console<"u"&&typeof console.error=="function"&&console.error("This browser lacks typed array (Uint8Array) support which is required by `buffer` v5.x. Use `buffer` v4.x if you require old browser support.");function Od(){try{let t=new Uint8Array(1),e={foo:function(){return 42}};return Object.setPrototypeOf(e,Uint8Array.prototype),Object.setPrototypeOf(t,e),t.foo()===42}catch{return!1}}Object.defineProperty(N.prototype,"parent",{enumerable:!0,get:function(){if(N.isBuffer(this))return this.buffer}});Object.defineProperty(N.prototype,"offset",{enumerable:!0,get:function(){if(N.isBuffer(this))return this.byteOffset}});function gt(t){if(t>pr)throw new RangeError('The value "'+t+'" is invalid for option "size"');let e=new Uint8Array(t);return Object.setPrototypeOf(e,N.prototype),e}function N(t,e,n){if(typeof t=="number"){if(typeof e=="string")throw new TypeError('The "string" argument must be of type string. Received type number');return ki(t)}return $s(t,e,n)}N.poolSize=8192;function $s(t,e,n){if(typeof t=="string")return Ud(t,e);if(ArrayBuffer.isView(t))return $d(t);if(t==null)throw new TypeError("The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type "+typeof t);if(ct(t,ArrayBuffer)||t&&ct(t.buffer,ArrayBuffer)||typeof SharedArrayBuffer<"u"&&(ct(t,SharedArrayBuffer)||t&&ct(t.buffer,SharedArrayBuffer)))return Si(t,e,n);if(typeof t=="number")throw new TypeError('The "value" argument must not be of type number. Received type number');let r=t.valueOf&&t.valueOf();if(r!=null&&r!==t)return N.from(r,e,n);let i=Hd(t);if(i)return i;if(typeof Symbol<"u"&&Symbol.toPrimitive!=null&&typeof t[Symbol.toPrimitive]=="function")return N.from(t[Symbol.toPrimitive]("string"),e,n);throw new TypeError("The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type "+typeof t)}N.from=function(t,e,n){return $s(t,e,n)};Object.setPrototypeOf(N.prototype,Uint8Array.prototype);Object.setPrototypeOf(N,Uint8Array);function Hs(t){if(typeof t!="number")throw new TypeError('"size" argument must be of type number');if(t<0)throw new RangeError('The value "'+t+'" is invalid for option "size"')}function zd(t,e,n){return Hs(t),t<=0?gt(t):e!==void 0?typeof n=="string"?gt(t).fill(e,n):gt(t).fill(e):gt(t)}N.alloc=function(t,e,n){return zd(t,e,n)};function ki(t){return Hs(t),gt(t<0?0:vi(t)|0)}N.allocUnsafe=function(t){return ki(t)};N.allocUnsafeSlow=function(t){return ki(t)};function Ud(t,e){if((typeof e!="string"||e==="")&&(e="utf8"),!N.isEncoding(e))throw new TypeError("Unknown encoding: "+e);let n=Ws(t,e)|0,r=gt(n),i=r.write(t,e);return i!==n&&(r=r.slice(0,i)),r}function Ei(t){let e=t.length<0?0:vi(t.length)|0,n=gt(e);for(let r=0;r<e;r+=1)n[r]=t[r]&255;return n}function $d(t){if(ct(t,Uint8Array)){let e=new Uint8Array(t);return Si(e.buffer,e.byteOffset,e.byteLength)}return Ei(t)}function Si(t,e,n){if(e<0||t.byteLength<e)throw new RangeError('"offset" is outside of buffer bounds');if(t.byteLength<e+(n||0))throw new RangeError('"length" is outside of buffer bounds');let r;return e===void 0&&n===void 0?r=new Uint8Array(t):n===void 0?r=new Uint8Array(t,e):r=new Uint8Array(t,e,n),Object.setPrototypeOf(r,N.prototype),r}function Hd(t){if(N.isBuffer(t)){let e=vi(t.length)|0,n=gt(e);return n.length===0||t.copy(n,0,0,e),n}if(t.length!==void 0)return typeof t.length!="number"||Pi(t.length)?gt(0):Ei(t);if(t.type==="Buffer"&&Array.isArray(t.data))return Ei(t.data)}function vi(t){if(t>=pr)throw new RangeError("Attempt to allocate Buffer larger than maximum size: 0x"+pr.toString(16)+" bytes");return t|0}function Wd(t){return+t!=t&&(t=0),N.alloc(+t)}N.isBuffer=function(e){return e!=null&&e._isBuffer===!0&&e!==N.prototype};N.compare=function(e,n){if(ct(e,Uint8Array)&&(e=N.from(e,e.offset,e.byteLength)),ct(n,Uint8Array)&&(n=N.from(n,n.offset,n.byteLength)),!N.isBuffer(e)||!N.isBuffer(n))throw new TypeError('The "buf1", "buf2" arguments must be one of type Buffer or Uint8Array');if(e===n)return 0;let r=e.length,i=n.length;for(let o=0,a=Math.min(r,i);o<a;++o)if(e[o]!==n[o]){r=e[o],i=n[o];break}return r<i?-1:i<r?1:0};N.isEncoding=function(e){switch(String(e).toLowerCase()){case"hex":case"utf8":case"utf-8":case"ascii":case"latin1":case"binary":case"base64":case"ucs2":case"ucs-2":case"utf16le":case"utf-16le":return!0;default:return!1}};N.concat=function(e,n){if(!Array.isArray(e))throw new TypeError('"list" argument must be an Array of Buffers');if(e.length===0)return N.alloc(0);let r;if(n===void 0)for(n=0,r=0;r<e.length;++r)n+=e[r].length;let i=N.allocUnsafe(n),o=0;for(r=0;r<e.length;++r){let a=e[r];if(ct(a,Uint8Array))o+a.length>i.length?(N.isBuffer(a)||(a=N.from(a)),a.copy(i,o)):Uint8Array.prototype.set.call(i,a,o);else if(N.isBuffer(a))a.copy(i,o);else throw new TypeError('"list" argument must be an Array of Buffers');o+=a.length}return i};function Ws(t,e){if(N.isBuffer(t))return t.length;if(ArrayBuffer.isView(t)||ct(t,ArrayBuffer))return t.byteLength;if(typeof t!="string")throw new TypeError('The "string" argument must be one of type string, Buffer, or ArrayBuffer. Received type '+typeof t);let n=t.length,r=arguments.length>2&&arguments[2]===!0;if(!r&&n===0)return 0;let i=!1;for(;;)switch(e){case"ascii":case"latin1":case"binary":return n;case"utf8":case"utf-8":return Ii(t).length;case"ucs2":case"ucs-2":case"utf16le":case"utf-16le":return n*2;case"hex":return n>>>1;case"base64":return Zs(t).length;default:if(i)return r?-1:Ii(t).length;e=(""+e).toLowerCase(),i=!0}}N.byteLength=Ws;function Gd(t,e,n){let r=!1;if((e===void 0||e<0)&&(e=0),e>this.length||((n===void 0||n>this.length)&&(n=this.length),n<=0)||(n>>>=0,e>>>=0,n<=e))return"";for(t||(t="utf8");;)switch(t){case"hex":return th(this,e,n);case"utf8":case"utf-8":return js(this,e,n);case"ascii":return Zd(this,e,n);case"latin1":case"binary":return eh(this,e,n);case"base64":return Jd(this,e,n);case"ucs2":case"ucs-2":case"utf16le":case"utf-16le":return nh(this,e,n);default:if(r)throw new TypeError("Unknown encoding: "+t);t=(t+"").toLowerCase(),r=!0}}N.prototype._isBuffer=!0;function Lt(t,e,n){let r=t[e];t[e]=t[n],t[n]=r}N.prototype.swap16=function(){let e=this.length;if(e%2!==0)throw new RangeError("Buffer size must be a multiple of 16-bits");for(let n=0;n<e;n+=2)Lt(this,n,n+1);return this};N.prototype.swap32=function(){let e=this.length;if(e%4!==0)throw new RangeError("Buffer size must be a multiple of 32-bits");for(let n=0;n<e;n+=4)Lt(this,n,n+3),Lt(this,n+1,n+2);return this};N.prototype.swap64=function(){let e=this.length;if(e%8!==0)throw new RangeError("Buffer size must be a multiple of 64-bits");for(let n=0;n<e;n+=8)Lt(this,n,n+7),Lt(this,n+1,n+6),Lt(this,n+2,n+5),Lt(this,n+3,n+4);return this};N.prototype.toString=function(){let e=this.length;return e===0?"":arguments.length===0?js(this,0,e):Gd.apply(this,arguments)};N.prototype.toLocaleString=N.prototype.toString;N.prototype.equals=function(e){if(!N.isBuffer(e))throw new TypeError("Argument must be a Buffer");return this===e?!0:N.compare(this,e)===0};N.prototype.inspect=function(){let e="",n=Jt.INSPECT_MAX_BYTES;return e=this.toString("hex",0,n).replace(/(.{2})/g,"$1 ").trim(),this.length>n&&(e+=" ... "),"<Buffer "+e+">"};Ns&&(N.prototype[Ns]=N.prototype.inspect);N.prototype.compare=function(e,n,r,i,o){if(ct(e,Uint8Array)&&(e=N.from(e,e.offset,e.byteLength)),!N.isBuffer(e))throw new TypeError('The "target" argument must be one of type Buffer or Uint8Array. Received type '+typeof e);if(n===void 0&&(n=0),r===void 0&&(r=e?e.length:0),i===void 0&&(i=0),o===void 0&&(o=this.length),n<0||r>e.length||i<0||o>this.length)throw new RangeError("out of range index");if(i>=o&&n>=r)return 0;if(i>=o)return-1;if(n>=r)return 1;if(n>>>=0,r>>>=0,i>>>=0,o>>>=0,this===e)return 0;let a=o-i,s=r-n,c=Math.min(a,s),l=this.slice(i,o),f=e.slice(n,r);for(let u=0;u<c;++u)if(l[u]!==f[u]){a=l[u],s=f[u];break}return a<s?-1:s<a?1:0};function Gs(t,e,n,r,i){if(t.length===0)return-1;if(typeof n=="string"?(r=n,n=0):n>2147483647?n=2147483647:n<-2147483648&&(n=-2147483648),n=+n,Pi(n)&&(n=i?0:t.length-1),n<0&&(n=t.length+n),n>=t.length){if(i)return-1;n=t.length-1}else if(n<0)if(i)n=0;else return-1;if(typeof e=="string"&&(e=N.from(e,r)),N.isBuffer(e))return e.length===0?-1:Os(t,e,n,r,i);if(typeof e=="number")return e=e&255,typeof Uint8Array.prototype.indexOf=="function"?i?Uint8Array.prototype.indexOf.call(t,e,n):Uint8Array.prototype.lastIndexOf.call(t,e,n):Os(t,[e],n,r,i);throw new TypeError("val must be string, number or Buffer")}function Os(t,e,n,r,i){let o=1,a=t.length,s=e.length;if(r!==void 0&&(r=String(r).toLowerCase(),r==="ucs2"||r==="ucs-2"||r==="utf16le"||r==="utf-16le")){if(t.length<2||e.length<2)return-1;o=2,a/=2,s/=2,n/=2}function c(f,u){return o===1?f[u]:f.readUInt16BE(u*o)}let l;if(i){let f=-1;for(l=n;l<a;l++)if(c(t,l)===c(e,f===-1?0:l-f)){if(f===-1&&(f=l),l-f+1===s)return f*o}else f!==-1&&(l-=l-f),f=-1}else for(n+s>a&&(n=a-s),l=n;l>=0;l--){let f=!0;for(let u=0;u<s;u++)if(c(t,l+u)!==c(e,u)){f=!1;break}if(f)return l}return-1}N.prototype.includes=function(e,n,r){return this.indexOf(e,n,r)!==-1};N.prototype.indexOf=function(e,n,r){return Gs(this,e,n,r,!0)};N.prototype.lastIndexOf=function(e,n,r){return Gs(this,e,n,r,!1)};function jd(t,e,n,r){n=Number(n)||0;let i=t.length-n;r?(r=Number(r),r>i&&(r=i)):r=i;let o=e.length;r>o/2&&(r=o/2);let a;for(a=0;a<r;++a){let s=parseInt(e.substr(a*2,2),16);if(Pi(s))return a;t[n+a]=s}return a}function Yd(t,e,n,r){return ur(Ii(e,t.length-n),t,n,r)}function qd(t,e,n,r){return ur(ah(e),t,n,r)}function Xd(t,e,n,r){return ur(Zs(e),t,n,r)}function Kd(t,e,n,r){return ur(sh(e,t.length-n),t,n,r)}N.prototype.write=function(e,n,r,i){if(n===void 0)i="utf8",r=this.length,n=0;else if(r===void 0&&typeof n=="string")i=n,r=this.length,n=0;else if(isFinite(n))n=n>>>0,isFinite(r)?(r=r>>>0,i===void 0&&(i="utf8")):(i=r,r=void 0);else throw new Error("Buffer.write(string, encoding, offset[, length]) is no longer supported");let o=this.length-n;if((r===void 0||r>o)&&(r=o),e.length>0&&(r<0||n<0)||n>this.length)throw new RangeError("Attempt to write outside buffer bounds");i||(i="utf8");let a=!1;for(;;)switch(i){case"hex":return jd(this,e,n,r);case"utf8":case"utf-8":return Yd(this,e,n,r);case"ascii":case"latin1":case"binary":return qd(this,e,n,r);case"base64":return Xd(this,e,n,r);case"ucs2":case"ucs-2":case"utf16le":case"utf-16le":return Kd(this,e,n,r);default:if(a)throw new TypeError("Unknown encoding: "+i);i=(""+i).toLowerCase(),a=!0}};N.prototype.toJSON=function(){return{type:"Buffer",data:Array.prototype.slice.call(this._arr||this,0)}};function Jd(t,e,n){return e===0&&n===t.length?Ci.fromByteArray(t):Ci.fromByteArray(t.slice(e,n))}function js(t,e,n){n=Math.min(t.length,n);let r=[],i=e;for(;i<n;){let o=t[i],a=null,s=o>239?4:o>223?3:o>191?2:1;if(i+s<=n){let c,l,f,u;switch(s){case 1:o<128&&(a=o);break;case 2:c=t[i+1],(c&192)===128&&(u=(o&31)<<6|c&63,u>127&&(a=u));break;case 3:c=t[i+1],l=t[i+2],(c&192)===128&&(l&192)===128&&(u=(o&15)<<12|(c&63)<<6|l&63,u>2047&&(u<55296||u>57343)&&(a=u));break;case 4:c=t[i+1],l=t[i+2],f=t[i+3],(c&192)===128&&(l&192)===128&&(f&192)===128&&(u=(o&15)<<18|(c&63)<<12|(l&63)<<6|f&63,u>65535&&u<1114112&&(a=u))}}a===null?(a=65533,s=1):a>65535&&(a-=65536,r.push(a>>>10&1023|55296),a=56320|a&1023),r.push(a),i+=s}return Vd(r)}var zs=4096;function Vd(t){let e=t.length;if(e<=zs)return String.fromCharCode.apply(String,t);let n="",r=0;for(;r<e;)n+=String.fromCharCode.apply(String,t.slice(r,r+=zs));return n}function Zd(t,e,n){let r="";n=Math.min(t.length,n);for(let i=e;i<n;++i)r+=String.fromCharCode(t[i]&127);return r}function eh(t,e,n){let r="";n=Math.min(t.length,n);for(let i=e;i<n;++i)r+=String.fromCharCode(t[i]);return r}function th(t,e,n){let r=t.length;(!e||e<0)&&(e=0),(!n||n<0||n>r)&&(n=r);let i="";for(let o=e;o<n;++o)i+=ch[t[o]];return i}function nh(t,e,n){let r=t.slice(e,n),i="";for(let o=0;o<r.length-1;o+=2)i+=String.fromCharCode(r[o]+r[o+1]*256);return i}N.prototype.slice=function(e,n){let r=this.length;e=~~e,n=n===void 0?r:~~n,e<0?(e+=r,e<0&&(e=0)):e>r&&(e=r),n<0?(n+=r,n<0&&(n=0)):n>r&&(n=r),n<e&&(n=e);let i=this.subarray(e,n);return Object.setPrototypeOf(i,N.prototype),i};function Pe(t,e,n){if(t%1!==0||t<0)throw new RangeError("offset is not uint");if(t+e>n)throw new RangeError("Trying to access beyond buffer length")}N.prototype.readUintLE=N.prototype.readUIntLE=function(e,n,r){e=e>>>0,n=n>>>0,r||Pe(e,n,this.length);let i=this[e],o=1,a=0;for(;++a<n&&(o*=256);)i+=this[e+a]*o;return i};N.prototype.readUintBE=N.prototype.readUIntBE=function(e,n,r){e=e>>>0,n=n>>>0,r||Pe(e,n,this.length);let i=this[e+--n],o=1;for(;n>0&&(o*=256);)i+=this[e+--n]*o;return i};N.prototype.readUint8=N.prototype.readUInt8=function(e,n){return e=e>>>0,n||Pe(e,1,this.length),this[e]};N.prototype.readUint16LE=N.prototype.readUInt16LE=function(e,n){return e=e>>>0,n||Pe(e,2,this.length),this[e]|this[e+1]<<8};N.prototype.readUint16BE=N.prototype.readUInt16BE=function(e,n){return e=e>>>0,n||Pe(e,2,this.length),this[e]<<8|this[e+1]};N.prototype.readUint32LE=N.prototype.readUInt32LE=function(e,n){return e=e>>>0,n||Pe(e,4,this.length),(this[e]|this[e+1]<<8|this[e+2]<<16)+this[e+3]*16777216};N.prototype.readUint32BE=N.prototype.readUInt32BE=function(e,n){return e=e>>>0,n||Pe(e,4,this.length),this[e]*16777216+(this[e+1]<<16|this[e+2]<<8|this[e+3])};N.prototype.readBigUInt64LE=vt(function(e){e=e>>>0,Kt(e,"offset");let n=this[e],r=this[e+7];(n===void 0||r===void 0)&&bn(e,this.length-8);let i=n+this[++e]*2**8+this[++e]*2**16+this[++e]*2**24,o=this[++e]+this[++e]*2**8+this[++e]*2**16+r*2**24;return BigInt(i)+(BigInt(o)<<BigInt(32))});N.prototype.readBigUInt64BE=vt(function(e){e=e>>>0,Kt(e,"offset");let n=this[e],r=this[e+7];(n===void 0||r===void 0)&&bn(e,this.length-8);let i=n*2**24+this[++e]*2**16+this[++e]*2**8+this[++e],o=this[++e]*2**24+this[++e]*2**16+this[++e]*2**8+r;return(BigInt(i)<<BigInt(32))+BigInt(o)});N.prototype.readIntLE=function(e,n,r){e=e>>>0,n=n>>>0,r||Pe(e,n,this.length);let i=this[e],o=1,a=0;for(;++a<n&&(o*=256);)i+=this[e+a]*o;return o*=128,i>=o&&(i-=Math.pow(2,8*n)),i};N.prototype.readIntBE=function(e,n,r){e=e>>>0,n=n>>>0,r||Pe(e,n,this.length);let i=n,o=1,a=this[e+--i];for(;i>0&&(o*=256);)a+=this[e+--i]*o;return o*=128,a>=o&&(a-=Math.pow(2,8*n)),a};N.prototype.readInt8=function(e,n){return e=e>>>0,n||Pe(e,1,this.length),this[e]&128?(255-this[e]+1)*-1:this[e]};N.prototype.readInt16LE=function(e,n){e=e>>>0,n||Pe(e,2,this.length);let r=this[e]|this[e+1]<<8;return r&32768?r|4294901760:r};N.prototype.readInt16BE=function(e,n){e=e>>>0,n||Pe(e,2,this.length);let r=this[e+1]|this[e]<<8;return r&32768?r|4294901760:r};N.prototype.readInt32LE=function(e,n){return e=e>>>0,n||Pe(e,4,this.length),this[e]|this[e+1]<<8|this[e+2]<<16|this[e+3]<<24};N.prototype.readInt32BE=function(e,n){return e=e>>>0,n||Pe(e,4,this.length),this[e]<<24|this[e+1]<<16|this[e+2]<<8|this[e+3]};N.prototype.readBigInt64LE=vt(function(e){e=e>>>0,Kt(e,"offset");let n=this[e],r=this[e+7];(n===void 0||r===void 0)&&bn(e,this.length-8);let i=this[e+4]+this[e+5]*2**8+this[e+6]*2**16+(r<<24);return(BigInt(i)<<BigInt(32))+BigInt(n+this[++e]*2**8+this[++e]*2**16+this[++e]*2**24)});N.prototype.readBigInt64BE=vt(function(e){e=e>>>0,Kt(e,"offset");let n=this[e],r=this[e+7];(n===void 0||r===void 0)&&bn(e,this.length-8);let i=(n<<24)+this[++e]*2**16+this[++e]*2**8+this[++e];return(BigInt(i)<<BigInt(32))+BigInt(this[++e]*2**24+this[++e]*2**16+this[++e]*2**8+r)});N.prototype.readFloatLE=function(e,n){return e=e>>>0,n||Pe(e,4,this.length),Xt.read(this,e,!0,23,4)};N.prototype.readFloatBE=function(e,n){return e=e>>>0,n||Pe(e,4,this.length),Xt.read(this,e,!1,23,4)};N.prototype.readDoubleLE=function(e,n){return e=e>>>0,n||Pe(e,8,this.length),Xt.read(this,e,!0,52,8)};N.prototype.readDoubleBE=function(e,n){return e=e>>>0,n||Pe(e,8,this.length),Xt.read(this,e,!1,52,8)};function He(t,e,n,r,i,o){if(!N.isBuffer(t))throw new TypeError('"buffer" argument must be a Buffer instance');if(e>i||e<o)throw new RangeError('"value" argument is out of bounds');if(n+r>t.length)throw new RangeError("Index out of range")}N.prototype.writeUintLE=N.prototype.writeUIntLE=function(e,n,r,i){if(e=+e,n=n>>>0,r=r>>>0,!i){let s=Math.pow(2,8*r)-1;He(this,e,n,r,s,0)}let o=1,a=0;for(this[n]=e&255;++a<r&&(o*=256);)this[n+a]=e/o&255;return n+r};N.prototype.writeUintBE=N.prototype.writeUIntBE=function(e,n,r,i){if(e=+e,n=n>>>0,r=r>>>0,!i){let s=Math.pow(2,8*r)-1;He(this,e,n,r,s,0)}let o=r-1,a=1;for(this[n+o]=e&255;--o>=0&&(a*=256);)this[n+o]=e/a&255;return n+r};N.prototype.writeUint8=N.prototype.writeUInt8=function(e,n,r){return e=+e,n=n>>>0,r||He(this,e,n,1,255,0),this[n]=e&255,n+1};N.prototype.writeUint16LE=N.prototype.writeUInt16LE=function(e,n,r){return e=+e,n=n>>>0,r||He(this,e,n,2,65535,0),this[n]=e&255,this[n+1]=e>>>8,n+2};N.prototype.writeUint16BE=N.prototype.writeUInt16BE=function(e,n,r){return e=+e,n=n>>>0,r||He(this,e,n,2,65535,0),this[n]=e>>>8,this[n+1]=e&255,n+2};N.prototype.writeUint32LE=N.prototype.writeUInt32LE=function(e,n,r){return e=+e,n=n>>>0,r||He(this,e,n,4,4294967295,0),this[n+3]=e>>>24,this[n+2]=e>>>16,this[n+1]=e>>>8,this[n]=e&255,n+4};N.prototype.writeUint32BE=N.prototype.writeUInt32BE=function(e,n,r){return e=+e,n=n>>>0,r||He(this,e,n,4,4294967295,0),this[n]=e>>>24,this[n+1]=e>>>16,this[n+2]=e>>>8,this[n+3]=e&255,n+4};function Ys(t,e,n,r,i){Vs(e,r,i,t,n,7);let o=Number(e&BigInt(4294967295));t[n++]=o,o=o>>8,t[n++]=o,o=o>>8,t[n++]=o,o=o>>8,t[n++]=o;let a=Number(e>>BigInt(32)&BigInt(4294967295));return t[n++]=a,a=a>>8,t[n++]=a,a=a>>8,t[n++]=a,a=a>>8,t[n++]=a,n}function qs(t,e,n,r,i){Vs(e,r,i,t,n,7);let o=Number(e&BigInt(4294967295));t[n+7]=o,o=o>>8,t[n+6]=o,o=o>>8,t[n+5]=o,o=o>>8,t[n+4]=o;let a=Number(e>>BigInt(32)&BigInt(4294967295));return t[n+3]=a,a=a>>8,t[n+2]=a,a=a>>8,t[n+1]=a,a=a>>8,t[n]=a,n+8}N.prototype.writeBigUInt64LE=vt(function(e,n=0){return Ys(this,e,n,BigInt(0),BigInt("0xffffffffffffffff"))});N.prototype.writeBigUInt64BE=vt(function(e,n=0){return qs(this,e,n,BigInt(0),BigInt("0xffffffffffffffff"))});N.prototype.writeIntLE=function(e,n,r,i){if(e=+e,n=n>>>0,!i){let c=Math.pow(2,8*r-1);He(this,e,n,r,c-1,-c)}let o=0,a=1,s=0;for(this[n]=e&255;++o<r&&(a*=256);)e<0&&s===0&&this[n+o-1]!==0&&(s=1),this[n+o]=(e/a>>0)-s&255;return n+r};N.prototype.writeIntBE=function(e,n,r,i){if(e=+e,n=n>>>0,!i){let c=Math.pow(2,8*r-1);He(this,e,n,r,c-1,-c)}let o=r-1,a=1,s=0;for(this[n+o]=e&255;--o>=0&&(a*=256);)e<0&&s===0&&this[n+o+1]!==0&&(s=1),this[n+o]=(e/a>>0)-s&255;return n+r};N.prototype.writeInt8=function(e,n,r){return e=+e,n=n>>>0,r||He(this,e,n,1,127,-128),e<0&&(e=255+e+1),this[n]=e&255,n+1};N.prototype.writeInt16LE=function(e,n,r){return e=+e,n=n>>>0,r||He(this,e,n,2,32767,-32768),this[n]=e&255,this[n+1]=e>>>8,n+2};N.prototype.writeInt16BE=function(e,n,r){return e=+e,n=n>>>0,r||He(this,e,n,2,32767,-32768),this[n]=e>>>8,this[n+1]=e&255,n+2};N.prototype.writeInt32LE=function(e,n,r){return e=+e,n=n>>>0,r||He(this,e,n,4,2147483647,-2147483648),this[n]=e&255,this[n+1]=e>>>8,this[n+2]=e>>>16,this[n+3]=e>>>24,n+4};N.prototype.writeInt32BE=function(e,n,r){return e=+e,n=n>>>0,r||He(this,e,n,4,2147483647,-2147483648),e<0&&(e=4294967295+e+1),this[n]=e>>>24,this[n+1]=e>>>16,this[n+2]=e>>>8,this[n+3]=e&255,n+4};N.prototype.writeBigInt64LE=vt(function(e,n=0){return Ys(this,e,n,-BigInt("0x8000000000000000"),BigInt("0x7fffffffffffffff"))});N.prototype.writeBigInt64BE=vt(function(e,n=0){return qs(this,e,n,-BigInt("0x8000000000000000"),BigInt("0x7fffffffffffffff"))});function Xs(t,e,n,r,i,o){if(n+r>t.length)throw new RangeError("Index out of range");if(n<0)throw new RangeError("Index out of range")}function Ks(t,e,n,r,i){return e=+e,n=n>>>0,i||Xs(t,e,n,4,34028234663852886e22,-34028234663852886e22),Xt.write(t,e,n,r,23,4),n+4}N.prototype.writeFloatLE=function(e,n,r){return Ks(this,e,n,!0,r)};N.prototype.writeFloatBE=function(e,n,r){return Ks(this,e,n,!1,r)};function Js(t,e,n,r,i){return e=+e,n=n>>>0,i||Xs(t,e,n,8,17976931348623157e292,-17976931348623157e292),Xt.write(t,e,n,r,52,8),n+8}N.prototype.writeDoubleLE=function(e,n,r){return Js(this,e,n,!0,r)};N.prototype.writeDoubleBE=function(e,n,r){return Js(this,e,n,!1,r)};N.prototype.copy=function(e,n,r,i){if(!N.isBuffer(e))throw new TypeError("argument should be a Buffer");if(r||(r=0),!i&&i!==0&&(i=this.length),n>=e.length&&(n=e.length),n||(n=0),i>0&&i<r&&(i=r),i===r||e.length===0||this.length===0)return 0;if(n<0)throw new RangeError("targetStart out of bounds");if(r<0||r>=this.length)throw new RangeError("Index out of range");if(i<0)throw new RangeError("sourceEnd out of bounds");i>this.length&&(i=this.length),e.length-n<i-r&&(i=e.length-n+r);let o=i-r;return this===e&&typeof Uint8Array.prototype.copyWithin=="function"?this.copyWithin(n,r,i):Uint8Array.prototype.set.call(e,this.subarray(r,i),n),o};N.prototype.fill=function(e,n,r,i){if(typeof e=="string"){if(typeof n=="string"?(i=n,n=0,r=this.length):typeof r=="string"&&(i=r,r=this.length),i!==void 0&&typeof i!="string")throw new TypeError("encoding must be a string");if(typeof i=="string"&&!N.isEncoding(i))throw new TypeError("Unknown encoding: "+i);if(e.length===1){let a=e.charCodeAt(0);(i==="utf8"&&a<128||i==="latin1")&&(e=a)}}else typeof e=="number"?e=e&255:typeof e=="boolean"&&(e=Number(e));if(n<0||this.length<n||this.length<r)throw new RangeError("Out of range index");if(r<=n)return this;n=n>>>0,r=r===void 0?this.length:r>>>0,e||(e=0);let o;if(typeof e=="number")for(o=n;o<r;++o)this[o]=e;else{let a=N.isBuffer(e)?e:N.from(e,i),s=a.length;if(s===0)throw new TypeError('The value "'+e+'" is invalid for argument "value"');for(o=0;o<r-n;++o)this[o+n]=a[o%s]}return this};var qt={};function Fi(t,e,n){qt[t]=class extends n{constructor(){super(),Object.defineProperty(this,"message",{value:e.apply(this,arguments),writable:!0,configurable:!0}),this.name=`${this.name} [${t}]`,this.stack,delete this.name}get code(){return t}set code(i){Object.defineProperty(this,"code",{configurable:!0,enumerable:!0,value:i,writable:!0})}toString(){return`${this.name} [${t}]: ${this.message}`}}}Fi("ERR_BUFFER_OUT_OF_BOUNDS",function(t){return t?`${t} is outside of buffer bounds`:"Attempt to access memory outside buffer bounds"},RangeError);Fi("ERR_INVALID_ARG_TYPE",function(t,e){return`The "${t}" argument must be of type number. Received type ${typeof e}`},TypeError);Fi("ERR_OUT_OF_RANGE",function(t,e,n){let r=`The value of "${t}" is out of range.`,i=n;return Number.isInteger(n)&&Math.abs(n)>2**32?i=Us(String(n)):typeof n=="bigint"&&(i=String(n),(n>BigInt(2)**BigInt(32)||n<-(BigInt(2)**BigInt(32)))&&(i=Us(i)),i+="n"),r+=` It must be ${e}. Received ${i}`,r},RangeError);function Us(t){let e="",n=t.length,r=t[0]==="-"?1:0;for(;n>=r+4;n-=3)e=`_${t.slice(n-3,n)}${e}`;return`${t.slice(0,n)}${e}`}function rh(t,e,n){Kt(e,"offset"),(t[e]===void 0||t[e+n]===void 0)&&bn(e,t.length-(n+1))}function Vs(t,e,n,r,i,o){if(t>n||t<e){let a=typeof e=="bigint"?"n":"",s;throw o>3?e===0||e===BigInt(0)?s=`>= 0${a} and < 2${a} ** ${(o+1)*8}${a}`:s=`>= -(2${a} ** ${(o+1)*8-1}${a}) and < 2 ** ${(o+1)*8-1}${a}`:s=`>= ${e}${a} and <= ${n}${a}`,new qt.ERR_OUT_OF_RANGE("value",s,t)}rh(r,i,o)}function Kt(t,e){if(typeof t!="number")throw new qt.ERR_INVALID_ARG_TYPE(e,"number",t)}function bn(t,e,n){throw Math.floor(t)!==t?(Kt(t,n),new qt.ERR_OUT_OF_RANGE(n||"offset","an integer",t)):e<0?new qt.ERR_BUFFER_OUT_OF_BOUNDS:new qt.ERR_OUT_OF_RANGE(n||"offset",`>= ${n?1:0} and <= ${e}`,t)}var ih=/[^+/0-9A-Za-z-_]/g;function oh(t){if(t=t.split("=")[0],t=t.trim().replace(ih,""),t.length<2)return"";for(;t.length%4!==0;)t=t+"=";return t}function Ii(t,e){e=e||1/0;let n,r=t.length,i=null,o=[];for(let a=0;a<r;++a){if(n=t.charCodeAt(a),n>55295&&n<57344){if(!i){if(n>56319){(e-=3)>-1&&o.push(239,191,189);continue}else if(a+1===r){(e-=3)>-1&&o.push(239,191,189);continue}i=n;continue}if(n<56320){(e-=3)>-1&&o.push(239,191,189),i=n;continue}n=(i-55296<<10|n-56320)+65536}else i&&(e-=3)>-1&&o.push(239,191,189);if(i=null,n<128){if((e-=1)<0)break;o.push(n)}else if(n<2048){if((e-=2)<0)break;o.push(n>>6|192,n&63|128)}else if(n<65536){if((e-=3)<0)break;o.push(n>>12|224,n>>6&63|128,n&63|128)}else if(n<1114112){if((e-=4)<0)break;o.push(n>>18|240,n>>12&63|128,n>>6&63|128,n&63|128)}else throw new Error("Invalid code point")}return o}function ah(t){let e=[];for(let n=0;n<t.length;++n)e.push(t.charCodeAt(n)&255);return e}function sh(t,e){let n,r,i,o=[];for(let a=0;a<t.length&&!((e-=2)<0);++a)n=t.charCodeAt(a),r=n>>8,i=n%256,o.push(i),o.push(r);return o}function Zs(t){return Ci.toByteArray(oh(t))}function ur(t,e,n,r){let i;for(i=0;i<r&&!(i+n>=e.length||i>=t.length);++i)e[i+n]=t[i];return i}function ct(t,e){return t instanceof e||t!=null&&t.constructor!=null&&t.constructor.name!=null&&t.constructor.name===e.name}function Pi(t){return t!==t}var ch=(function(){let t="0123456789abcdef",e=new Array(256);for(let n=0;n<16;++n){let r=n*16;for(let i=0;i<16;++i)e[r+i]=t[n]+t[i]}return e})();function vt(t){return typeof BigInt>"u"?lh:t}function lh(){throw new Error("BigInt not supported")}});function Pn(t,...e){return typeof t!="function"?0:setTimeout(()=>t(...e),0)}function ji(t){t&&clearTimeout(t)}var v0=(()=>{let t=typeof globalThis<"u"?globalThis:typeof window<"u"?window:null;if(!t)return!1;try{return Object.defineProperty(t,"setImmediate",{configurable:!0,writable:!0,value:Pn}),Object.defineProperty(t,"clearImmediate",{configurable:!0,writable:!0,value:ji}),t.setImmediate===Pn}catch{try{return t.setImmediate=Pn,t.clearImmediate=ji,t.setImmediate===Pn}catch{return!1}}})();var $=(t,e,n,r,i,o={})=>({ext:t,kind:e,label:n,short:r,tone:i,renderer:o.renderer||null,legacyKind:o.legacyKind||null,supported:o.supported!==!1,image:!!o.image,note:o.note||""}),ie={pdf:$("pdf","pdf","PDF 文档","PDF","red",{renderer:"pdf"}),docx:$("docx","docx","Word 文档","DOC","blue",{renderer:"docx"}),docm:$("docm","docx","Word 文档","DOC","blue",{renderer:"docx"}),dotx:$("dotx","docx","Word 模板","DOC","blue",{renderer:"docx"}),dotm:$("dotm","docx","Word 模板","DOC","blue",{renderer:"docx"}),doc:$("doc","doc-legacy","Word 文档（97-2003）","DOC","blue",{renderer:"legacy-doc"}),dot:$("dot","doc-legacy","Word 模板（97-2003）","DOC","blue",{renderer:"legacy-doc"}),wps:$("wps","doc-legacy","WPS 文字文档","WPS","blue",{renderer:"legacy-doc"}),wpt:$("wpt","doc-legacy","WPS 文字模板","WPS","blue",{renderer:"legacy-doc"}),xlsx:$("xlsx","sheet","Excel 工作簿","XLS","green",{renderer:"sheet"}),xlsm:$("xlsm","sheet","Excel 工作簿","XLS","green",{renderer:"sheet"}),xlsb:$("xlsb","sheet","Excel 工作簿","XLS","green",{renderer:"sheet"}),xltx:$("xltx","sheet","Excel 模板","XLS","green",{renderer:"sheet"}),xltm:$("xltm","sheet","Excel 模板","XLS","green",{renderer:"sheet"}),xls:$("xls","sheet","Excel 工作簿（97-2003）","XLS","green",{renderer:"sheet"}),xlt:$("xlt","sheet","Excel 模板（97-2003）","XLS","green",{renderer:"sheet"}),csv:$("csv","csv","CSV 表格","CSV","green",{renderer:"sheet"}),tsv:$("tsv","csv","TSV 表格","TSV","green",{renderer:"sheet"}),et:$("et","sheet","WPS 表格","ET","green",{renderer:"sheet"}),ett:$("ett","sheet","WPS 表格模板","ET","green",{renderer:"sheet"}),pptx:$("pptx","pptx","PowerPoint 演示文稿","PPT","orange",{renderer:"pptx"}),pptm:$("pptm","pptx","PowerPoint 演示文稿","PPT","orange",{renderer:"pptx"}),ppsx:$("ppsx","pptx","PowerPoint 放映","PPT","orange",{renderer:"pptx"}),ppsm:$("ppsm","pptx","PowerPoint 放映","PPT","orange",{renderer:"pptx"}),potx:$("potx","pptx","PowerPoint 模板","PPT","orange",{renderer:"pptx"}),potm:$("potm","pptx","PowerPoint 模板","PPT","orange",{renderer:"pptx"}),ppt:$("ppt","legacy-ppt","PowerPoint 演示文稿（97-2003）","PPT","orange",{renderer:"legacy-ppt"}),pps:$("pps","legacy-ppt","PowerPoint 放映（97-2003）","PPT","orange",{renderer:"legacy-ppt"}),pot:$("pot","legacy-ppt","PowerPoint 模板（97-2003）","PPT","orange",{renderer:"legacy-ppt"}),dps:$("dps","legacy-ppt","WPS 演示文稿","DPS","orange",{renderer:"legacy-ppt"}),dpt:$("dpt","legacy-ppt","WPS 演示模板","DPT","orange",{renderer:"legacy-ppt"}),txt:$("txt","text","文本文件","TXT","slate",{renderer:"text"}),md:$("md","text","Markdown 文档","MD","slate",{renderer:"text"}),json:$("json","text","JSON 文件","JSON","slate",{renderer:"text"}),xml:$("xml","text","XML 文件","XML","slate",{renderer:"text"}),log:$("log","text","日志文件","LOG","slate",{renderer:"text"}),yaml:$("yaml","text","YAML 配置","YAML","slate",{renderer:"code"}),yml:$("yml","text","YAML 配置","YML","slate",{renderer:"code"}),toml:$("toml","text","TOML 配置","TOML","slate",{renderer:"code"}),ini:$("ini","text","INI 配置文件","INI","slate",{renderer:"code"}),env:$("env","text","环境变量文件","ENV","slate",{renderer:"code"}),conf:$("conf","text","配置文件","CONF","slate",{renderer:"code"}),properties:$("properties","text","属性配置文件","PROP","slate",{renderer:"code"}),lrc:$("lrc","text","LRC 歌词文件","LRC","slate",{renderer:"text"}),srt:$("srt","text","SRT 字幕文件","SRT","slate",{renderer:"text"}),vtt:$("vtt","text","WebVTT 字幕","VTT","slate",{renderer:"text"}),html:$("html","code","HTML 网页源码","HTML","orange",{renderer:"code"}),htm:$("htm","code","HTML 网页源码","HTM","orange",{renderer:"code"}),css:$("css","code","CSS 样式表","CSS","blue",{renderer:"code"}),scss:$("scss","code","SCSS 样式表","SCSS","blue",{renderer:"code"}),less:$("less","code","Less 样式表","LESS","blue",{renderer:"code"}),js:$("js","code","JavaScript 脚本","JS","violet",{renderer:"code"}),mjs:$("mjs","code","JavaScript 模块","MJS","violet",{renderer:"code"}),cjs:$("cjs","code","CommonJS 模块","CJS","violet",{renderer:"code"}),jsx:$("jsx","code","React JSX 源码","JSX","violet",{renderer:"code"}),ts:$("ts","code","TypeScript 源码","TS","blue",{renderer:"code"}),tsx:$("tsx","code","React TSX 源码","TSX","blue",{renderer:"code"}),vue:$("vue","code","Vue 单文件组件","VUE","green",{renderer:"code"}),svelte:$("svelte","code","Svelte 组件","SVE","orange",{renderer:"code"}),py:$("py","code","Python 源码","PY","blue",{renderer:"code"}),java:$("java","code","Java 源码","JAVA","orange",{renderer:"code"}),cpp:$("cpp","code","C++ 源码","CPP","blue",{renderer:"code"}),hpp:$("hpp","code","C++ 头文件","HPP","blue",{renderer:"code"}),cs:$("cs","code","C# 源码","CS","violet",{renderer:"code"}),go:$("go","code","Go 源码","GO","green",{renderer:"code"}),rs:$("rs","code","Rust 源码","RS","orange",{renderer:"code"}),php:$("php","code","PHP 源码","PHP","violet",{renderer:"code"}),rb:$("rb","code","Ruby 源码","RB","red",{renderer:"code"}),swift:$("swift","code","Swift 源码","SWIFT","orange",{renderer:"code"}),kt:$("kt","code","Kotlin 源码","KT","violet",{renderer:"code"}),scala:$("scala","code","Scala 源码","SCALA","red",{renderer:"code"}),sh:$("sh","code","Shell 脚本","SH","slate",{renderer:"code"}),bash:$("bash","code","Bash 脚本","BASH","slate",{renderer:"code"}),zsh:$("zsh","code","Zsh 脚本","ZSH","slate",{renderer:"code"}),bat:$("bat","code","Windows 批处理","BAT","slate",{renderer:"code"}),ps1:$("ps1","code","PowerShell 脚本","PS1","blue",{renderer:"code"}),sql:$("sql","code","SQL 脚本","SQL","green",{renderer:"code"}),lua:$("lua","code","Lua 脚本","LUA","blue",{renderer:"code"}),dart:$("dart","code","Dart 源码","DART","blue",{renderer:"code"}),diff:$("diff","code","Diff 差异文件","DIFF","slate",{renderer:"code"}),patch:$("patch","code","补丁文件","PATCH","slate",{renderer:"code"}),graphql:$("graphql","code","GraphQL 模式","GQL","violet",{renderer:"code"}),proto:$("proto","code","Protobuf 定义","PROTO","slate",{renderer:"code"}),pl:$("pl","code","Perl 脚本","PL","slate",{renderer:"code"}),rtf:$("rtf","rtf","RTF 富文本","RTF","slate",{renderer:"rtf"}),ofd:$("ofd","legacy","OFD 版式文档","OFD","red",{renderer:"unsupported",legacyKind:"ofd",supported:!1,note:"OFD 版式文档暂不支持在线预览，请下载后使用 OFD 阅读器打开。"}),png:$("png","image","PNG 图片","PNG","violet",{renderer:"image",image:!0}),jpg:$("jpg","image","JPEG 图片","JPG","violet",{renderer:"image",image:!0}),jpeg:$("jpeg","image","JPEG 图片","JPG","violet",{renderer:"image",image:!0}),gif:$("gif","image","GIF 图片","GIF","violet",{renderer:"image",image:!0}),webp:$("webp","image","WebP 图片","WEBP","violet",{renderer:"image",image:!0}),bmp:$("bmp","image","BMP 图片","BMP","violet",{renderer:"image",image:!0}),svg:$("svg","image","SVG 图片","SVG","violet",{renderer:"image",image:!0}),avif:$("avif","image","AVIF 图片","AVIF","violet",{renderer:"image",image:!0}),psd:$("psd","design","Photoshop 文档","PSD","blue",{renderer:"psd"}),psb:$("psb","design","Photoshop 大型文档","PSB","blue",{renderer:"psd"}),ai:$("ai","design","Illustrator 矢量文件","AI","orange",{renderer:"ai"}),eps:$("eps","design","EPS 矢量图","EPS","orange",{renderer:"eps"}),dxf:$("dxf","cad","AutoCAD DXF 图纸","DXF","slate",{renderer:"dxf"}),dwg:$("dwg","cad","AutoCAD DWG 图纸","DWG","slate",{renderer:"dwg"}),dwf:$("dwf","cad","Autodesk DWF 图纸","DWF","slate",{renderer:"archive"}),zip:$("zip","archive","ZIP 压缩包","ZIP","green",{renderer:"archive"}),rar:$("rar","archive","RAR 压缩包","RAR","violet",{renderer:"archive"}),"7z":$("7z","archive","7Z 压缩包","7Z","orange",{renderer:"archive"}),tar:$("tar","archive","TAR 归档包","TAR","slate",{renderer:"archive"}),gz:$("gz","archive","GZip / TAR.GZ 压缩包","GZ","slate",{renderer:"archive"}),tgz:$("tgz","archive","TGZ 压缩包","TGZ","slate",{renderer:"archive"}),bz2:$("bz2","archive","BZip2 压缩包","BZ2","slate",{renderer:"archive"}),xz:$("xz","archive","XZ 压缩包","XZ","slate",{renderer:"archive"})},Yi={ext:"",kind:"unknown",label:"附件",short:"FILE",tone:"slate",renderer:null,legacyKind:null,supported:!1,image:!1,note:""},qi=Object.keys(ie).sort((t,e)=>e.length-t.length);var kr=new Set(Object.keys(ie).filter(t=>ie[t].image));function bt(t){return t&&ie[String(t).toLowerCase().replace(/^\./,"")]||null}var Ki="attachment-preview.settings.v1",Ji="attachment-preview-settings-v1",Vi="web-attachment-preview",Fr=1,Wc=["all","whitelist","blacklist"],Pr=["fixed","fullscreen"],Br=["continuous","single"],Zi=[{id:"pdf",label:"PDF 文档",desc:"支持连续多页 / 单页浏览、缩放与页码跳转",tone:"red",short:"PDF",exts:["pdf"]},{id:"word",label:"Word / WPS 文字",desc:"新版 DOCX 真实分页，旧版 DOC / WPS 还原字体、行距与表格",tone:"blue",short:"DOC",exts:["docx","docm","dotx","dotm","doc","dot","wps","wpt","rtf"]},{id:"excel",label:"Excel / WPS 表格",desc:"多工作表切换、合并单元格、列宽与公式缓存值",tone:"green",short:"XLS",exts:["xlsx","xlsm","xlsb","xltx","xltm","xls","xlt","et","ett","csv","tsv"]},{id:"ppt",label:"PPT / WPS 演示",desc:"幻灯片高保真渲染，缩略图导航、图表与 SmartArt",tone:"orange",short:"PPT",exts:["pptx","pptm","ppsx","ppsm","potx","potm","ppt","pps","pot","dps","dpt"]},{id:"text",label:"文本 / 配置",desc:"纯文本、Markdown、JSON、XML、YAML / TOML / INI 与字幕文件",tone:"slate",short:"TXT",exts:["txt","md","json","xml","yaml","yml","toml","ini","env","conf","properties","lrc","srt","vtt","log"]},{id:"frontend",label:"前端与标记",desc:"HTML / CSS / JavaScript / TypeScript / Vue / Svelte 等前端源码语法高亮",tone:"orange",short:"WEB",exts:["html","htm","css","scss","less","js","mjs","cjs","jsx","ts","tsx","vue","svelte"]},{id:"code",label:"编程与脚本",desc:"Python / Java / C++ / Go / Rust / Shell / SQL / Diff 等源码与脚本",tone:"blue",short:"CODE",exts:["py","java","cpp","hpp","cs","go","rs","php","rb","swift","kt","scala","sh","bash","zsh","bat","ps1","sql","lua","dart","diff","patch","graphql","proto","pl"]},{id:"image",label:"图片文件",desc:"仅在页面明确标记为图片附件时拦截预览",tone:"violet",short:"IMG",exts:["png","jpg","jpeg","gif","webp","bmp","svg","avif"]},{id:"design",label:"设计 / 图片素材",desc:"Photoshop PSD / PSB 合并图、PDF 兼容 Illustrator AI、EPS 矢量图在线渲染",tone:"red",short:"PS",exts:["psd","psb","ai","eps"]},{id:"cad",label:"CAD / 工程图纸",desc:"DXF 二维图纸渲染、DWG 内嵌预览缩略图、DWF / DWFx 图纸包目录",tone:"slate",short:"CAD",exts:["dxf","dwg","dwf"]},{id:"archive",label:"压缩包",desc:"ZIP / TAR / GZ / TGZ / BZ2 / XZ 目录或解压预览，RAR4/5 与 7Z 目录索引",tone:"green",short:"ZIP",exts:["zip","rar","7z","tar","gz","tgz","bz2","xz"]}],yt=Zi.flatMap(t=>t.exts);function eo(){let t={};for(let e of yt)t[e]=!0;return t}function Tn(){return{schemaVersion:Fr,enabled:!0,domainMode:"all",whitelist:[],blacklist:[],formats:eo(),defaultMode:"fixed",pdfMode:"continuous",maxFileSizeMB:0,closeOnBackdrop:!0}}function Pt(t){let e=String(t??"").trim().replace(/^["'`]+|["'`]+$/g,"");if(!e)return"";if(/^[a-z][a-z0-9+.-]*:\/\//i.test(e))try{e=new URL(e).hostname}catch{return""}else if(e.startsWith("//"))try{e=new URL(`https:${e}`).hostname}catch{return""}else e=e.split(/[/?#]/)[0];if(e=e.replace(/^[^@]*@/,""),/^\[/.test(e)||(e=e.replace(/:\d+$/,"")),/[^\x00-\x7f]/.test(e)&&!e.includes("*"))try{e=new URL(`http://${e}`).hostname}catch{return""}return e=e.toLowerCase().replace(/\.+$/,""),!e||e.length>253||!/^\[/.test(e)&&e.includes(":")||!/^[a-z0-9*.[\]:_-]+$/i.test(e)?"":e.replace(/\*/g,"").length===0?"*":(e=e.replace(/\*+/g,"*"),e)}var Gc=new Set(["com.cn","net.cn","org.cn","gov.cn","edu.cn","ac.cn","mil.cn","com.hk","net.hk","org.hk","gov.hk","edu.hk","com.tw","net.tw","org.tw","gov.tw","edu.tw","co.uk","org.uk","ac.uk","gov.uk","co.jp","ne.jp","or.jp","go.jp","ac.jp","com.au","net.au","org.au","com.sg","com.my","co.kr","or.kr","go.kr","com.br","co.in","co.nz","com.tr","com.mx","com.ru","co.za","com.ar","com.vn","co.th","com.ph","com.pk","com.eg","com.sa","co.id","com.ua","com.pl","co.il","com.es","com.fr","com.de","com.it"]);function Tr(t){let e=Pt(t);if(!e)return{current:"",wildcard:""};if(e==="*"||e.startsWith("[")||/^\d{1,3}(?:\.\d{1,3}){3}$/.test(e)||!e.includes("."))return{current:e,wildcard:""};let n=e.split(".");if(n.length<=2)return{current:e,wildcard:`*.${e}`};let r=n.slice(-2).join("."),i=Gc.has(r)?3:2,o=n.slice(-i).join(".");return{current:e,wildcard:`*.${o}`}}function vr(t){let e=Array.isArray(t)?t:String(t??"").split(/[\s,;，；\n\r]+/),n=[],r=new Set;for(let i of e)for(let o of String(i??"").split(/[\s,;，；]+/)){let a=Pt(o);if(!(!a||r.has(a))&&(r.add(a),n.push(a),n.length>=200))return n}return n}function jc(t,e){let n=String(t??"").trim().toLowerCase().replace(/\.+$/,""),r=Pt(e);if(!n||!r)return!1;if(r==="*")return!0;if(r.includes("*")){let i=r.split("*").map(a=>a.replace(/[.+?^${}()|[\]\\]/g,"\\$&")).join(".*"),o=i.startsWith(".*\\.")?`^(?:.+\\.)?${i.slice(4)}$`:`^${i}$`;try{return n=n.replace(/\.+$/,""),new RegExp(o).test(n)}catch{return!1}}return n===r||n.endsWith(`.${r}`)}function Mr(t,e=Ne()){let n=e||Tn();if(n.domainMode==="all")return!0;let i=(n.domainMode==="whitelist"?n.whitelist||[]:n.blacklist||[]).some(o=>jc(t,o));return n.domainMode==="whitelist"?i:!i}function Rr(t,e=Ne()){let n=String(t??"").toLowerCase().replace(/^\./,"");if(!n)return!0;let r=e?.formats||{};return n in r?r[n]!==!1:!0}function Mn(t){let e=Tn(),n=t&&typeof t=="object"?t:{},r=Wc.includes(n.domainMode)?n.domainMode:e.domainMode,i=n.domains!==void 0?vr(n.domains):null,o=n.whitelist!==void 0?vr(n.whitelist):i&&r==="whitelist"?i:[],a=n.blacklist!==void 0?vr(n.blacklist):i&&r==="blacklist"?i:[],s={schemaVersion:Fr,enabled:n.enabled!==!1,domainMode:r,whitelist:o,blacklist:a,formats:eo(),defaultMode:Pr.includes(n.defaultMode)?n.defaultMode:e.defaultMode,pdfMode:Br.includes(n.pdfMode)?n.pdfMode:e.pdfMode,maxFileSizeMB:0,closeOnBackdrop:n.closeOnBackdrop!==!1};if(n.formats&&typeof n.formats=="object"&&!Array.isArray(n.formats))for(let l of yt)l in n.formats&&(s.formats[l]=n.formats[l]!==!1);let c=Number(n.maxFileSizeMB);return Number.isFinite(c)&&c>0&&(s.maxFileSizeMB=Math.min(2048,Math.round(c*10)/10)),s}function Dr(t=Ne()){let e=t?.formats||{};return yt.filter(n=>e[n]!==!1).length}var an=null,Bn=null;function _r(){try{if(typeof globalThis<"u")return globalThis;if(typeof window<"u")return window}catch{}return null}function to(t){try{return!!(t&&typeof t.GM_getValue=="function"&&typeof t.GM_setValue=="function")}catch{return!1}}function Xi(t){if(t==null)return null;if(typeof t=="string")try{let e=JSON.parse(t);return e&&typeof e=="object"?e:null}catch{return null}return typeof t=="object"?t:null}function Yc(){let t=_r();if(!t)return an;if(to(t))try{return Xi(t.GM_getValue(Ki,null))||null}catch{}try{if(t.localStorage&&typeof t.localStorage.getItem=="function")return Xi(t.localStorage.getItem(Ji))}catch{}return an}function qc(t){let e=_r();if(to(e))try{return e.GM_setValue(Ki,t),an=t,!0}catch{}if(e)try{if(e.localStorage&&typeof e.localStorage.setItem=="function")return e.localStorage.setItem(Ji,JSON.stringify(t)),an=t,!0}catch{}return an=t,!0}function Ne(){return Bn||(Bn=Mn(Yc())),Bn}function no(t){let e=Mn(t);return qc(e),Bn=e,e}function ro(){let t=_r();try{if(t&&typeof t.GM_getValue=="function"&&typeof t.GM_setValue=="function")return"script-manager"}catch{}try{if(t&&t.localStorage&&typeof t.localStorage.setItem=="function")return"local-storage"}catch{}return"memory"}function Lr(t=Ne()){return JSON.stringify({app:Vi,schemaVersion:Fr,exportedAt:new Date().toISOString(),settings:Mn(t)},null,2)}function io(t){let e,n=t;typeof n!="string"&&(n=String(n??""));let r=n.trim();if(!r)throw new Error("配置内容为空。");try{e=JSON.parse(r)}catch{throw new Error("JSON 格式不正确，请检查括号、引号和逗号。")}if(!e||typeof e!="object"||Array.isArray(e))throw new Error("配置必须是一个 JSON 对象。");let i=a=>!!(a&&typeof a=="object"&&!Array.isArray(a)&&(Array.isArray(a.domains)||Array.isArray(a.whitelist)||Array.isArray(a.blacklist)||a.formats&&typeof a.formats=="object"||"domainMode"in a||"enabled"in a||"defaultMode"in a||"pdfMode"in a||"maxFileSizeMB"in a||"closeOnBackdrop"in a)),o=e;if(e.settings&&typeof e.settings=="object"&&!Array.isArray(e.settings)){if(e.app&&e.app!==Vi)throw new Error("这不是「网页附件弹窗预览」导出的配置文件。");if(!i(e.settings))throw new Error("未找到可识别的设置字段，请导入本脚本导出的 JSON 配置。");o=e.settings}else if(i(e))o=e;else throw new Error("未找到可识别的设置字段，请导入本脚本导出的 JSON 配置。");return Mn(o)}function Xc(){try{return typeof location<"u"?location.hostname:""}catch{return""}}function oo(t,e=Ne(),n=Xc()){let r=e||Ne();return!(!r.enabled||!Mr(n,r)||t?.extHint&&!Rr(t.extHint,r))}function ao(){return Zi.map(t=>({...t,formats:t.exts.map(e=>({ext:e,label:ie[e]?.label||e.toUpperCase(),short:ie[e]?.short||e.toUpperCase(),tone:ie[e]?.tone||t.tone}))}))}var Kc=qi.join("|"),Rn=new RegExp(`([^\\\\/:*?"<>|\\r\\n\\t]+?\\.(?:${Kc}))(?![A-Za-z0-9_])(?!\\.[A-Za-z0-9])`,"gi"),so="[0-9０-９一二三四五六七八九十百]+",co="(?:附件名称|附件|文件名称|文件名|文档名称|文档|资料名称|资料|标题|名称)",lo="(?:点击|立即|免费|在线|直接)?(?:下载|查看|预览|打开|阅读|获取|保存|播放)",Jc=new RegExp(`^(?:${co}(?:\\s*${so})?\\s*[：:\\-—·]\\s*|${co}(?:\\s*${so})?\\s+|${lo}(?:附件|文件|文档)?\\s*[：:\\-—·]\\s*|${lo}(?:附件|文件|文档)?\\s+|(?:download|view|open|preview|get|read)(?:\\s+(?:file|attachment|document))?(?:\\s*[:\\-–—]\\s*|\\s+))`,"i"),Vc=/^[\[【(（]\s*(?:附件|文件|文档|资料)\s*(?:[0-9０-９一二三四五六七八九十]+)?\s*[\]】)）]\s*/,Zc=/(?:^|[\s(（\[【])[~≈]?\d+(?:\.\d+)?\s*(?:B|KB|MB|GB|TB)(?=$|[\s)）\]】])/gi,el=/^[\s(（\[【]*(?:[~≈]?\d+(?:\.\d+)?\s*(?:B|KB|MB|GB|TB)|[~≈]?\d+(?:\.\d+)?\s*[KMG])[\s)）\]】]*$/i,tl=/(?:\s*[|｜·•/]\s*|\s+)(?:点击|立即|免费|在线|直接)?(?:下载|查看|预览|打开|阅读)(?:附件|文件|文档)?\s*$/,nl=/(?:\s*[|｜·•/]\s*|\s+)(?:download|view|open|preview)(?:\s+(?:file|attachment))?\s*$/i,rl=new Set(["new","hot","vip","pdf","doc","docx","docm","xls","xlsx","xlsm","xlsb","ppt","pptx","pptm","csv","tsv","txt","md","zip","rar","7z","ofd","rtf","wps","et","dps","推荐","置顶","精华","原创","独家","最新","热门","免费","付费","官方","正版","内部","公开","完结","已更新","更新","新","附件","文件","文档","pdf文档","word文档","excel文档","ppt文档"]),il=new Set(["下载","点击下载","立即下载","免费下载","在线下载","直接下载","下载附件","下载文件","附件下载","文件下载","下载文档","保存","保存文件","获取","获取文件","查看","点击查看","在线查看","查看附件","查看文件","查看文档","查看详情","查看全部","查看原图","查看大图","预览","点击预览","在线预览","预览附件","预览文件","预览文档","打开","打开文件","打开附件","打开文档","打开链接","阅读","在线阅读","播放","详情","更多","更多详情","clickhere","more","details","viewmore","readmore","download","downloadfile","downloadattachment","downloaddocument","view","viewfile","viewattachment","viewdocument","open","openfile","openattachment","preview","previewfile","previewattachment","getfile","getattachment","link","here","附件","文件","文档","资料","附件名称","文件名称","文件名","名称","标题","下载文件","下载附件"]),ol=/^(?:大小|文件大小|格式|文件格式|类型|文件类型|上传时间|发布时间|更新时间|创建时间|日期|下载次数|浏览量|作者|来源|上传者|上传人)\s*[：:]/,al=/^[\s\d.,，。:：;；/\\|｜\-—_~～+*#@!?！？()（）\[\]【】<>《》]+$/,sl=/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;function cl(t){return String(t).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function ll(t){try{return decodeURIComponent(String(t))}catch{return String(t)}}function fo(t){let e=/\.([A-Za-z0-9]{2,10})\s*$/.exec(String(t||"").trim());if(!e)return"";let n=e[1].toLowerCase();return ie[n]?n:""}function fl(t){let e=String(t||""),n=/^(.*?)(?:\.([A-Za-z0-9]{2,10}))\s*$/.exec(e);if(!n)return null;let r=n[2].toLowerCase();return ie[r]?{base:n[1],ext:r}:null}var Dn=/[\uE000-\uF8FF\u200b-\u200d\ufeff]/g;function sn(t){let e=String(t||"").replace(Dn,"").replace(/\u00a0/g," ").replace(/\s+/g," ").trim();for(let n=0;n<4;n+=1){let r=e.replace(Vc,"").replace(Jc,"").trim();if(r=r.replace(/^[\s"'“”‘’《》【】\[\]()（）<>·•|｜,，;；]+/,"").trim(),r===e)break;e=r}return e}function cn(t){if(!t)return!0;let e=String(t).replace(/\u00a0/g," ").replace(/[·•|｜,，。.、:：;；~～\-—_()（）\[\]【】<>《》"“”'‘’]/g,"").replace(/\s+/g,"").toLowerCase();return!!(!e||il.has(e)||/^(?:附件|文件|文档|资料)[0-9一二三四五六七八九十]*$/.test(e)||ie[e]||/^(?:点击|立即|免费|在线|直接)?(?:下载|查看|预览|打开|阅读|获取|播放)(?:附件|文件|文档)?$/.test(e))}function pl(t){return el.test(String(t||"").trim())}function ul(t){let e=String(t).replace(Dn,"");return e=e.replace(/^(?:.*?\.(?:zip|rar|7z|tar|gz|bz2|exe|msi|apk|dmg|iso|html?|url|lnk|mp4|mp3|avi|mov|wmv|flv)\s+)+/i,""),e=sn(e),e=e.replace(/^(?:详见|请见|参见|见|请查收|请下载|请查看)(?:附件|文件|文档|资料)?(?=[A-Za-z0-9])/,""),e=e.replace(/^[\s"'“”‘’《》【】\[\]()（）<>·•|｜,，;；]+/,"").replace(/[\s"'“”‘’]+$/,""),fo(e)?e:""}function wt(t){if(!t)return[];let e=String(t).replace(/\u00a0/g," "),n=[];Rn.lastIndex=0;let r;for(;r=Rn.exec(e);){let i=ul(r[1]);i&&n.push({raw:r[1],name:i,ext:fo(i),index:r.index}),r.index===Rn.lastIndex&&(Rn.lastIndex+=1)}return n}function Ut(t){let e=wt(t);return e.length?e[0]:null}function _n(t,e=160){let n=String(t||"").replace(Dn,"").replace(/\u00a0/g," ").replace(/\s+/g," ").trim();if(!n||n.length>e)return"";n=sn(n),n=n.replace(Zc," ").replace(/\s+/g," ").trim();for(let r=0;r<2;r+=1){let i=n.replace(tl,"").replace(nl,"").trim();if(i===n)break;n=i}return n=n.replace(/^[\s"'“”‘’《》【】\[\]()（）<>·•|｜,，;；]+/,"").replace(/[\s"'“”‘’]+$/,"").trim(),!n||cn(n)||pl(n)||rl.has(n.toLowerCase())||ol.test(n)||al.test(n)?"":n}function po(t){let e="";try{e=t.innerText||""}catch{e=""}(!e||!e.trim())&&(e=t.textContent||"");let n=String(e).replace(Dn,"").replace(/\u00a0/g," ").split(/\r?\n/).map(a=>a.replace(/\s+/g," ").trim()).filter(Boolean);for(let a of n){let s=wt(a);if(s.length)return{text:s[0].name,hadFile:!0,raw:e,file:s[0],generic:!1}}let r=[];for(let a of n){let s=_n(a,160);s&&r.push(s)}if(!r.length)return{text:"",hadFile:!1,raw:e,file:null,generic:!0};let i=r[0],o=-1/0;return r.forEach((a,s)=>{let c=a.length+(/\d/.test(a)?2:0)+(a.length>=6?2:0)-s*.1;c>o&&(o=c,i=a)}),{text:i,hadFile:!1,raw:e,file:null,generic:cn(i)}}function $t(t,e=80){if(!t)return"";let n=String(t).replace(/\u00a0/g," ").split(/\r?\n/).map(i=>i.replace(/\s+/g," ").trim()).filter(Boolean);if(!n.length||n.length>4)return"";let r=[];for(let i of n){let o=_n(i,e);o&&r.push(o)}return r.length?r[0]:""}function Qr(t){return String(t??"").replace(/[\u0000-\u001f\u007f]/g," ").replace(/[\\/:*?"<>|]/g,"_").replace(/\s+/g," ").replace(/^[\s.]+|[\s.]+$/g,"")}function dl(t){let e=String(t||""),n=e.lastIndexOf(".");return n>0&&e.length-n<=11&&/^\.[A-Za-z0-9]+$/.test(e.slice(n))?{base:e.slice(0,n),ext:e.slice(n)}:{base:e,ext:""}}function hl(t,e="附件"){let n=Qr(t);n||(n=Qr(e)||"附件");let{base:r,ext:i}=dl(n);r=r.replace(/[\s.]+$/g,""),r||(r=Qr(e)||"附件"),sl.test(r)&&(r=`_${r}`);let a=Math.max(16,150-i.length);return r.length>a&&(r=r.slice(0,a).replace(/[\s.]+$/g,"")),`${r||"附件"}${i}`}function Ln(t,e){let n=String(e||"").toLowerCase().replace(/^\./,""),r=String(t??"").replace(/\u00a0/g," ").replace(/\s+/g," ").trim(),i;if(n){let o=fl(r);if(o)i=o.base;else{let a=new RegExp(`\\.${cl(n)}$`,"i");i=a.test(r)?r.replace(a,""):r}}else i=r;return i=i.replace(/^[\s.]+|[\s.]+$/g,""),i||(i="附件"),hl(n?`${i}.${n}`:i)}function uo(t){let e={name:null,ext:"",from:null},n;try{let f=typeof document<"u"?document.baseURI:void 0;n=new URL(String(t),f)}catch{return e}let r=ll(n.pathname||""),i=r.split("/").filter(Boolean),o=i[i.length-1]||"",a=wt(o);if(a.length)return{name:a[0].name,ext:a[0].ext,from:"path"};if(a=wt(r),a.length){let f=a[a.length-1];return{name:f.name,ext:f.ext,from:"path"}}let s=["filename","file_name","filename","attname","attachname","attachmentname","name","file","filepath","file_path","path","download","title","fn"],c=f=>{let u=s.indexOf(String(f).toLowerCase());return u===-1?s.length:u},l=[...n.searchParams.entries()].sort((f,u)=>c(f[0])-c(u[0]));for(let[,f]of l){if(!f||f.length>1200)continue;let u=f;for(let h=0;h<2&&/%[0-9a-f]{2}/i.test(u);h+=1)try{let m=decodeURIComponent(u);if(m===u)break;u=m}catch{break}let p=wt(u);if(!p.length&&u!==f&&(p=wt(f)),p.length){let h=p[p.length-1];return{name:h.name,ext:h.ext,from:"query"}}}return e}var Nr=new Set(["txt","md","json","xml","log","yaml","yml","toml","ini","conf","cfg","env","properties","lrc","srt","vtt","js","mjs","cjs","jsx","ts","tsx","vue","svelte","html","htm","css","scss","less","py","java","cpp","hpp","cs","go","rs","php","rb","swift","kt","kts","scala","sh","bash","zsh","bat","cmd","ps1","sql","lua","r","dart","diff","patch","graphql","proto","pl","ai"]),gl=new Set(["ai","sh","pl","rs","zip","md"]),ml=/^(?:node|next|nuxt|vue|react|angular|three|d3|express|nest|alpine|ember|backbone|moment|chart|p5|pixi|socket|electron|vite|webpack|rollup|esbuild|babel|tailwind|jquery)\.js$/i,xl=["data-url","data-href","data-src","data-file-url","data-download-url","data-file","data-attachment-url","data-link"],mo=["data-filename","data-file-name","data-attachment-name","data-name","data-title","title","aria-label","download","data-original-title"],Al=mo.map(t=>`[${t}]`).join(","),bl={name:null,ext:"",from:null},yl=new Set(["操作","序号","文件名","文件名称","附件名称","附件","文件","名称","标题","大小","文件大小","上传时间","发布时间","更新时间","类型","格式","上传人","上传者","下载次数"]),wl=new Set(["UL","OL","DL","TBODY","THEAD","TFOOT","TABLE","NAV","MAIN"]);function Cl(t){let n=(t.getAttribute("href")||"").trim(),r=!!n&&!n.startsWith("#")&&!/^(?:javascript|mailto|tel|sms|weixin|about|vbscript):/i.test(n);if(!r)for(let i of xl){let o=(t.getAttribute(i)||"").trim();if(o&&o!=="#"&&!/^(?:javascript|mailto|tel|sms|weixin|about|vbscript):/i.test(o)){n=o,r=!0;break}}if(!r)return null;try{let i=new URL(n,document.baseURI);return/^(?:https?|blob|data):$/.test(i.protocol)?{href:i.href,protocol:i.protocol}:null}catch{return null}}function ho(...t){for(let e of t)if(e&&e.ext)return e;return null}function El(t,e){if(t===e)return 0;let n=new Map,r=t,i=0;for(;r;)n.set(r,i),i+=1,r=r.parentNode;let o=e,a=0;for(;o;){if(n.has(o))return n.get(o)+a;a+=1,o=o.parentNode}return 999}function Sl(t,e){return t!==e&&!!(t.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)}function Il(t){if(!t||!(t instanceof Element))return!1;if(t.hidden||t.closest('[hidden], [aria-hidden="true"]'))return!0;try{let e=getComputedStyle(t);return e.display==="none"||e.visibility==="hidden"}catch{return!1}}function xo(t,e){if(wl.has(t.tagName))return!0;let n=t.children;if(!n||!n.length)return!1;if(n.length>=8)return!0;let r=null;for(let s of n)if(s.contains(e)){r=s;break}if(!r)return!1;let i=0;for(let s of t.querySelectorAll('a[href], button, [role="button"]'))if(!(s===e||e.contains(s))&&!r.contains(s)&&(i+=1,i>=2))return!0;if(n.length<3)return!1;let o=[...n].filter(s=>s.tagName===r.tagName);return o.length<3?!1:o.filter(s=>s.querySelector('a[href], button, [role="button"]')).length>=2}function kl(t){try{let e=new URL(t);return/(?:^|[/_.-])(?:download|downfile|filedown|downloadfile|getfile|attach|attachment|fujian)(?:[/_.?=&-]|$)/i.test(e.pathname)?!0:/(?:download|attach|fujian|file_?id|attach_?id|file_?name)/i.test(e.search)}catch{return!1}}function vl(t){return/(?:客户端|安装包|安装程序|浏览器|播放器|插件|软件下载|应用下载|app\s*下载|立即体验|注册|登录)/i.test(String(t||""))}function Fl(t){try{let n=new URL(t).pathname.replace(/\/+$/,"");return n?/\.(?:html?|shtml|xhtml|php|aspx?|jsp|do|action)$/i.test(n):!0}catch{return!1}}function Or(t,e){let n=String(e||"").trim().toLowerCase();if(!n)return!1;let r=String(t||"").replace(/\u00a0/g," ").replace(/\s+/g," ").trim();if(!r)return!1;if(r.toLowerCase()===n)return!0;r=sn(r);for(let i=0;i<2;i+=1){let o=r.replace(/\s*(?:点击|立即|免费|在线|直接)?(?:下载|查看|预览|打开|阅读|获取)(?:附件|文件|文档)?\s*$/,"").replace(/\s*(?:download|view|open|preview)(?:\s+(?:file|attachment))?\s*$/i,"").replace(/[\s"'“”‘’《》【】\[\]()（）<>·•|｜,，;；:：]+$/g,"").trim();if(o===r)break;r=o}return r.toLowerCase()===n}function Pl(t,e){let n=[],r=t.querySelectorAll(Al),i=0;for(let c of r){if(i+=1,i>120)break;if(!(e.contains(c)||c.contains(e))&&!c.closest("[data-ap-ignore]"))for(let l of mo){let f=c.getAttribute(l);if(!f)continue;let u=Ut(f);if(u){n.push({name:u.name,ext:u.ext,node:c,fromAttr:!0});break}}}let o=document.createTreeWalker(t,NodeFilter.SHOW_TEXT,{acceptNode(c){let l=c.parentElement;if(!l||e.contains(l)||l.closest('script, style, noscript, template, textarea, select, option, svg, canvas, [hidden], [aria-hidden="true"], [data-ap-ignore]'))return NodeFilter.FILTER_REJECT;let f=c.nodeValue;return!f||f.length>700||f.trim().length<4?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}}),a,s=0;for(;(a=o.nextNode())&&(s+=1,!(s>80||n.length>60));){let c=wt(a.nodeValue);for(let l of c)n.push({name:l.name,ext:l.ext,node:a.parentElement,fromAttr:!1})}return n}function Bl(t,e){let n=null,r=1/0,i=new Map;for(let o of t){let a=El(o.node,e),s=Sl(o.node,e),c=a*10+(s?0:2.5)+(o.fromAttr?.3:0)+o.name.length/1e3,l=i.get(o.name);l!==void 0&&l<=c||(i.set(o.name,c),c<r&&(r=c,n=o))}return n?{name:n.name,ext:n.ext,distance:r}:null}function Tl(t){let e=t.parentElement,n=0;for(;e&&n<5&&e!==document.body&&e!==document.documentElement&&!(n>0&&xo(e,t));){let r=Pl(e,t);if(r.length){let i=Bl(r,t);if(i)return i}e=e.parentElement,n+=1}return null}function go(t,e){if(!t)return"";let n="";if(t.nodeType===Node.TEXT_NODE){let o=t.parentElement;if(!o||e.contains(o)||o.closest('a, button, script, style, noscript, template, textarea, select, svg, canvas, [hidden], [aria-hidden="true"], [data-ap-ignore]'))return"";n=t.nodeValue||""}else if(t.nodeType===Node.ELEMENT_NODE){if(t===e||t.contains(e)||e.contains(t)||/^(?:A|BUTTON|INPUT|SELECT|TEXTAREA|SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG|IMG|VIDEO|AUDIO|CANVAS|IFRAME|OBJECT)$/.test(t.tagName)||t.querySelector('a[href], button, [role="button"]')||Il(t))return"";n=t.innerText||t.textContent||""}else return"";let r=String(n).replace(/[\uE000-\uF8FF\u200b-\u200d\ufeff]/g,"").replace(/\s+/g," ").trim();if(!r||/[：:]/.test(sn(r))||/^\d{4}[-/.年]\d{1,2}[-/.月]\d{1,2}日?(?:\s+\d{1,2}:\d{2}(?::\d{2})?)?$/.test(r)||/(?:上传|发布|更新|修改|下载|浏览)\s*(?:时间|日期|次数|人|量)/.test(r))return"";let i=$t(r,70);return!i||i.length<2||yl.has(i)||cn(i)?"":i}function Ml(t){let e=t;for(let n=0;n<4&&e&&e!==document.body&&e!==document.documentElement;n+=1){let r=e.parentElement;if(!r||n>0&&xo(r,t))break;for(let i=e.previousSibling;i;i=i.previousSibling){let o=go(i,t);if(o)return o}for(let i=e.nextSibling;i;i=i.nextSibling){let o=go(i,t);if(o)return o}e=r}return""}function Rl(t){if(!t||t.nodeType!==Node.ELEMENT_NODE||Ao(t)||t.isContentEditable)return null;let e=Cl(t);if(!e)return null;let n=e.protocol==="http:"||e.protocol==="https:"?uo(e.href):bl,r=po(t),i=t.hasAttribute("download"),o=kl(e.href),a=Fl(e.href);if(a&&!o&&!i)return null;if(r.hadFile&&r.file&&Nr.has(r.file.ext)&&(!Or(r.raw,r.file.name)||ml.test(r.file.name))){let I=_n(r.raw,160);r.hadFile=!1,r.file=null,r.text=I,r.generic=!I||cn(I)}let s=t.getAttribute("download")||"",c=t.getAttribute("title")||"",l=t.getAttribute("aria-label")||"",f="";for(let I of["data-filename","data-file-name","data-attachment-name","data-name"]){let S=t.getAttribute(I);if(S){f=S;break}}let u=s?Ut(s):null,p=f?Ut(f):null,h=Ut(c),m=Ut(l);h&&Nr.has(h.ext)&&!Or(c,h.name)&&(h=null),m&&Nr.has(m.ext)&&!Or(l,m.name)&&(m=null);let d=r.hadFile?null:Tl(t),A=o||i&&!a,y="",C="",w="";if(r.hadFile)y=r.file.name,C=r.file.ext,w="link-text";else if(r.generic||!r.text)if(d&&A)y=d.name,C=d.ext,w="context";else{let S=ho(p,h,m,u,n),P=Ml(t),v=!p&&f?$t(f,100):"",D=!h&&c?$t(c,80):"",T=!m&&l?$t(l,80):"",R=!u&&s?$t(s,100):"";if(S){C=S.ext;let b=[["context",P],["data-attr",p?p.name:v],["title",h?h.name:D],["aria-label",m?m.name:T],["download-attr",u?u.name:R],["url",n.name]].find(([,E])=>!!E);if(!b)return null;w=b[0],y=b[1]}else{if(!A)return null;let b=[["context",P],["data-attr",p?p.name:v],["title",h?h.name:D],["aria-label",m?m.name:T],["download-attr",u?u.name:R]].find(([,E])=>!!E);if(!b)return null;w=b[0],y=b[1],C=""}}else{let S=ho(p,h,m,u,n);if(S)y=r.text,C=S.ext,w="link-text";else if(d&&A)y=d.name,C=d.ext,w="context";else if((o||i&&!a)&&!vl(r.text))y=r.text,C="",w="link-text";else return null}let k=C?bt(C):Yi;if(!k||(C==="html"||C==="htm")&&!o&&!i&&!p||gl.has(C)&&!o&&!i&&!p&&n.ext!==C||kr.has(C)&&!(r.hadFile&&r.file&&kr.has(r.file.ext)||!!p||!!h||!!m||!!u||i))return null;let F=Ln(y,C);return{anchor:t,url:e.href,extHint:C,formatHint:k,pageName:F,source:w,hadDownloadAttr:i}}function Ao(t){if(!t||typeof t.closest!="function")return!1;if(t.closest("[data-ap-ignore], [data-web-attachment-preview]"))return!0;try{let e=typeof t.getRootNode=="function"?t.getRootNode():null;for(let n=0;n<6&&e&&e!==document;n+=1){let r=e.host;if(!r)break;if(r.hasAttribute?.("data-web-attachment-preview")||r.closest?.("[data-ap-ignore]"))return!0;e=typeof r.getRootNode=="function"?r.getRootNode():null}}catch{}return!1}function bo(t){let e=n=>{if(n.defaultPrevented||n.button!==0||n.metaKey||n.ctrlKey||n.shiftKey||n.altKey)return;let r=typeof n.composedPath=="function"?n.composedPath():[],i=null;for(let a of r)if(a instanceof Element&&typeof a.matches=="function"&&a.matches("a[href], area[href]")){i=a;break}if(!i){let a=r[0]instanceof Element?r[0]:n.target instanceof Element?n.target:null;i=a?a.closest("a[href], area[href]"):null}if(!i||Ao(i))return;let o=Rl(i);o&&oo(o)&&(n.preventDefault(),n.stopPropagation(),n.stopImmediatePropagation(),t(o,i))};return window.addEventListener("click",e,!0),()=>window.removeEventListener("click",e,!0)}var zr=`:host {
  all: initial;
}

.ap-root {
  --ap-ink: #0f172a;
  --ap-ink-2: #334155;
  --ap-muted: #64748b;
  --ap-faint: #94a3b8;
  --ap-line: #e2e8f0;
  --ap-line-strong: #cbd5e1;
  --ap-surface: #ffffff;
  --ap-soft: #f8fafc;
  --ap-canvas: #edf1f7;
  --ap-accent: #2563eb;
  --ap-accent-hover: #1d4ed8;
  --ap-accent-soft: #eff6ff;
  --ap-danger: #dc2626;
  --ap-font: "Inter", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif;
  --ap-mono: ui-monospace, "SFMono-Regular", "Cascadia Mono", Consolas, "Liberation Mono", Menlo, monospace;

  position: fixed;
  inset: 0;
  z-index: 2147483647;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--ap-font);
  font-size: 14px;
  font-weight: 400;
  line-height: 1.5;
  color: var(--ap-ink);
  letter-spacing: normal;
  text-align: left;
  direction: ltr;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  pointer-events: auto;
}

.ap-root *,
.ap-root *::before,
.ap-root *::after {
  box-sizing: border-box;
}

.ap-root [hidden] {
  display: none !important;
}

.ap-root button,
.ap-root input {
  font-family: inherit;
}

.ap-root .ap-icon-slot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
}

.ap-root button {
  -webkit-tap-highlight-color: transparent;
}

.ap-root button:focus-visible,
.ap-root a:focus-visible,
.ap-root input:focus-visible {
  outline: 2px solid var(--ap-accent);
  outline-offset: 2px;
}

/* ---------- Overlay & dialog shell ---------- */

.ap-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(9, 15, 28, 0.58);
  -webkit-backdrop-filter: blur(6px) saturate(115%);
  backdrop-filter: blur(6px) saturate(115%);
  opacity: 0;
  transition: opacity 0.22s ease;
}

.ap-root.ap-visible .ap-backdrop {
  opacity: 1;
}

.ap-dialog {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(1040px, calc(100vw - 48px));
  height: min(720px, calc(100vh - 48px));
  max-width: 100vw;
  max-height: 100vh;
  background: var(--ap-surface);
  border-radius: 18px;
  box-shadow:
    0 32px 90px -16px rgba(8, 15, 32, 0.52),
    0 14px 32px -14px rgba(8, 15, 32, 0.32),
    0 0 0 1px rgba(255, 255, 255, 0.45) inset;
  overflow: hidden;
  opacity: 0;
  transform: translateY(12px) scale(0.985);
  transition:
    opacity 0.2s ease,
    transform 0.26s cubic-bezier(0.22, 0.85, 0.3, 1),
    width 0.3s cubic-bezier(0.22, 0.85, 0.3, 1),
    height 0.3s cubic-bezier(0.22, 0.85, 0.3, 1),
    border-radius 0.3s ease;
}

.ap-root.ap-visible .ap-dialog {
  opacity: 1;
  transform: none;
}

.ap-dialog:focus {
  outline: none;
}

.ap-root[data-mode="fullscreen"] .ap-dialog {
  width: 100vw;
  height: 100vh;
  max-width: none;
  max-height: none;
  border-radius: 0;
}

.ap-root[data-mode="fullscreen"] .ap-backdrop {
  opacity: 0;
}

/* ---------- Header ---------- */

.ap-header {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 68px;
  padding: 12px 14px 12px 20px;
  background: var(--ap-surface);
  border-bottom: 1px solid var(--ap-line);
  position: relative;
  z-index: 6;
}

.ap-file-icon {
  flex: 0 0 auto;
  width: 42px;
  height: 42px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.02em;
  line-height: 1;
  background: linear-gradient(145deg, #64748b, #334155);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.28),
    0 6px 14px -6px rgba(15, 23, 42, 0.45);
  user-select: none;
}

.ap-tone-red { background: linear-gradient(145deg, #f45b5b, #c81e1e); }
.ap-tone-blue { background: linear-gradient(145deg, #4b8df8, #1d4ed8); }
.ap-tone-green { background: linear-gradient(145deg, #2fc46a, #15803d); }
.ap-tone-orange { background: linear-gradient(145deg, #fb923c, #dc4c0b); }
.ap-tone-slate { background: linear-gradient(145deg, #7c8ba1, #3b4a60); }
.ap-tone-violet { background: linear-gradient(145deg, #a78bfa, #6d28d9); }

.ap-title-wrap {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.ap-title {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
  line-height: 1.35;
  color: var(--ap-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ap-meta {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  font-size: 12px;
  line-height: 1.4;
  color: var(--ap-muted);
  white-space: nowrap;
  overflow: hidden;
}

.ap-meta-type {
  font-weight: 600;
  color: var(--ap-ink-2);
}

.ap-meta-dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: #b6c2d2;
  flex: 0 0 auto;
}

.ap-meta-size {
  overflow: hidden;
  text-overflow: ellipsis;
  font-variant-numeric: tabular-nums;
}

.ap-header-actions {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.ap-mode-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border: 1px solid var(--ap-line);
  border-radius: 9px;
  background: #fff;
  color: var(--ap-ink-2);
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.1s ease;
}

.ap-mode-btn:hover {
  background: var(--ap-soft);
  border-color: var(--ap-line-strong);
  color: var(--ap-ink);
}

.ap-mode-btn:active {
  transform: scale(0.97);
}

.ap-close-btn {
  width: 34px;
  height: 34px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--ap-line);
  border-radius: 9px;
  background: #fff;
  color: var(--ap-muted);
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.1s ease;
}

.ap-close-btn:hover {
  background: #fef2f2;
  border-color: #fecaca;
  color: var(--ap-danger);
}

.ap-close-btn:active {
  transform: scale(0.95);
}

.ap-root .ap-settings-btn:hover {
  background: var(--ap-accent-soft);
  border-color: #bfdbfe;
  color: var(--ap-accent);
}

/* ---------- Body / states ---------- */

.ap-body {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  background: var(--ap-canvas);
  overflow: hidden;
}

.ap-content,
.ap-state {
  position: absolute;
  inset: 0;
}

.ap-content {
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.ap-content > * {
  flex: 1 1 auto;
  min-height: 0;
}

.ap-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px;
  overflow: auto;
  background:
    radial-gradient(circle at 50% 18%, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0) 62%),
    var(--ap-canvas);
}

.ap-loading-box {
  width: min(360px, 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.ap-spinner {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 3px solid #dbe4f0;
  border-top-color: var(--ap-accent);
  animation: ap-spin 0.8s linear infinite;
  margin-bottom: 18px;
}

.ap-loading-title {
  font-size: 15.5px;
  font-weight: 650;
  color: var(--ap-ink);
  margin-bottom: 6px;
}

.ap-loading-detail {
  min-height: 19px;
  font-size: 13px;
  color: var(--ap-muted);
  font-variant-numeric: tabular-nums;
  margin-bottom: 14px;
}

.ap-progress {
  position: relative;
  width: 230px;
  max-width: 100%;
  height: 5px;
  border-radius: 999px;
  background: #dde5f0;
  overflow: hidden;
  margin-bottom: 18px;
}

.ap-progress-bar {
  height: 100%;
  width: 0;
  border-radius: inherit;
  background: linear-gradient(90deg, #3b82f6, #2563eb);
  transition: width 0.18s ease;
}

.ap-progress.ap-indeterminate .ap-progress-bar {
  width: 42%;
  animation: ap-indeterminate 1.25s ease-in-out infinite;
}

.ap-text-btn {
  border: none;
  background: transparent;
  color: var(--ap-muted);
  font-size: 13px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.ap-text-btn:hover {
  background: rgba(15, 23, 42, 0.06);
  color: var(--ap-ink);
}

.ap-error-box {
  width: min(520px, 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding-bottom: 8px;
}

.ap-error-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #dc2626;
  background: #fef2f2;
  border: 1px solid #fecaca;
  margin-bottom: 16px;
}

.ap-error-title {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 650;
  color: var(--ap-ink);
}

.ap-error-message {
  margin: 0;
  max-width: 440px;
  font-size: 13.5px;
  line-height: 1.75;
  color: #475569;
}

.ap-error-detail {
  margin: 12px 0 0;
  max-width: 100%;
  max-height: 108px;
  overflow: auto;
  padding: 8px 12px;
  border-radius: 8px;
  background: rgba(15, 23, 42, 0.05);
  color: #64748b;
  font-family: var(--ap-mono);
  font-size: 11.5px;
  line-height: 1.6;
  text-align: left;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.ap-error-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 20px;
}

.ap-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 38px;
  padding: 0 17px;
  border-radius: 9px;
  border: 1px solid transparent;
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.1s ease, box-shadow 0.15s ease;
}

.ap-btn:active {
  transform: scale(0.98);
}

.ap-btn-primary {
  background: linear-gradient(180deg, #2f6bf6, #1f56e0);
  color: #fff;
  box-shadow: 0 8px 18px -9px rgba(37, 99, 235, 0.7);
}

.ap-btn-primary:hover {
  filter: brightness(1.06);
}

.ap-btn-secondary {
  background: #fff;
  border-color: var(--ap-line-strong);
  color: var(--ap-ink-2);
}

.ap-btn-secondary:hover {
  background: var(--ap-soft);
  border-color: #b6c2d2;
  color: var(--ap-ink);
}

.ap-btn-link {
  background: transparent;
  color: var(--ap-accent);
  padding: 0 10px;
}

.ap-btn-link:hover {
  background: var(--ap-accent-soft);
}

/* ---------- Footer ---------- */

.ap-footer {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 64px;
  padding: 11px 18px 11px 22px;
  background: var(--ap-surface);
  border-top: 1px solid var(--ap-line);
  position: relative;
  z-index: 6;
}

.ap-save-info {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.ap-save-label {
  font-size: 10.5px;
  font-weight: 650;
  letter-spacing: 0.06em;
  color: var(--ap-faint);
  line-height: 1.5;
}

.ap-save-name {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
  line-height: 1.5;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ap-download-btn {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  padding: 0 20px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(180deg, #2f6bf6, #1f56e0);
  color: #fff;
  font-size: 14px;
  font-weight: 650;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  box-shadow:
    0 9px 20px -9px rgba(37, 99, 235, 0.72),
    inset 0 1px 0 rgba(255, 255, 255, 0.22);
  transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease, background 0.15s ease;
}

.ap-download-btn:hover:not(:disabled) {
  filter: brightness(1.06);
  transform: translateY(-1px);
  box-shadow:
    0 12px 24px -10px rgba(37, 99, 235, 0.78),
    inset 0 1px 0 rgba(255, 255, 255, 0.22);
}

.ap-download-btn:active:not(:disabled) {
  transform: translateY(0);
  filter: brightness(0.97);
}

.ap-download-btn:disabled {
  background: #e5eaf1;
  color: #94a3b8;
  box-shadow: none;
  cursor: not-allowed;
}

/* ---------- Toast ---------- */

.ap-toast {
  position: absolute;
  right: 20px;
  bottom: 76px;
  z-index: 30;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: min(420px, calc(100% - 40px));
  padding: 10px 14px;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.93);
  color: #fff;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
  box-shadow: 0 14px 34px -10px rgba(8, 15, 32, 0.55);
  opacity: 0;
  transform: translateY(8px);
  transition: opacity 0.2s ease, transform 0.2s ease;
  pointer-events: none;
}

.ap-toast.ap-show {
  opacity: 1;
  transform: none;
}

.ap-toast-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: rgba(74, 222, 128, 0.18);
  color: #4ade80;
}

.ap-toast-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ---------- Shared viewer chrome ---------- */

.ap-viewer {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  width: 100%;
  height: 100%;
  background: var(--ap-canvas);
  color: var(--ap-ink);
}

.ap-toolbar {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 46px;
  padding: 7px 14px;
  background: #fff;
  border-bottom: 1px solid var(--ap-line);
  position: relative;
  z-index: 4;
}

.ap-tb-group {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.ap-icon-btn {
  width: 30px;
  height: 30px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--ap-ink-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.14s ease, color 0.14s ease;
}

.ap-icon-btn:hover:not(:disabled) {
  background: #eef2f7;
  color: var(--ap-ink);
}

.ap-icon-btn:disabled {
  opacity: 0.32;
  cursor: default;
}

.ap-page-indicator {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 4px;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--ap-muted);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.ap-page-input {
  width: 42px;
  height: 27px;
  padding: 0 2px;
  border: 1px solid #d7dee8;
  border-radius: 7px;
  background: #fff;
  color: var(--ap-ink);
  font-size: 12.5px;
  font-weight: 650;
  text-align: center;
  line-height: 1;
  outline: none;
  -moz-appearance: textfield;
  appearance: textfield;
}

.ap-page-input::-webkit-outer-spin-button,
.ap-page-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.ap-page-input:focus {
  border-color: var(--ap-accent);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.13);
  outline: none;
}

.ap-zoom-label {
  min-width: 54px;
  height: 29px;
  padding: 0 8px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--ap-ink-2);
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: background 0.14s ease, color 0.14s ease;
}

.ap-zoom-label:hover {
  background: #eef2f7;
  color: var(--ap-ink);
}

.ap-tb-hint {
  font-size: 12px;
  color: var(--ap-faint);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ap-viewer-notice {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 16px;
  background: #fffbeb;
  border-bottom: 1px solid #fde68a;
  color: #92400e;
  font-size: 12px;
  line-height: 1.5;
}

/* ---------- PDF ---------- */

.ap-pdf {
  background: #e9edf3;
}

.ap-pdf-scroll {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 22px 22px 28px;
  background-color: #e9edf3;
  background-image: radial-gradient(rgba(100, 116, 139, 0.2) 1px, transparent 1px);
  background-size: 18px 18px;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #bcc7d6 transparent;
}

.ap-pdf-pages {
  width: max-content;
  min-width: 100%;
  margin: 0 auto;
  padding-bottom: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.ap-pdf-page {
  position: relative;
  flex: 0 0 auto;
  overflow: hidden;
  background: #fff;
  border-radius: 2px;
  box-shadow:
    0 16px 40px -14px rgba(15, 23, 42, 0.36),
    0 3px 8px rgba(15, 23, 42, 0.1);
}

.ap-pdf-page::before {
  content: attr(data-placeholder);
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  font-size: 13px;
  font-weight: 500;
  background: linear-gradient(100deg, #ffffff 25%, #f3f6fa 42%, #ffffff 60%);
  background-size: 220% 100%;
  animation: ap-shimmer 1.6s linear infinite;
}

.ap-pdf-page.ap-rendered::before {
  content: none;
  display: none;
}

.ap-pdf-canvas {
  display: block;
  background: #fff;
  border-radius: 2px;
  max-width: none;
}

.ap-pdf[data-pdf-mode="single"] .ap-pdf-page {
  display: none;
}

.ap-pdf[data-pdf-mode="single"] .ap-pdf-page.ap-page-current {
  display: block;
}

.ap-pdf-actions {
  gap: 6px;
}

.ap-mode-switch {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 30px;
  padding: 2px;
  border-radius: 8px;
  background: #eef2f7;
  flex: 0 0 auto;
}

.ap-mode-seg {
  height: 26px;
  padding: 0 9px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #64748b;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
}

.ap-mode-seg:hover {
  color: var(--ap-ink);
}

.ap-mode-seg.ap-active {
  background: #fff;
  color: var(--ap-accent);
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.16);
}

.ap-viewer-pill {
  position: absolute;
  left: 50%;
  bottom: 16px;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.82);
  color: #fff;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  white-space: nowrap;
  box-shadow: 0 10px 24px -10px rgba(8, 15, 32, 0.5);
  pointer-events: none;
}

.ap-mini-spinner {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  animation: ap-spin 0.8s linear infinite;
}

/* ---------- Scrollbars ---------- */

.ap-pdf-scroll::-webkit-scrollbar,
.ap-docx-scroll::-webkit-scrollbar,
.ap-sheet-scroll::-webkit-scrollbar,
.ap-text-scroll::-webkit-scrollbar,
.ap-image-scroll::-webkit-scrollbar,
.ap-pptx-film::-webkit-scrollbar,
.ap-sheet-tabs::-webkit-scrollbar,
.ap-error-detail::-webkit-scrollbar {
  width: 11px;
  height: 11px;
}

.ap-pdf-scroll::-webkit-scrollbar-thumb,
.ap-docx-scroll::-webkit-scrollbar-thumb,
.ap-sheet-scroll::-webkit-scrollbar-thumb,
.ap-text-scroll::-webkit-scrollbar-thumb,
.ap-image-scroll::-webkit-scrollbar-thumb,
.ap-pptx-film::-webkit-scrollbar-thumb,
.ap-sheet-tabs::-webkit-scrollbar-thumb,
.ap-error-detail::-webkit-scrollbar-thumb {
  background: #c1ccda;
  border-radius: 999px;
  border: 3px solid transparent;
  background-clip: content-box;
}

.ap-pdf-scroll::-webkit-scrollbar-thumb:hover,
.ap-docx-scroll::-webkit-scrollbar-thumb:hover,
.ap-sheet-scroll::-webkit-scrollbar-thumb:hover,
.ap-text-scroll::-webkit-scrollbar-thumb:hover,
.ap-pptx-film::-webkit-scrollbar-thumb:hover {
  background: #98a7ba;
  border: 3px solid transparent;
  background-clip: content-box;
}

.ap-docx-scroll,
.ap-sheet-scroll,
.ap-text-scroll,
.ap-image-scroll,
.ap-pptx-film,
.ap-sheet-tabs {
  scrollbar-width: thin;
  scrollbar-color: #c1ccda transparent;
}

/* ---------- DOCX ---------- */

.ap-docx-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 26px 22px 42px;
  background: #e9edf3;
  overscroll-behavior: contain;
}

/* High-fidelity DOCX rendering via docx-preview: real page sizes, margins, tables and styles. */
.ap-docx-rich-scroll {
  padding: 0;
}

.ap-docx-pages {
  min-height: 100%;
}

.ap-docx-style-host {
  display: none;
}

.ap-docx-rich .docx-wrapper {
  background: transparent !important;
  padding: 22px 16px 36px !important;
  display: flex !important;
  flex-direction: column;
  align-items: center;
}

.ap-docx-rich .docx-wrapper > section.docx {
  margin: 0 auto 24px !important;
  background: #fff !important;
  box-shadow:
    0 16px 40px -16px rgba(15, 23, 42, 0.3),
    0 2px 7px rgba(15, 23, 42, 0.08) !important;
  color: #000;
}

.ap-docx-rich .docx-wrapper > section.docx:last-child {
  margin-bottom: 0 !important;
}

.ap-paper {
  width: 100%;
  max-width: 840px;
  min-height: calc(100% - 4px);
  margin: 0 auto;
  padding: 54px 64px 66px;
  background: #fff;
  border-radius: 3px;
  box-shadow:
    0 16px 40px -16px rgba(15, 23, 42, 0.3),
    0 2px 7px rgba(15, 23, 42, 0.08);
  color: #1f2937;
  font-size: 15px;
  line-height: 1.82;
  overflow-wrap: break-word;
}

.ap-docx > *:first-child {
  margin-top: 0 !important;
}

.ap-docx > *:last-child {
  margin-bottom: 0 !important;
}

.ap-docx h1,
.ap-docx h2,
.ap-docx h3,
.ap-docx h4,
.ap-docx h5,
.ap-docx h6 {
  color: #0f172a;
  font-weight: 700;
  line-height: 1.38;
  margin: 26px 0 12px;
  page-break-after: avoid;
}

.ap-docx h1 {
  font-size: 26px;
  margin-bottom: 18px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e5eaf1;
}

.ap-docx h2 {
  font-size: 20px;
  padding-bottom: 6px;
  border-bottom: 1px solid #eef2f6;
}

.ap-docx h3 { font-size: 17px; }
.ap-docx h4 { font-size: 15.5px; }
.ap-docx h5 { font-size: 14.5px; }
.ap-docx h6 { font-size: 14px; color: #475569; }

.ap-docx .ap-doc-subtitle {
  font-size: 16px;
  color: #64748b;
  margin-top: -8px;
  margin-bottom: 22px;
}

/* ---------- Legacy Word / WPS Writer / RTF ---------- */

.ap-legacy-doc {
  font-family: "FangSong", "仿宋", "FangSong_GB2312", "仿宋_GB2312", "SimSun", "宋体", "Microsoft YaHei", sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: #111;
}

.ap-legacy-doc p,
.ap-legacy-doc h1,
.ap-legacy-doc h2,
.ap-legacy-doc h3 {
  margin: 0;
  font-weight: inherit;
}

.ap-legacy-doc h1 {
  font-size: 24px;
  border-bottom: none;
  padding-bottom: 0;
}

.ap-legacy-doc h2 {
  font-size: 19px;
  border-bottom: none;
  padding-bottom: 0;
}

.ap-legacy-doc h3 {
  font-size: 16px;
}

.ap-legacy-doc .ap-legacy-bullet {
  display: inline-block;
  width: 1.2em;
  margin-left: -1.2em;
  color: inherit;
  font-weight: inherit;
}

.ap-legacy-gap {
  margin: 0 !important;
  padding: 0 !important;
}

.ap-legacy-doc-table {
  width: 100%;
  margin: 6px 0 10px;
  border-collapse: collapse;
  table-layout: fixed;
  background: #fff;
}

.ap-docx .ap-legacy-doc-table {
  margin: 6px 0 10px;
  border: none;
  font-size: inherit;
}

.ap-docx .ap-legacy-doc-table td,
.ap-legacy-doc-table td {
  border: 1px solid #4b5563 !important;
  padding: 4px 8px !important;
  background: transparent !important;
  color: inherit;
  vertical-align: top;
  overflow-wrap: anywhere;
  word-break: break-word;
  line-height: 1.45;
}

.ap-docx .ap-legacy-doc-table tr:nth-child(even) td {
  background: transparent;
}

.ap-legacy-images {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin-top: 26px;
}

.ap-legacy-images img {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 0 !important;
  border-radius: 3px;
  box-shadow: 0 6px 18px -8px rgba(15, 23, 42, 0.28);
}

.ap-rtf-p {
  margin: 0 0 10px;
}

.ap-rtf-line {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* ---------- Legacy PowerPoint / WPS Presentation ---------- */

.ap-legacy-slide {
  background: #fff;
}

.ap-legacy-shape {
  color: #111827;
  overflow: visible;
}

.ap-legacy-shape-content {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.ap-lp {
  margin: 0;
  position: relative;
  z-index: 1;
}

.ap-lr {
  white-space: pre-wrap;
  overflow-wrap: break-word;
}

.ap-legacy-ppt-img {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  object-fit: fill;
  display: block;
  user-select: none;
  -webkit-user-drag: none;
}

.ap-legacy-table {
  width: 100%;
  height: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  background: #fff;
  z-index: 2;
}

.ap-legacy-table td {
  border: 1px solid #b9c4d2;
  padding: 4px 7px;
  vertical-align: middle;
  overflow-wrap: break-word;
  word-break: break-word;
  color: #1f2937;
}

.ap-lp-cell {
  margin: 0;
}

.ap-legacy-outline .ap-paper {
  max-width: 900px;
}

.ap-docx p {
  margin: 0 0 12px;
}

.ap-docx strong,
.ap-docx b {
  font-weight: 700;
  color: #0f172a;
}

.ap-docx em,
.ap-docx i { font-style: italic; }
.ap-docx u { text-decoration: underline; text-underline-offset: 2px; }
.ap-docx s,
.ap-docx strike,
.ap-docx del { text-decoration: line-through; color: #64748b; }

.ap-docx a {
  color: #2563eb;
  text-decoration: underline;
  text-underline-offset: 2px;
  text-decoration-thickness: 1px;
}

.ap-docx a:hover { color: #1d4ed8; }

.ap-docx ul,
.ap-docx ol {
  margin: 8px 0 14px;
  padding-left: 26px;
}

.ap-docx li { margin: 4px 0; }
.ap-docx li > p { margin: 0 0 6px; }

.ap-docx table {
  width: 100%;
  max-width: 100%;
  margin: 14px 0 18px;
  border-collapse: collapse;
  table-layout: auto;
  font-size: 13.5px;
  line-height: 1.65;
}

.ap-docx th,
.ap-docx td {
  border: 1px solid #cbd5e1;
  padding: 8px 11px;
  text-align: left;
  vertical-align: top;
  word-break: break-word;
}

.ap-docx th {
  background: #f1f5f9;
  color: #0f172a;
  font-weight: 650;
}

.ap-docx tr:nth-child(even) td {
  background: #fbfcfd;
}

.ap-docx img {
  max-width: 100%;
  height: auto;
  display: block;
  margin: 10px 0;
  border-radius: 2px;
}

.ap-docx blockquote {
  margin: 14px 0;
  padding: 10px 16px;
  border-left: 3px solid #93c5fd;
  background: #f8fafc;
  color: #475569;
}

.ap-docx pre {
  margin: 14px 0;
  padding: 14px 16px;
  border-radius: 8px;
  background: #0f172a;
  color: #e2e8f0;
  font: 12.5px/1.65 var(--ap-mono);
  overflow: auto;
}

.ap-docx code {
  font-family: var(--ap-mono);
  font-size: 0.9em;
  padding: 1px 5px;
  border-radius: 4px;
  background: #f1f5f9;
}

.ap-docx pre code {
  padding: 0;
  background: transparent;
  color: inherit;
  font-size: inherit;
}

.ap-docx hr {
  border: none;
  border-top: 1px solid #e2e8f0;
  margin: 22px 0;
}

.ap-docx sup,
.ap-docx sub {
  font-size: 0.75em;
  line-height: 0;
}

.ap-empty {
  max-width: 380px;
  margin: 0 auto;
  padding: 40px 20px;
  text-align: center;
  color: var(--ap-muted);
  font-size: 13.5px;
  line-height: 1.7;
}

.ap-empty-title {
  margin: 10px 0 4px;
  color: var(--ap-ink-2);
  font-size: 15px;
  font-weight: 650;
}

/* Legacy Word/WPS documents share .ap-docx for the paper look; these higher-specificity
   rules keep paragraph spacing and metrics determined by the binary parser. */
.ap-docx.ap-legacy-doc {
  font-family: "FangSong", "仿宋", "FangSong_GB2312", "仿宋_GB2312", "SimSun", "宋体", "Microsoft YaHei", sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: #111;
}

.ap-docx.ap-legacy-doc p,
.ap-docx.ap-legacy-doc h1,
.ap-docx.ap-legacy-doc h2,
.ap-docx.ap-legacy-doc h3 {
  margin: 0;
  padding: 0;
  border: 0;
  color: #111;
  font-weight: inherit;
  line-height: inherit;
}

.ap-docx.ap-legacy-doc h1 { font-size: 24px; }
.ap-docx.ap-legacy-doc h2 { font-size: 19px; }
.ap-docx.ap-legacy-doc h3 { font-size: 16px; }

.ap-docx .ap-legacy-doc-table {
  width: 100%;
  max-width: 100%;
  margin: 6px 0 10px;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: inherit;
  line-height: 1.45;
}

.ap-docx .ap-legacy-doc-table td {
  border: 1px solid #4b5563 !important;
  padding: 4px 8px !important;
  background: transparent !important;
}

/* ---------- Spreadsheet ---------- */

.ap-sheet-tabs {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 2px 0;
  scrollbar-width: thin;
}

.ap-sheet-tabs::-webkit-scrollbar {
  height: 5px;
}

.ap-sheet-tab {
  flex: 0 0 auto;
  height: 30px;
  padding: 0 13px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: #475569;
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}

.ap-sheet-tab:hover {
  background: #f1f5f9;
  color: var(--ap-ink);
}

.ap-sheet-tab.ap-active {
  background: var(--ap-accent-soft);
  border-color: #bfdbfe;
  color: #1d4ed8;
}

.ap-sheet-info {
  flex: 0 0 auto;
  margin-left: auto;
  padding-left: 10px;
  font-size: 12px;
  color: var(--ap-muted);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.ap-sheet-body {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: #fff;
  overflow: hidden;
}

.ap-sheet-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  background: #fff;
  overscroll-behavior: contain;
}

.ap-sheet-table {
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
  background: #fff;
  color: #1f2937;
  font-size: 12.5px;
  line-height: 1.55;
}

.ap-sheet-table td {
  padding: 6px 10px;
  border-right: 1px solid #e4e9f0;
  border-bottom: 1px solid #e4e9f0;
  vertical-align: middle;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
  background: #fff;
  user-select: text;
}

.ap-sheet-table td.ap-cell-num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.ap-sheet-table td.ap-cell-center {
  text-align: center;
}

.ap-sheet-table td.ap-cell-error {
  color: #dc2626;
  font-weight: 600;
  text-align: center;
}

.ap-sheet-table tr.ap-sheet-head td {
  position: sticky;
  top: 0;
  z-index: 3;
  background: #f3f6fa;
  color: #0f172a;
  font-weight: 650;
  box-shadow: inset 0 -1px 0 #d5deea;
}

.ap-sheet-table tr.ap-sheet-head td.ap-cell-error {
  color: #dc2626;
}

/* ---------- Plain text ---------- */

.ap-text-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 28px 34px 46px;
  background: #fff;
  overscroll-behavior: contain;
}

.ap-text-pre {
  margin: 0;
  color: #1f2937;
  font-family: var(--ap-mono);
  font-size: 13.5px;
  line-height: 1.8;
  tab-size: 4;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  user-select: text;
}

.ap-text-pre.ap-nowrap {
  white-space: pre;
  overflow-wrap: normal;
  width: max-content;
  min-width: 100%;
}

/* ---------- Images ---------- */

.ap-image-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: #e9edf3;
  overscroll-behavior: contain;
}

.ap-image {
  display: block;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 3px;
  background: #fff;
  box-shadow:
    0 16px 40px -16px rgba(15, 23, 42, 0.34),
    0 2px 7px rgba(15, 23, 42, 0.1);
}

/* ---------- PPTX ---------- */

.ap-pptx {
  background: #e8ecf2;
}

/* High-fidelity PPTX stage: the viewer renders into a centered box sized to fit both axes. */
.ap-pptx-stage.ap-pptxjs-stage {
  padding: 0;
  align-items: stretch;
}

.ap-pptxjs-viewport {
  position: absolute;
  inset: 16px 16px 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.ap-pptxjs-mount {
  position: relative;
  flex: 0 0 auto;
  overflow: hidden;
  background: #fff;
  border-radius: 2px;
  box-shadow:
    0 20px 52px -18px rgba(15, 23, 42, 0.42),
    0 4px 12px rgba(15, 23, 42, 0.12);
}

.ap-pptxjs-mount > div {
  box-shadow: none !important;
  margin: 0 !important;
}

.ap-thumb-wrap [data-pptx-thumbnail] {
  display: block;
  box-shadow: none !important;
}

.ap-pptx-stage {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 16px 40px;
  background:
    radial-gradient(circle at 50% 38%, #f5f7fa 0%, #e5eaf1 78%);
}

.ap-ppt-canvas {
  position: relative;
  flex: 0 0 auto;
  background: #fff;
  overflow: hidden;
  box-shadow:
    0 20px 52px -18px rgba(15, 23, 42, 0.42),
    0 4px 12px rgba(15, 23, 42, 0.12);
  border-radius: 2px;
}

.ap-slide {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: top left;
  overflow: hidden;
  background: #fff;
  font-family: "Microsoft YaHei", "PingFang SC", "Segoe UI", Arial, sans-serif;
  color: #1f2937;
  line-height: 1.2;
}

.ap-slide *,
.ap-slide *::before,
.ap-slide *::after {
  box-sizing: border-box;
}

.ap-shape {
  position: absolute;
  overflow: visible;
}

.ap-shape-fill {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.ap-shape-border {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.ap-shape-content {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.ap-shape-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  display: block;
}

.ap-ppt-textbox {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.ap-para {
  flex: 0 0 auto;
  margin: 0;
}

.ap-para-row {
  display: flex;
  align-items: flex-start;
}

.ap-para-bullet {
  flex: 0 0 auto;
  white-space: pre;
}

.ap-para-text {
  flex: 1 1 auto;
  min-width: 0;
  white-space: pre-wrap;
  overflow-wrap: break-word;
}

.ap-run {
  white-space: pre-wrap;
}

.ap-ppt-pic-wrap {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.ap-ppt-pic {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: fill;
  user-select: none;
  -webkit-user-drag: none;
}

.ap-ppt-table-wrap {
  background: transparent;
}

.ap-ppt-table {
  width: 100%;
  height: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.ap-ppt-table td {
  padding: 4px 7px;
  vertical-align: middle;
  overflow-wrap: break-word;
  word-break: break-word;
  line-height: 1.25;
}

.ap-ppt-table .ap-ppt-textbox {
  width: 100%;
  height: auto;
  justify-content: flex-start;
}

.ap-ppt-chart-ph {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border: 1.5px dashed #94a3b8;
  border-radius: 4px;
  background: rgba(248, 250, 252, 0.96);
  color: #475569;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.45;
  text-align: center;
}

.ap-ppt-chart-ph svg {
  flex: 0 0 auto;
  opacity: 0.72;
}

.ap-ppt-pic-wrap .ap-ppt-chart-ph {
  font-size: 14px;
  font-weight: 500;
}

.ap-ppt-arrows {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 5;
}

.ap-ppt-nav {
  position: absolute;
  top: calc(50% - 12px);
  transform: translateY(-50%);
  width: 38px;
  height: 38px;
  padding: 0;
  border: 1px solid rgba(203, 213, 225, 0.9);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  color: #334155;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  pointer-events: auto;
  box-shadow: 0 6px 16px -6px rgba(15, 23, 42, 0.3);
  transition: background 0.15s ease, color 0.15s ease, opacity 0.15s ease, transform 0.15s ease;
}

.ap-ppt-nav:hover:not(:disabled) {
  background: #fff;
  color: var(--ap-accent);
  transform: translateY(-50%) scale(1.04);
}

.ap-ppt-nav:disabled {
  opacity: 0;
  pointer-events: none;
}

.ap-ppt-nav.ap-prev { left: 14px; }
.ap-ppt-nav.ap-next { right: 14px; }

.ap-ppt-counter {
  position: absolute;
  left: 50%;
  bottom: 9px;
  transform: translateX(-50%);
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.76);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.35;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  pointer-events: none;
  z-index: 5;
}

.ap-pptx-film {
  flex: 0 0 auto;
  height: 104px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  background: #fff;
  border-top: 1px solid var(--ap-line);
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
}

.ap-thumb {
  position: relative;
  flex: 0 0 auto;
  height: 76px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 6px;
  background: #eef2f7;
  overflow: hidden;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
}

.ap-thumb:hover {
  border-color: #93b4f8;
}

.ap-thumb.ap-active {
  border-color: var(--ap-accent);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.16);
}

.ap-thumb-wrap {
  display: block;
  position: relative;
  overflow: hidden;
  pointer-events: none;
  background: #fff;
}

.ap-thumb-num {
  position: absolute;
  left: 4px;
  bottom: 4px;
  z-index: 2;
  min-width: 18px;
  height: 17px;
  padding: 0 5px;
  border-radius: 5px;
  background: rgba(15, 23, 42, 0.68);
  color: #fff;
  font-size: 10.5px;
  font-weight: 650;
  line-height: 17px;
  text-align: center;
  pointer-events: none;
}

.ap-thumb.ap-active .ap-thumb-num {
  background: var(--ap-accent);
}

.ap-thumb-skeleton {
  display: block;
  width: 100%;
  height: 100%;
  background: linear-gradient(100deg, #edf1f6 20%, #f7f9fb 40%, #edf1f6 60%);
  background-size: 220% 100%;
  animation: ap-shimmer 1.3s linear infinite;
}

/* ---------- Unsupported ---------- */

.ap-unsupported {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30px 24px 40px;
  background:
    radial-gradient(circle at 50% 12%, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0) 62%),
    var(--ap-canvas);
}

.ap-unsupported-card {
  width: min(460px, 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.ap-unsupported-icon {
  width: 66px;
  height: 66px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.02em;
  margin-bottom: 18px;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.28),
    0 12px 24px -10px rgba(15, 23, 42, 0.42);
}

.ap-unsupported-title {
  margin: 0 0 10px;
  font-size: 19px;
  font-weight: 650;
  color: var(--ap-ink);
}

.ap-unsupported-text {
  margin: 0;
  max-width: 420px;
  color: #526174;
  font-size: 13.5px;
  line-height: 1.8;
}

.ap-file-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  max-width: 100%;
  margin-top: 18px;
  padding: 7px 12px;
  border: 1px solid #d9e1ec;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.85);
  color: #475569;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.4;
}

.ap-file-chip-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 300px;
}

.ap-file-chip-size {
  flex: 0 0 auto;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.ap-unsupported-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 22px;
}

/* ---------- Animations ---------- */

@keyframes ap-spin {
  to { transform: rotate(360deg); }
}

@keyframes ap-indeterminate {
  0% { transform: translateX(-110%); }
  100% { transform: translateX(350%); }
}

@keyframes ap-shimmer {
  0% { background-position: 120% 0; }
  100% { background-position: -120% 0; }
}

/* ---------- Responsive ---------- */

@media (max-width: 760px) {
  .ap-dialog {
    width: calc(100vw - 20px);
    height: calc(100vh - 20px);
    max-width: calc(100vw - 20px);
    max-height: calc(100vh - 20px);
    border-radius: 14px;
  }

  .ap-root[data-mode="fullscreen"] .ap-dialog {
    width: 100vw;
    height: 100vh;
    max-width: none;
    max-height: none;
    border-radius: 0;
  }

  .ap-header {
    min-height: 60px;
    padding: 10px 10px 10px 14px;
    gap: 10px;
  }

  .ap-file-icon {
    width: 36px;
    height: 36px;
    border-radius: 9px;
    font-size: 10px;
  }

  .ap-title { font-size: 14.5px; }

  .ap-mode-btn {
    width: 34px;
    padding: 0;
  }

  .ap-mode-label { display: none; }

  .ap-footer {
    min-height: 58px;
    padding: 9px 12px 9px 16px;
    gap: 10px;
  }

  .ap-save-label { display: none; }

  .ap-download-btn {
    height: 38px;
    padding: 0 16px;
    font-size: 13.5px;
  }

  .ap-paper {
    padding: 32px 24px 40px;
    font-size: 14.5px;
  }

  .ap-docx h1 { font-size: 22px; }
  .ap-docx h2 { font-size: 18px; }

  .ap-text-scroll {
    padding: 20px 18px 32px;
  }

  .ap-text-pre { font-size: 12.5px; }

  .ap-tb-hint { display: none; }
  .ap-sheet-info { display: none; }
  .ap-toolbar { padding: 7px 9px; gap: 6px; }
  .ap-pdf-fit-btn { display: none; }
  .ap-pdf-actions { gap: 3px; }
  .ap-pdf-toolbar .ap-zoom-label { min-width: 44px; padding: 0 4px; }
  .ap-mode-seg { padding: 0 7px; }
  .ap-pdf-scroll { padding-left: 10px; padding-right: 10px; }
  .ap-pdf-scroll { padding: 14px 12px 22px; }
  .ap-docx-scroll { padding: 16px 12px 28px; }
  .ap-pptx-stage { padding: 10px 10px 38px; }
  .ap-pptxjs-viewport { inset: 10px 10px 38px; }
  .ap-ppt-nav { width: 32px; height: 32px; top: calc(50% - 14px); }
  .ap-ppt-counter { bottom: 6px; }
  .ap-ppt-nav.ap-prev { left: 8px; }
  .ap-ppt-nav.ap-next { right: 8px; }
  .ap-pptx-film { height: 86px; padding: 8px 12px; gap: 8px; }
  .ap-thumb { height: 60px; }
  .ap-toast { right: 12px; bottom: 68px; max-width: calc(100% - 24px); }
}

@media (max-width: 440px) {
  .ap-save-info { display: none; }
  .ap-footer { justify-content: flex-end; }
}

@media (prefers-reduced-motion: reduce) {
  .ap-root *,
  .ap-root *::before,
  .ap-root *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}

/* ---------- Code / source files ---------- */

.ap-code-viewer {
  background: #f8fafc;
}

.ap-code-lang {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 26px;
  padding: 0 9px;
  border-radius: 7px;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 12px;
  font-weight: 650;
  line-height: 1;
  white-space: nowrap;
}

.ap-code-lang-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #3b82f6;
}

.ap-code-stats {
  font-size: 11.5px;
  color: var(--ap-faint);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.ap-code-actions {
  gap: 6px;
}

.ap-code-tool {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 9px;
  border: 1px solid var(--ap-line);
  border-radius: 7px;
  background: #fff;
  color: var(--ap-ink-2);
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.ap-code-tool:hover {
  background: var(--ap-soft);
  border-color: var(--ap-line-strong);
  color: var(--ap-ink);
}

.ap-code-tool[aria-pressed="true"] {
  background: var(--ap-accent-soft);
  border-color: #bfdbfe;
  color: var(--ap-accent);
}

.ap-code-tool.is-ok {
  background: #ecfdf5;
  border-color: #bbf7d0;
  color: #15803d;
}

.ap-code-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  background: #fbfcfe;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #c1ccda transparent;
}

.ap-code-scroll::-webkit-scrollbar,
.ap-archive-scroll::-webkit-scrollbar {
  width: 11px;
  height: 11px;
}

.ap-code-scroll::-webkit-scrollbar-thumb,
.ap-archive-scroll::-webkit-scrollbar-thumb {
  background: #c1ccda;
  border-radius: 999px;
  border: 3px solid transparent;
  background-clip: content-box;
}

.ap-code-lines {
  min-width: max-content;
  padding: 12px 0 32px;
  color: #1f2937;
  font-family: var(--ap-mono);
  font-size: 13px;
  line-height: 1.68;
  tab-size: 4;
}

.ap-code-line {
  display: flex;
  align-items: stretch;
  min-height: 1.68em;
}

.ap-code-no {
  position: sticky;
  left: 0;
  z-index: 1;
  flex: 0 0 auto;
  width: 58px;
  padding: 0 14px 0 8px;
  text-align: right;
  color: #94a3b8;
  background: #f3f6fa;
  border-right: 1px solid #e6edf5;
  user-select: none;
  font-variant-numeric: tabular-nums;
}

.ap-code-text {
  flex: 1 1 auto;
  min-width: 0;
  padding: 0 18px 0 14px;
  white-space: pre;
  user-select: text;
}

.ap-code-viewer.ap-code-wrap .ap-code-lines {
  min-width: 0;
}

.ap-code-viewer.ap-code-wrap .ap-code-text {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.ap-tok-comment { color: #7b8794; font-style: italic; }
.ap-tok-string { color: #0f766e; }
.ap-tok-keyword { color: #7c3aed; font-weight: 600; }
.ap-tok-number { color: #c2410c; }
.ap-tok-literal { color: #be123c; }
.ap-tok-tag { color: #1d4ed8; }
.ap-tok-attr { color: #9a3412; }
.ap-tok-meta { color: #64748b; }
.ap-tok-added { color: #15803d; background: #ecfdf5; }
.ap-tok-removed { color: #b91c1c; background: #fef2f2; }

/* ---------- PSD / AI / design files ---------- */

.ap-psd-scroll {
  background-color: #e9edf3;
  background-image:
    linear-gradient(45deg, #dde4ee 25%, transparent 25%),
    linear-gradient(-45deg, #dde4ee 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #dde4ee 75%),
    linear-gradient(-45deg, transparent 75%, #dde4ee 75%);
  background-size: 20px 20px;
  background-position: 0 0, 0 10px, 10px -10px, -10px 0;
}

.ap-psd-canvas {
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 100%;
}

.ap-ai-viewer {
  flex-direction: column;
  background: #e9edf3;
}

.ap-ai-viewer > .ap-pdf {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  height: auto;
}

/* ---------- CAD / DXF ---------- */

.ap-dxf-viewer {
  background: #0b1220;
}

.ap-dxf-toolbar {
  background: #111a2e;
  border-bottom-color: rgba(148, 163, 184, 0.18);
}

.ap-dxf-info {
  max-width: 420px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #cbd5e1;
  font-size: 12px;
  font-weight: 600;
}

.ap-dxf-warn {
  color: #fbbf24;
  font-size: 11px;
  white-space: nowrap;
}

.ap-dxf-actions {
  gap: 4px;
}

.ap-dxf-toolbar .ap-icon-btn,
.ap-dxf-toolbar .ap-zoom-label {
  color: #cbd5e1;
}

.ap-dxf-toolbar .ap-icon-btn:hover:not(:disabled),
.ap-dxf-toolbar .ap-zoom-label:hover {
  background: rgba(148, 163, 184, 0.16);
  color: #fff;
}

.ap-dxf-toolbar .ap-tb-hint {
  color: #7f8ea6;
}

.ap-dxf-stage {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
}

.ap-dxf-canvas {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  outline: none;
  cursor: grab;
  touch-action: none;
}

.ap-dxf-canvas.is-dragging {
  cursor: grabbing;
}

/* ---------- EPS vector preview ---------- */

.ap-eps-viewer {
  background: #e8edf4;
}

.ap-eps-info {
  max-width: 420px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--ap-ink-2);
  font-size: 12px;
  font-weight: 600;
}

.ap-eps-actions {
  gap: 4px;
}

.ap-eps-stage {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
}

.ap-eps-canvas {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  outline: none;
  cursor: grab;
  touch-action: none;
}

.ap-eps-canvas.is-dragging {
  cursor: grabbing;
}

.ap-dwg-viewer {
  background: #e9edf3;
}

/* ---------- Archives ---------- */

.ap-archive-viewer {
  background: #eef2f7;
}

.ap-archive-head {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  padding: 12px 18px;
  background: #fff;
  border-bottom: 1px solid var(--ap-line);
}

.ap-archive-summary {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.ap-archive-badge {
  flex: 0 0 auto;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.02em;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.28),
    0 6px 14px -7px rgba(15, 23, 42, 0.45);
}

.ap-archive-summary-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ap-archive-title {
  color: var(--ap-ink);
  font-size: 14.5px;
  font-weight: 650;
  line-height: 1.35;
}

.ap-archive-kind {
  color: var(--ap-faint);
  font-size: 12px;
  font-weight: 600;
}

.ap-archive-stats {
  color: var(--ap-muted);
  font-size: 11.5px;
  line-height: 1.5;
}

.ap-archive-filter-wrap {
  flex: 0 1 auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.ap-archive-filter {
  width: 220px;
  max-width: 100%;
  height: 34px;
  padding: 0 11px;
  border: 1px solid var(--ap-line-strong);
  border-radius: 9px;
  background: #fff;
  color: var(--ap-ink);
  font-family: inherit;
  font-size: 12.5px;
  line-height: 1;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.ap-archive-filter:focus {
  border-color: var(--ap-accent);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.ap-archive-filter-count {
  color: var(--ap-faint);
  font-size: 11.5px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.ap-archive-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 14px 18px 18px;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #c1ccda transparent;
}

.ap-archive-list {
  background: #fff;
  border: 1px solid var(--ap-line);
  border-radius: 14px;
  box-shadow: 0 2px 8px -5px rgba(15, 23, 42, 0.12);
}

.ap-archive-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 98px 98px 132px;
  align-items: center;
  gap: 12px;
  padding: 9px 14px;
  border-bottom: 1px solid #eef2f6;
  color: var(--ap-ink-2);
  font-size: 12.5px;
}

.ap-archive-row:last-child {
  border-bottom: none;
}

.ap-archive-header-row {
  position: sticky;
  top: 0;
  z-index: 2;
  padding-top: 9px;
  padding-bottom: 9px;
  background: #f8fafc;
  border-bottom: 1px solid var(--ap-line);
  border-radius: 13px 13px 0 0;
  color: var(--ap-muted);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.ap-archive-row:not(.ap-archive-header-row):hover {
  background: #f8fbff;
}

.ap-archive-cell {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ap-archive-name-col {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.ap-archive-file-badge {
  flex: 0 0 auto;
  width: 32px;
  height: 24px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: 0.02em;
  line-height: 1;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
}

.ap-archive-name {
  min-width: 0;
  display: flex;
  align-items: baseline;
  overflow: hidden;
  white-space: nowrap;
}

.ap-archive-dir {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--ap-faint);
  font-size: 11.5px;
}

.ap-archive-base {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--ap-ink);
  font-weight: 600;
}

.ap-archive-lock {
  flex: 0 0 auto;
  margin-left: 7px;
  padding: 1px 5px;
  border-radius: 4px;
  background: #fef3c7;
  color: #92400e;
  font-size: 10px;
  font-weight: 700;
  line-height: 1.5;
}

.ap-archive-num-col {
  text-align: right;
  color: #475569;
  font-variant-numeric: tabular-nums;
}

.ap-archive-date-col {
  text-align: right;
  color: var(--ap-muted);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

.ap-archive-no-results {
  padding: 28px 20px;
}

.ap-archive-foot {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 18px;
  background: #f8fafc;
  border-top: 1px solid var(--ap-line);
  color: var(--ap-faint);
  font-size: 11.5px;
  line-height: 1.5;
}

.ap-archive-foot svg {
  flex: 0 0 auto;
}

@media (max-width: 760px) {
  .ap-code-lines {
    font-size: 12px;
  }

  .ap-code-no {
    width: 44px;
    padding: 0 8px 0 4px;
  }

  .ap-code-text {
    padding: 0 12px 0 9px;
  }

  .ap-code-stats {
    display: none;
  }

  .ap-code-tool {
    padding: 0 7px;
  }

  .ap-archive-head {
    padding: 10px 12px;
    gap: 9px;
  }

  .ap-archive-badge {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    font-size: 10px;
  }

  .ap-archive-filter-wrap {
    width: 100%;
  }

  .ap-archive-filter {
    flex: 1 1 auto;
    width: auto;
  }

  .ap-archive-scroll {
    padding: 10px 10px 14px;
  }

  .ap-archive-row {
    grid-template-columns: minmax(0, 1fr) 82px;
    gap: 8px;
    padding: 8px 10px;
  }

  .ap-archive-packed-col,
  .ap-archive-date-col {
    display: none;
  }

  .ap-archive-foot {
    padding: 7px 12px;
    font-size: 11px;
  }

  .ap-dxf-info {
    max-width: 150px;
  }
}
`;function x(t,e=null,...n){let r=document.createElement(t);if(e)for(let[i,o]of Object.entries(e))o==null||o===!1||(i==="class"?r.className=o:i==="text"?r.textContent=o:i==="dataset"?Object.assign(r.dataset,o):i==="style"&&typeof o=="object"?Object.assign(r.style,o):i.startsWith("on")&&typeof o=="function"?r.addEventListener(i.slice(2).toLowerCase(),o):o===!0?r.setAttribute(i,""):r.setAttribute(i,String(o)));return yo(r,n),r}function yo(t,e){for(let n of e)n==null||n===!1||(Array.isArray(n)?yo(t,n):n instanceof Node?t.appendChild(n):t.appendChild(document.createTextNode(String(n))))}function Fe(t){for(;t.firstChild;)t.removeChild(t.firstChild);return t}var wo={download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',expand:'<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>',compress:'<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/>',close:'<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',"chevron-left":'<polyline points="15 18 9 12 15 6"/>',"chevron-right":'<polyline points="9 18 15 12 9 6"/>',"zoom-in":'<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>',"zoom-out":'<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/>',fit:'<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',refresh:'<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',external:'<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',alert:'<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',check:'<polyline points="20 6 9 17 4 12"/>',info:'<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',lock:'<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',image:'<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',chart:'<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/><line x1="3" y1="20" x2="21" y2="20"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 1v3M12 20v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M1 12h3M20 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"/>',sliders:'<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',layers:'<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',monitor:'<rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',package:'<line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',globe:'<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',"check-circle":'<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',ban:'<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>',plus:'<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',trash:'<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>',copy:'<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',"rotate-ccw":'<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',window:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20"/><path d="M6 6.5h.01M9 6.5h.01"/>',scroll:'<rect x="6" y="3" width="12" height="18" rx="2"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/>',power:'<path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/>',wrap:'<line x1="3" y1="6" x2="21" y2="6"/><path d="M3 12h15a3 3 0 0 1 0 6h-4"/><polyline points="16 16 14 18 16 20"/><line x1="3" y1="18" x2="10" y2="18"/>'};function Z(t,e=18,n=""){let r=wo[t]||wo.file,i=document.createElement("template");return i.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${Number(e)||18}" height="${Number(e)||18}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${n?` class="${n}"`:""}>${r}</svg>`,i.content.firstElementChild}var _l=`
<div class="ap-root" data-mode="fixed" data-state="loading">
  <div class="ap-backdrop" data-ap-backdrop></div>
  <section class="ap-dialog" role="dialog" aria-modal="true" aria-labelledby="ap-title" tabindex="-1">
    <header class="ap-header">
      <div class="ap-file-icon" data-ap-icon>FILE</div>
      <div class="ap-title-wrap">
        <h2 class="ap-title" id="ap-title" data-ap-title></h2>
        <div class="ap-meta">
          <span class="ap-meta-type" data-ap-type></span>
          <span class="ap-meta-dot" data-ap-dot></span>
          <span class="ap-meta-size" data-ap-size></span>
        </div>
      </div>
      <div class="ap-header-actions">
        <button type="button" class="ap-close-btn ap-settings-btn" data-ap-settings-btn title="设置" aria-label="打开附件预览设置"></button>
        <button type="button" class="ap-mode-btn" data-ap-mode-btn>
          <span class="ap-icon-slot" data-ap-mode-icon></span>
          <span class="ap-mode-label" data-ap-mode-label>全屏</span>
        </button>
        <button type="button" class="ap-close-btn" data-ap-close></button>
      </div>
    </header>
    <div class="ap-body">
      <div class="ap-state ap-state-loading" data-ap-loading>
        <div class="ap-loading-box">
          <div class="ap-spinner" aria-hidden="true"></div>
          <div class="ap-loading-title" data-ap-loading-title>正在获取附件…</div>
          <div class="ap-loading-detail" data-ap-loading-detail></div>
          <div class="ap-progress" data-ap-progress><div class="ap-progress-bar" data-ap-progress-bar></div></div>
          <button type="button" class="ap-text-btn" data-ap-cancel>取消</button>
        </div>
      </div>
      <div class="ap-state ap-state-error" data-ap-error role="alert" hidden>
        <div class="ap-error-box">
          <div class="ap-error-icon" data-ap-error-icon></div>
          <h3 class="ap-error-title" data-ap-error-title>预览失败</h3>
          <p class="ap-error-message" data-ap-error-message></p>
          <div class="ap-error-detail" data-ap-error-detail hidden></div>
          <div class="ap-error-actions" data-ap-error-actions></div>
        </div>
      </div>
      <div class="ap-content" data-ap-content hidden></div>
    </div>
    <footer class="ap-footer">
      <div class="ap-save-info">
        <span class="ap-save-label">下载文件名</span>
        <span class="ap-save-name" data-ap-save-name></span>
      </div>
      <button type="button" class="ap-download-btn" data-ap-download disabled>
        <span class="ap-icon-slot" data-ap-download-icon></span>
        <span data-ap-download-label>下载附件</span>
      </button>
    </footer>
    <div class="ap-toast" data-ap-toast role="status" aria-live="polite">
      <span class="ap-toast-icon" data-ap-toast-icon></span>
      <span class="ap-toast-text" data-ap-toast-text></span>
    </div>
  </section>
</div>`,Qn=class{constructor(e={}){this.options=e,this.onClose=typeof e.onClose=="function"?e.onClose:()=>{},this.onRetry=typeof e.onRetry=="function"?e.onRetry:()=>{},this.onDownload=typeof e.onDownload=="function"?e.onDownload:()=>{},this.onOpenExternal=typeof e.onOpenExternal=="function"?e.onOpenExternal:()=>{},this.onOpenSettings=typeof e.onOpenSettings=="function"?e.onOpenSettings:null,this.onKeyDown=null,this.mode=e.initialMode==="fullscreen"?"fullscreen":"fixed",this.destroyed=!1,this.toastTimer=null,this.previousFocus=document.activeElement instanceof HTMLElement?document.activeElement:null,this._handleKeyDown=this._handleKeyDown.bind(this),this._build(),this._lockScroll(),this._bind(),this.root.dataset.mode=this.mode,this._setModeUi(this.mode),this.dialog.focus({preventScroll:!0});let n=()=>{this.destroyed||this.root.classList.add("ap-visible")};typeof requestAnimationFrame=="function"?requestAnimationFrame(n):setTimeout(n,0)}_build(){this.host=document.createElement("div"),this.host.setAttribute("data-web-attachment-preview",""),this.host.setAttribute("data-ap-ignore",""),this.host.style.setProperty("position","fixed"),this.host.style.setProperty("inset","0"),this.host.style.setProperty("z-index","2147483647"),this.host.style.setProperty("display","block"),this.host.style.setProperty("pointer-events","none"),this.shadowRoot=this.host.attachShadow({mode:"open"}),this._sheet=null;try{if(typeof CSSStyleSheet=="function"&&"adoptedStyleSheets"in this.shadowRoot){let n=new CSSStyleSheet;n.replaceSync(zr),this.shadowRoot.adoptedStyleSheets=[...this.shadowRoot.adoptedStyleSheets,n],this._sheet=n}}catch{this._sheet=null}if(!this._sheet){let n=document.createElement("style");n.textContent=zr,this.shadowRoot.appendChild(n)}let e=document.createElement("template");e.innerHTML=_l,this.shadowRoot.appendChild(e.content.cloneNode(!0)),this.root=this.shadowRoot.querySelector(".ap-root"),this.backdrop=this.shadowRoot.querySelector("[data-ap-backdrop]"),this.dialog=this.shadowRoot.querySelector(".ap-dialog"),this.iconEl=this.shadowRoot.querySelector("[data-ap-icon]"),this.titleEl=this.shadowRoot.querySelector("[data-ap-title]"),this.typeEl=this.shadowRoot.querySelector("[data-ap-type]"),this.dotEl=this.shadowRoot.querySelector("[data-ap-dot]"),this.sizeEl=this.shadowRoot.querySelector("[data-ap-size]"),this.settingsBtn=this.shadowRoot.querySelector("[data-ap-settings-btn]"),this.modeBtn=this.shadowRoot.querySelector("[data-ap-mode-btn]"),this.modeIconEl=this.shadowRoot.querySelector("[data-ap-mode-icon]"),this.modeLabelEl=this.shadowRoot.querySelector("[data-ap-mode-label]"),this.closeBtn=this.shadowRoot.querySelector("[data-ap-close]"),this.loadingEl=this.shadowRoot.querySelector("[data-ap-loading]"),this.loadingTitleEl=this.shadowRoot.querySelector("[data-ap-loading-title]"),this.loadingDetailEl=this.shadowRoot.querySelector("[data-ap-loading-detail]"),this.progressEl=this.shadowRoot.querySelector("[data-ap-progress]"),this.progressBarEl=this.shadowRoot.querySelector("[data-ap-progress-bar]"),this.cancelBtn=this.shadowRoot.querySelector("[data-ap-cancel]"),this.errorEl=this.shadowRoot.querySelector("[data-ap-error]"),this.errorIconEl=this.shadowRoot.querySelector("[data-ap-error-icon]"),this.errorTitleEl=this.shadowRoot.querySelector("[data-ap-error-title]"),this.errorMessageEl=this.shadowRoot.querySelector("[data-ap-error-message]"),this.errorDetailEl=this.shadowRoot.querySelector("[data-ap-error-detail]"),this.errorActionsEl=this.shadowRoot.querySelector("[data-ap-error-actions]"),this.contentEl=this.shadowRoot.querySelector("[data-ap-content]"),this.saveNameEl=this.shadowRoot.querySelector("[data-ap-save-name]"),this.downloadBtn=this.shadowRoot.querySelector("[data-ap-download]"),this.downloadIconEl=this.shadowRoot.querySelector("[data-ap-download-icon]"),this.downloadLabelEl=this.shadowRoot.querySelector("[data-ap-download-label]"),this.toastEl=this.shadowRoot.querySelector("[data-ap-toast]"),this.toastIconEl=this.shadowRoot.querySelector("[data-ap-toast-icon]"),this.toastTextEl=this.shadowRoot.querySelector("[data-ap-toast-text]"),this.closeBtn.appendChild(Z("close",17)),this.settingsBtn.appendChild(Z("settings",16)),this.settingsBtn.hidden=!this.onOpenSettings,this.modeIconEl.appendChild(Z("expand",16)),this.errorIconEl.appendChild(Z("alert",28)),this.downloadIconEl.appendChild(Z("download",17)),this.toastIconEl.appendChild(Z("check",13)),(document.documentElement||document.body).appendChild(this.host)}_lockScroll(){let e=document.documentElement,n=document.body;this._prevHtmlOverflow=e.style.overflow,this._prevBodyPaddingRight=n?n.style.paddingRight:"";let r=Math.max(0,window.innerWidth-e.clientWidth);if(e.style.overflow="hidden",n&&r>0){let i=parseFloat(getComputedStyle(n).paddingRight)||0;n.style.paddingRight=`${i+r}px`}}_unlockScroll(){let e=document.documentElement,n=document.body;e.style.overflow=this._prevHtmlOverflow||"",n&&(n.style.paddingRight=this._prevBodyPaddingRight||"")}_bind(){this._onCloseClick=()=>this.requestClose("button"),this._onBackdropClick=()=>{this.mode==="fixed"&&this.options.closeOnBackdrop!==!1&&this.requestClose("backdrop")},this._onSettingsClick=()=>{this.onOpenSettings&&this.onOpenSettings()},this._onModeClick=()=>this.toggleMode(),this._onDownloadClick=()=>{this.downloadBtn.disabled||this.onDownload()},this._onCancelClick=()=>this.requestClose("cancel"),this.closeBtn.addEventListener("click",this._onCloseClick),this.settingsBtn.addEventListener("click",this._onSettingsClick),this.backdrop.addEventListener("click",this._onBackdropClick),this.modeBtn.addEventListener("click",this._onModeClick),this.downloadBtn.addEventListener("click",this._onDownloadClick),this.cancelBtn.addEventListener("click",this._onCancelClick),document.addEventListener("keydown",this._handleKeyDown,!0)}_handleKeyDown(e){if(this.destroyed)return;if(e.key==="Escape"){if(e.isComposing)return;e.preventDefault(),e.stopPropagation(),this.requestClose("escape");return}if(e.key==="Tab"){this._trapFocus(e);return}let n=typeof e.composedPath=="function"?e.composedPath():[],r=n[0]instanceof Element?n[0]:e.target,i=r instanceof HTMLElement&&(r.tagName==="INPUT"||r.tagName==="TEXTAREA"||r.tagName==="SELECT"||r.isContentEditable);if((e.key==="f"||e.key==="F")&&!i&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault(),e.stopPropagation(),this.toggleMode();return}!i&&typeof this.onKeyDown=="function"&&this.onKeyDown(e,r)&&(e.preventDefault(),e.stopPropagation())}_trapFocus(e){let n=[...this.dialog.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(o=>!o.closest("[hidden]")&&o.getClientRects().length>0);if(!n.length){e.preventDefault(),this.dialog.focus({preventScroll:!0});return}let r=this.shadowRoot.activeElement,i=n.indexOf(r);e.shiftKey?i<=0&&(e.preventDefault(),n[n.length-1].focus()):(i===-1||i===n.length-1)&&(e.preventDefault(),n[0].focus())}requestClose(e="close"){this.destroyed||this.onClose(e)}setRendererKeyHandler(e){this.onKeyDown=typeof e=="function"?e:null}_showState(e){this.root.dataset.state=e,this.loadingEl.hidden=e!=="loading",this.errorEl.hidden=e!=="error",this.contentEl.hidden=e!=="content"}setHeaderInfo({title:e,format:n,sizeText:r=""}={}){n&&(this.iconEl.className=`ap-file-icon ap-tone-${n.tone||"slate"}`,this.iconEl.textContent=n.short||"FILE",this.typeEl.textContent=n.label||"",this.typeEl.hidden=!n.label),e!==void 0&&(this.titleEl.textContent=e||"附件预览",this.titleEl.title=e||""),this.sizeEl.textContent=r||"",this.sizeEl.hidden=!r,this.dotEl.hidden=!r||!this.typeEl.textContent}setSaveName(e){let n=e||"—";this.saveNameEl.textContent=n,this.saveNameEl.title=e||"",this._syncDownloadTitle()}_syncDownloadTitle(){this.downloadBtn.disabled?this.downloadBtn.title="附件准备完成后即可下载":this.downloadBtn.title=`下载附件：${this.saveNameEl.textContent}`}setDownloadState(e,n="下载附件"){this.downloadBtn.disabled=!e,this.downloadLabelEl.textContent=n,this._syncDownloadTitle()}setLoading({title:e="正在获取附件…",detail:n="",progress:r=null,indeterminate:i=!1,showCancel:o=!0}={}){this._showState("loading"),this.loadingTitleEl.textContent=e,this.loadingDetailEl.textContent=n||"";let a=i||typeof r=="number";this.progressEl.hidden=!a,i||typeof r!="number"?(this.progressEl.classList.add("ap-indeterminate"),this.progressBarEl.style.width=""):(this.progressEl.classList.remove("ap-indeterminate"),this.progressBarEl.style.width=`${Math.max(0,Math.min(100,Math.round(r*100)))}%`),this.cancelBtn.hidden=!o}setError({title:e="预览失败",message:n="",detail:r="",actions:i=[]}={}){this._showState("error"),this.errorTitleEl.textContent=e,this.errorMessageEl.textContent=n,r?(this.errorDetailEl.textContent=r,this.errorDetailEl.hidden=!1):(this.errorDetailEl.textContent="",this.errorDetailEl.hidden=!0),Fe(this.errorActionsEl);for(let o of i){if(!o||!o.label)continue;let a=x("button",{type:"button",class:`ap-btn ap-btn-${o.kind||"secondary"}`,onclick:()=>o.onClick?.()},o.icon?Z(o.icon,15):null,o.label);this.errorActionsEl.appendChild(a)}this.errorActionsEl.hidden=!this.errorActionsEl.childElementCount}setContent(e){Fe(this.contentEl),e&&this.contentEl.appendChild(e),this._showState("content")}setMode(e){e!=="fixed"&&e!=="fullscreen"||this.mode!==e&&(this.mode=e,this.root.dataset.mode=e,this._setModeUi(e))}_setModeUi(e){Fe(this.modeIconEl),this.modeIconEl.appendChild(Z(e==="fixed"?"expand":"compress",16));let n=e==="fixed";this.modeLabelEl.textContent=n?"全屏":"退出全屏",this.modeBtn.title=n?"全屏显示 (F)":"退出全屏 (F)",this.modeBtn.setAttribute("aria-label",n?"切换到全屏弹窗":"切换回居中弹窗")}toggleMode(){this.setMode(this.mode==="fixed"?"fullscreen":"fixed")}showToast(e){!e||this.destroyed||(this.toastTextEl.textContent=e,this.toastEl.classList.add("ap-show"),this.toastTimer&&clearTimeout(this.toastTimer),this.toastTimer=setTimeout(()=>{this.toastEl.classList.remove("ap-show"),this.toastTimer=null},2800))}focusDialog(){this.destroyed||this.dialog.focus({preventScroll:!0})}destroy(){if(this.destroyed)return;this.destroyed=!0,this.toastTimer&&clearTimeout(this.toastTimer),document.removeEventListener("keydown",this._handleKeyDown,!0),this.closeBtn.removeEventListener("click",this._onCloseClick),this.settingsBtn.removeEventListener("click",this._onSettingsClick),this.backdrop.removeEventListener("click",this._onBackdropClick),this.modeBtn.removeEventListener("click",this._onModeClick),this.downloadBtn.removeEventListener("click",this._onDownloadClick),this.cancelBtn.removeEventListener("click",this._onCancelClick),this._unlockScroll(),this.host.parentNode&&this.host.parentNode.removeChild(this.host);let e=this.previousFocus;if(e&&e.isConnected&&typeof e.focus=="function")try{e.focus({preventScroll:!0})}catch{}}};var Co="__WEB_ATTACHMENT_PREVIEW_DEPS__";function Ll(){let t=[];try{typeof globalThis<"u"&&globalThis&&t.push(globalThis)}catch{}try{typeof window<"u"&&window&&!t.includes(window)&&t.push(window)}catch{}try{typeof self<"u"&&self&&!t.includes(self)&&t.push(self)}catch{}return t}function Bt(){for(let t of Ll())try{if(t[Co])return t[Co]}catch{}return null}function Be(t,e){let n=Bt(),r=n&&n[t];if(!r){let i=new Error(`${e||"远程"}依赖尚未加载：请检查脚本管理器的 @require 网络连接（jsDelivr / GitHub）后刷新页面重试，或改用完整离线版脚本 attachment-preview.user.js。`);throw i.code="WAP_REQUIRE_DEP_MISSING",i}return r}function Nn(t){let e=function(){};return new Proxy(e,{get(n,r){if(r==="then")return;let i=t(),o=i[r];return typeof o=="function"?o.bind(i):o},apply(n,r,i){let o=t();return typeof o=="function"?o.apply(r,i):void 0}})}function On(t){return new Proxy({},{get(e,n){if(n==="then")return;let r=t(),i=r?.[n];return typeof i=="function"?i.bind(r):i}})}var Ql=Bt()?.pdf,Ur=Ql?.pdfjsLib||Nn(()=>Be("pdf","PDF 渲染").pdfjsLib);var Nl=Bt()?.pdf,$r=Nl?.pdfjsWorker||Nn(()=>Be("pdf","PDF 渲染").pdfjsWorker);var zn=Bt()?.pdf,Eo=zn&&zn.CMAPS||{},So=zn&&zn.STANDARD_FONTS||{};var Hr=new Map;async function Ol(t){let e=atob(t),n=new Uint8Array(e.length);for(let i=0;i<e.length;i+=1)n[i]=e.charCodeAt(i);if(typeof DecompressionStream!="function")throw new Error("当前浏览器不支持解压内嵌的 PDF 字体资源");let r=new Blob([n]).stream().pipeThrough(new DecompressionStream("gzip"));return new Uint8Array(await new Response(r).arrayBuffer())}function Io(t,e){if(!Object.prototype.hasOwnProperty.call(t,e))return Promise.resolve(null);Hr.has(t)||Hr.set(t,new Map);let n=Hr.get(t);return n.has(e)||n.set(e,Ol(t[e]).catch(()=>null)),n.get(e)}function ko(t){let e=String(t||"").endsWith(".bcmap")?String(t):`${t}.bcmap`;return Io(Eo,e)}function vo(t){return Io(So,String(t||""))}function at(t){if(!t||!t.length)return"";if(t.length>=2){if(t[0]===255&&t[1]===254)try{return new TextDecoder("utf-16le").decode(t.subarray(2)).replace(/^\uFEFF/,"")}catch{}if(t[0]===254&&t[1]===255)try{return new TextDecoder("utf-16be").decode(t.subarray(2)).replace(/^\uFEFF/,"")}catch{}}try{return new TextDecoder("utf-8",{fatal:!0}).decode(t).replace(/^\uFEFF/,"")}catch{try{return new TextDecoder("gb18030").decode(t).replace(/^\uFEFF/,"")}catch{return new TextDecoder("utf-8").decode(t).replace(/^\uFEFF/,"")}}}function $e(t){let e=Number(t)||0;if(e<1024)return`${e} B`;let n=["KB","MB","GB","TB"],r=e/1024,i=0;for(;r>=1024&&i<n.length-1;)r/=1024,i+=1;let o=r>=100?0:r>=10?1:2;return`${r.toFixed(o)} ${n[i]}`}function Ee(t){let e=Number(t)||0;try{return e.toLocaleString("zh-CN")}catch{return String(e)}}var Fo=[.4,.5,.67,.8,.9,1,1.15,1.3,1.5,1.75,2,2.5,3,4],Wr=.4,Gr=4,Po={width:595.28,height:841.89},Un=8192,Bo=!1;function zl(){if(!Bo){Bo=!0;try{$r?.WorkerMessageHandler&&(globalThis.pdfjsWorker=$r)}catch(t){console.warn("[AttachmentPreview] Failed to initialise PDF worker:",t)}}}var jr=class{async fetch({name:e}){let n=await ko(e);if(!n)throw new Error(`缺少 CMap 资源：${e}`);return{cMapData:n,compressionType:Ur.CMapCompressionType?.BINARY??1}}},Yr=class{async fetch({filename:e}){let n=await vo(e);if(!n)throw new Error(`缺少标准字体资源：${e}`);return{data:n}}};function ln(t,e,n,r=""){let i=x("button",{type:"button",class:`ap-icon-btn${r?` ${r}`:""}`,title:e,"aria-label":e,onclick:n});return i.appendChild(Z(t,17)),i}async function $n({bytes:t,container:e,pdfMode:n}){zl();let r=!1,i=null,o=null,a=0,s=n==="single",c=s?"single":"continuous",l=1,f=1,u=1,p=1,h=!1,m=null,d=null,A=0,y=-1,C=-1,w=0,k=new Map,F=new Map,I=[0,0],S=[0,0],P=x("input",{type:"text",inputmode:"numeric",class:"ap-page-input",value:"1","aria-label":"当前页码",autocomplete:"off",spellcheck:"false"}),v=x("span",{class:"ap-page-total"},"/ 1"),D=ln("chevron-left","上一页 (←)",()=>Y(l-1)),T=ln("chevron-right","下一页 (→)",()=>Y(l+1)),R=ln("zoom-out","缩小 (-)",()=>V(-1),"ap-pdf-zoom-out"),b=ln("zoom-in","放大 (+)",()=>V(1),"ap-pdf-zoom-in"),E=ln("fit","适应宽度 (0)",()=>ge(),"ap-pdf-fit-btn"),B=x("button",{type:"button",class:"ap-zoom-label",title:"重置为适应宽度","aria-label":"当前缩放比例，点击重置为适应宽度",onclick:()=>ge()},"100%"),Q=x("button",{type:"button",class:`ap-mode-seg${s?"":" ap-active"}`,title:"连续多页显示","aria-label":"连续多页显示","aria-pressed":s?"false":"true",onclick:()=>j("continuous")},"连续"),G=x("button",{type:"button",class:`ap-mode-seg${s?" ap-active":""}`,title:"单页显示","aria-label":"单页显示","aria-pressed":s?"true":"false",onclick:()=>j("single")},"单页"),L=x("div",{class:"ap-mode-switch",role:"group","aria-label":"PDF 显示模式"},Q,G),z=x("span",{class:"ap-tb-hint"},s?"← → 翻页 · 单页模式":"← → 翻页 · 滚轮连续浏览"),H=x("div",{class:"ap-toolbar ap-pdf-toolbar"},x("div",{class:"ap-tb-group"},D,x("div",{class:"ap-page-indicator"},P,v),T),x("div",{class:"ap-tb-group ap-pdf-actions"},z,L,R,B,b,E)),J=x("div",{class:"ap-pdf-pages"}),q=x("div",{class:"ap-pdf-scroll",tabindex:"0","aria-label":"PDF 页面列表"},J),te=x("span",{class:"ap-mini-spinner"}),oe=x("span",null,""),K=x("div",{class:"ap-viewer-pill"},te,oe);K.hidden=!0;let re=x("div",{class:"ap-viewer ap-pdf","data-pdf-mode":c},H,q,K);e.appendChild(re);let he=(O,U=!0)=>{K.hidden=!1,te.hidden=!U,oe.textContent=O},ae=()=>{K.hidden=!0},xe=(O,U)=>{r||U?.name!=="RenderingCancelledException"&&(console.warn(`[AttachmentPreview] PDF page ${O} render failed:`,U),he(`第 ${O} 页渲染失败`,!1))};function ke(){let O=c==="continuous";Q.classList.toggle("ap-active",O),Q.setAttribute("aria-pressed",O?"true":"false"),G.classList.toggle("ap-active",!O),G.setAttribute("aria-pressed",O?"false":"true"),re.dataset.pdfMode=c,z.textContent=O?"← → 翻页 · 滚轮连续浏览":"← → 翻页 · 单页模式"}function ve(){D.disabled=l<=1,T.disabled=l>=a,R.disabled=f<=Wr+.001,b.disabled=f>=Gr-.001}function se(O=!1){ve();let U=P.getRootNode();(!(U&&U.activeElement===P)||O)&&(P.value=String(l))}function le(O){return F.has(O)||F.set(O,o.getPage(O).catch(U=>{throw F.delete(O),U})),F.get(O)}async function X(O){let U=k.get(O);if(U.baseViewport){if(!U.pageObj)try{U.pageObj=await le(O)}catch{}return U.baseViewport}let ue=await le(O);U.pageObj=ue;let de=ue.getViewport({scale:1});return U.baseViewport={width:de.width,height:de.height},U.baseViewport}function W(){for(let O of k.values())if(O.seq+=1,O.renderTask){try{O.renderTask.cancel()}catch{}O.renderTask=null}}function ne(O){if(O.seq+=1,O.renderTask){try{O.renderTask.cancel()}catch{}O.renderTask=null}(O.canvas.width>0||O.canvas.height>0)&&(O.canvas.width=0,O.canvas.height=0),O.renderedScale=null,O.wrapper.classList.remove("ap-rendered")}function pe(){let O=getComputedStyle(q),U=(parseFloat(O.paddingLeft)||0)+(parseFloat(O.paddingRight)||0),ue=Math.max(120,q.clientWidth-U),de=k.get(1)?.baseViewport||Po;return ue/de.width}function me(){u=pe(),p=Math.max(.02,u*f),B.textContent=`${Math.round(p*100)}%`;let O=k.get(1)?.baseViewport||Po;for(let U of k.values()){let ue=U.baseViewport||O,de=Math.max(1,Math.round(ue.width*p)),Ce=Math.max(1,Math.round(ue.height*p));U.cssW=de,U.cssH=Ce,U.wrapper.style.width=`${de}px`,U.wrapper.style.height=`${Ce}px`,U.canvas.style.width=`${de}px`,U.canvas.style.height=`${Ce}px`}}function De(){let O=q.getBoundingClientRect();I=[0],S=[0];for(let U=1;U<=a;U+=1){let ue=k.get(U);if(!ue){I[U]=0,S[U]=0;continue}let de=ue.wrapper.getBoundingClientRect(),Ce=de.top-O.top+q.scrollTop;I[U]=Ce,S[U]=Ce+de.height}}function _e(){for(let O of k.values())O.wrapper.classList.toggle("ap-page-current",O.num===l)}function We(O){if(c!=="continuous")return;let U=I[O];Number.isFinite(U)&&(q.scrollTop=Math.max(0,U-12))}function Le(){if(c!=="continuous")return l;let O=q.scrollTop,U=O+Math.min(140,q.clientHeight*.25);for(let Ce=1;Ce<=a;Ce+=1)if(U>=I[Ce]-.5&&U<=S[Ce]+.5)return Ce;let ue=l,de=1/0;for(let Ce=1;Ce<=a;Ce+=1){let ut=Math.abs(I[Ce]-O);ut<de&&(de=ut,ue=Ce)}return ue}async function pt(O){if(r||!o)return;let U=k.get(O);if(!U||U.renderedScale!==null&&Math.abs(U.renderedScale-p)<8e-4&&U.canvas.width>0)return;let ue=U.seq+=1;if(U.renderTask){try{U.renderTask.cancel()}catch{}U.renderTask=null}let de,Ce;try{de=await X(O),Ce=U.pageObj||await le(O)}catch(Fn){!r&&ue===U.seq&&xe(O,Fn);return}if(r||ue!==U.seq)return;let ut=Math.max(1,Math.round(de.width*p)),zt=Math.max(1,Math.round(de.height*p));(U.cssW!==ut||U.cssH!==zt)&&(U.cssW=ut,U.cssH=zt,U.wrapper.style.width=`${ut}px`,U.wrapper.style.height=`${zt}px`,U.canvas.style.width=`${ut}px`,U.canvas.style.height=`${zt}px`,c==="continuous"&&h&&O!==1&&De());let rn=Math.min(Math.max(window.devicePixelRatio||1,1),2),Ft=de.width*p*rn,on=de.height*p*rn,nt=1;Ft>Un&&(nt=Math.min(nt,Un/Ft)),on>Un&&(nt=Math.min(nt,Un/on)),nt=Math.max(nt,.2);let Ue=Ce.getViewport({scale:p*rn*nt}),Ge=U.canvas;Ge.width=Math.max(1,Math.round(Ue.width)),Ge.height=Math.max(1,Math.round(Ue.height));let Qe=Ge.getContext("2d",{alpha:!1});if(!Qe)return;Qe.save(),Qe.fillStyle="#ffffff",Qe.fillRect(0,0,Ge.width,Ge.height),Qe.restore(),w+=1,he(`正在渲染第 ${O} 页…`);let it=Ce.render({canvasContext:Qe,viewport:Ue});U.renderTask=it;try{await it.promise}catch(Fn){if(Fn?.name==="RenderingCancelledException"||r||ue!==U.seq)return;throw Fn}finally{U.renderTask===it&&(U.renderTask=null),w=Math.max(0,w-1),w===0&&!r&&ae()}r||ue!==U.seq||(U.renderedScale=p,U.wrapper.classList.add("ap-rendered"),w===0&&ae())}function Ot(O){pt(O).catch(U=>xe(O,U))}function Cr(){r||!h||(_e(),se(),Ot(l))}function g(){if(r||!o||!h)return;if(c==="single"){Cr();return}let O=q.scrollTop,U=q.clientHeight,ue=Math.max(480,U*.75),de=ue+1800,Ce=O-ue,ut=O+U+ue,zt=O-de,rn=O+U+de,Ft=l,on=O+Math.min(140,U*.25),nt=!1;for(let Ue=1;Ue<=a;Ue+=1){let Ge=k.get(Ue);if(!Ge)continue;let Qe=I[Ue],it=S[Ue];it>=Ce&&Qe<=ut?Ot(Ue):(it<zt||Qe>rn)&&(Ge.canvas.width>0||Ge.renderTask)&&ne(Ge),!nt&&on>=Qe-.5&&on<=it+.5&&(Ft=Ue,nt=!0)}if(!nt){let Ue=l,Ge=1/0;for(let Qe=1;Qe<=a;Qe+=1){let it=Math.abs(I[Qe]-O);it<Ge&&(Ge=it,Ue=Qe)}Ft=Ue}Ft!==l&&(l=Ft,se())}function _(O=!0){r||(W(),me(),h&&(c==="continuous"?(De(),O&&We(l),g()):(q.scrollTop=0,q.scrollLeft=0,g()),se()))}function j(O){r||O!=="continuous"&&O!=="single"||O===c||(c==="continuous"&&h&&(l=Le()),c=O,ke(),c==="single"?(_e(),W(),me(),q.scrollTop=0,q.scrollLeft=0,se(!0),g()):(W(),me(),h&&(De(),We(l),g()),se(!0)))}function Y(O){if(!o||r)return;let U=Math.max(1,Math.min(a,Math.round(Number(O)||1)));l=U,P.value=String(U),se(!0),c==="single"?(q.scrollTop=0,q.scrollLeft=0,_e(),h&&Ot(U)):h&&(We(U),g())}function ee(O){let U=l;f=Math.max(Wr,Math.min(Gr,O)),l=U,se(!0),_(!0)}function V(O){if(O>0){let ue=Fo.find(de=>de>f+.001)??Gr;ee(ue)}else{let ue=[...Fo].reverse().find(de=>de<f-.001)??Wr;ee(ue)}}function ge(){f=1,_(!0),c==="single"&&(q.scrollTop=0,q.scrollLeft=0)}function Se(){r||!h||c!=="continuous"||A||(A=requestAnimationFrame(()=>{A=0,!(r||!h||c!=="continuous")&&g()}))}q.addEventListener("scroll",Se,{passive:!0}),P.addEventListener("keydown",O=>{O.key==="Enter"?(O.preventDefault(),O.stopPropagation(),Y(Number(P.value)),P.select()):O.key==="Escape"&&(P.value=String(l),P.blur())}),P.addEventListener("focus",()=>P.select()),P.addEventListener("blur",()=>{P.value=String(l)});try{let O=new Uint8Array(t.byteLength);if(O.set(t),i=Ur.getDocument({data:O,CMapReaderFactory:jr,StandardFontDataFactory:Yr,useWorkerFetch:!1,isEvalSupported:!1,verbosity:0}),o=await i.promise,r)return{destroy(){},handleKeyDown:()=>!1,onShow(){}};if(a=o.numPages||0,!a)throw new Error("该 PDF 文件中没有可显示的页面。");v.textContent=`/ ${Ee(a)}`,P.setAttribute("aria-label",`当前页码，共 ${a} 页`);for(let U=1;U<=a;U+=1){let ue=x("div",{class:"ap-pdf-page","data-page":String(U),"data-placeholder":`第 ${U} 页`}),de=x("canvas",{class:"ap-pdf-canvas","aria-label":`PDF 第 ${U} 页`});ue.appendChild(de),J.appendChild(ue),k.set(U,{num:U,wrapper:ue,canvas:de,baseViewport:null,pageObj:null,cssW:0,cssH:0,renderedScale:null,renderTask:null,seq:0})}try{await X(1)}catch{}if(r)return{destroy(){},handleKeyDown:()=>!1,onShow(){}};me(),ke(),c==="single"&&_e(),se(!0),ve()}catch(O){try{i?.destroy()}catch{}if(r)return{destroy(){},handleKeyDown:()=>!1,onShow(){}};throw O?.name==="PasswordException"?new Error("此 PDF 已加密，需要输入密码才能打开。请下载后使用 PDF 阅读器查看。",{cause:O}):O?.name==="InvalidPDFException"?new Error("无法解析该 PDF 文件，文件可能已损坏或不是有效的 PDF 文档。",{cause:O}):O?.message&&/^(此 PDF|该 PDF|无法解析)/.test(O.message)?O:new Error(`PDF 解析失败：${O?.message||"文件可能已损坏"}`,{cause:O})}typeof ResizeObserver=="function"&&(m=new ResizeObserver(()=>{if(r||!h)return;let O=q.clientWidth,U=q.clientHeight;Math.abs(O-y)<2&&Math.abs(U-C)<2||(y=O,C=U,d&&clearTimeout(d),d=setTimeout(()=>{d=null,r||_(!!h)},70))}),m.observe(q));function ye(){r||(y=q.clientWidth,C=q.clientHeight,h?_(!0):(h=!0,_(!1),g()))}function Er(O){if(r||O.ctrlKey||O.metaKey||O.altKey)return!1;let U=O.key;return U==="ArrowLeft"||U==="PageUp"?(l>1&&Y(l-1),!0):U==="ArrowRight"||U==="PageDown"?(l<a&&Y(l+1),!0):U==="Home"?(Y(1),!0):U==="End"?(Y(a),!0):U==="+"||U==="="?(V(1),!0):U==="-"||U==="_"?(V(-1),!0):U==="0"?(ge(),!0):!1}return{handleKeyDown:Er,onShow:ye,destroy(){if(!r){r=!0,q.removeEventListener("scroll",Se),A&&cancelAnimationFrame(A),d&&clearTimeout(d),m?.disconnect(),W();try{i?.destroy()}catch{}o=null,F.clear(),k.clear()}}}}function To(...t){return Be("office","Office 渲染").renderDocxPreview(...t)}var Mo=On(()=>Be("office","Office 渲染").mammoth);var Ul={className:"docx",inWrapper:!0,breakPages:!0,ignoreWidth:!1,ignoreHeight:!1,ignoreFonts:!1,useBase64URL:!0,renderHeaders:!0,renderFooters:!0,renderFootnotes:!0,renderEndnotes:!0,renderChanges:!0,renderComments:!1,trimXmlDeclaration:!0,ignoreLastRenderedPageBreak:!1,hideWrapperOnPrint:!0,debug:!1,experimental:!1},$l=new Set(["H1","H2","H3","H4","H5","H6","P","DIV","SPAN","STRONG","B","EM","I","U","S","STRIKE","DEL","INS","SUB","SUP","BR","HR","UL","OL","LI","TABLE","THEAD","TBODY","TFOOT","TR","TH","TD","BLOCKQUOTE","PRE","CODE","A","IMG","FIGURE","FIGCAPTION","DL","DT","DD","MARK","SMALL"]),Hl=new Set(["SCRIPT","STYLE","IFRAME","FRAME","FRAMESET","OBJECT","EMBED","APPLET","LINK","META","BASE","FORM","INPUT","BUTTON","TEXTAREA","SELECT","OPTION","SVG","MATH","VIDEO","AUDIO","CANVAS","TEMPLATE","NOSCRIPT"]),Wl=["p[style-name='Title'] => h1:fresh","p[style-name='Subtitle'] => p.ap-doc-subtitle:fresh","p[style-name='标题'] => h1:fresh","p[style-name='副标题'] => p.ap-doc-subtitle:fresh","p[style-name='标题 1'] => h1:fresh","p[style-name='标题 2'] => h2:fresh","p[style-name='标题 3'] => h3:fresh","p[style-name='标题 4'] => h4:fresh"];function Ro(t,e){let n=String(t||"").trim();if(!n)return"";let r=n.replace(/[\u0000-\u0020\u007f]+/g,""),i=/^([a-z][a-z0-9+.-]*):/i.exec(r);if(!i)return"";let o=`${i[1].toLowerCase()}:`;return e==="link"?["http:","https:","mailto:"].includes(o)?n:"":o==="data:"?/^data:image\/(?:png|jpe?g|gif|webp|bmp);/i.test(n)?n:"":o==="http:"||o==="https:"||o==="blob:"?n:""}function Gl(t){let e=document.createElement("template");e.innerHTML=String(t||"");let n=document.createDocumentFragment(),r=(i,o)=>{for(let a of[...i.childNodes]){if(a.nodeType===Node.TEXT_NODE){o.appendChild(document.createTextNode(a.nodeValue||""));continue}if(a.nodeType!==Node.ELEMENT_NODE)continue;let s=a.tagName.toUpperCase();if(Hl.has(s))continue;if(!$l.has(s)){r(a,o);continue}let c=document.createElement(s.toLowerCase());for(let l of[...a.attributes]){let f=l.name.toLowerCase(),u=l.value;if(f==="href"&&s==="A"){let p=Ro(u,"link");p&&(c.setAttribute("href",p),c.setAttribute("target","_blank"),c.setAttribute("rel","noopener noreferrer"),c.setAttribute("title",u))}else if(f==="src"&&s==="IMG"){let p=Ro(u,"image");p&&(c.setAttribute("src",p),c.setAttribute("loading","lazy"),c.setAttribute("referrerpolicy","no-referrer"))}else f==="alt"||f==="title"?c.setAttribute(f,u):(f==="colspan"||f==="rowspan")&&(s==="TD"||s==="TH")?/^\d{1,3}$/.test(u.trim())&&c.setAttribute(f,u.trim()):f==="start"&&s==="OL"&&/^-?\d{1,6}$/.test(u.trim())&&c.setAttribute("start",u.trim())}if(s==="A"&&!c.hasAttribute("href")){r(a,o);continue}r(a,c),o.appendChild(c)}};return r(e.content,n),n}function jl(t){let e=t.indexOf(",");if(e===-1)throw new Error("invalid data uri");let n=t.slice(5,e),r=(n.split(";")[0]||"image/png").trim(),i=t.slice(e+1);if(/;base64/i.test(n)){let o=atob(i.replace(/\s+/g,"")),a=new Uint8Array(o.length);for(let s=0;s<o.length;s+=1)a[s]=o.charCodeAt(s);return new Blob([a],{type:r})}return new Blob([decodeURIComponent(i)],{type:r})}function Do(t){return t?t.textContent.trim().length>0?!0:!!t.querySelector("img, table, svg, hr"):!1}function Yl(t,e){let n=[...t.querySelectorAll("style")];if(!n.length)return;let r=n.map(a=>a.textContent||"").join(`
`),i=e.getRootNode?.(),o=i&&i.nodeType===Node.DOCUMENT_FRAGMENT_NODE&&"adoptedStyleSheets"in i&&typeof CSSStyleSheet=="function";if(!(!r||!o))try{let a=new CSSStyleSheet;a.replaceSync(r),i.adoptedStyleSheets=[...i.adoptedStyleSheets,a],t.replaceChildren()}catch{}}async function ql(t,e){let n=x("div",{class:"ap-viewer ap-docx-viewer ap-docx-rich"}),r=x("div",{class:"ap-docx-scroll ap-docx-rich-scroll"}),i=x("div",{class:"ap-docx-pages"}),o=x("div",{class:"ap-docx-style-host","aria-hidden":"true"});r.appendChild(i),n.append(r,o),e.appendChild(n);try{let a=t.buffer.slice(t.byteOffset,t.byteOffset+t.byteLength);if(await To(a,i,o,Ul),!i.querySelector("section.docx, .docx-wrapper .docx")||!Do(i))throw new Error("docx-preview returned no visible content");return Yl(o,e),n}catch(a){throw n.remove(),a}}async function Xl(t,e){let n;try{let l=t.buffer.slice(t.byteOffset,t.byteOffset+t.byteLength);n=await Mo.convertToHtml({arrayBuffer:l},{styleMap:Wl,includeDefaultStyleMap:!0})}catch(l){throw new Error("无法解析该 Word 文档，文件可能已损坏或不是有效的 .docx 文件。",{cause:l})}let r=Gl(n?.value||""),i=x("article",{class:"ap-paper ap-docx ap-docx-fallback"});i.appendChild(r);let o=[],a=[...i.querySelectorAll('img[src^="data:"]')];for(let l of a){let f=l.getAttribute("src");try{let u=jl(f),p=URL.createObjectURL(u);o.push(p),l.setAttribute("src",p)}catch{}}Do(i)||i.appendChild(x("div",{class:"ap-empty"},x("div",{class:"ap-empty-title"},"文档中没有可显示的内容"),x("div",null,"该 Word 文档不包含可预览的文本、表格或图片。")));let s=x("div",{class:"ap-docx-scroll"},i),c=x("div",{class:"ap-viewer ap-docx-viewer"},s);return e.appendChild(c),{root:c,destroy(){for(let l of o)URL.revokeObjectURL(l)}}}async function _o({bytes:t,container:e}){let n=null,r=null;try{r=await ql(t,e)}catch(i){n=i,console.warn("[AttachmentPreview] High-fidelity DOCX renderer failed, falling back to mammoth:",i)}if(r)return{destroy(){}};try{let i=await Xl(t,e);return{destroy(){i.destroy()}}}catch(i){throw new Error("无法解析该 Word 文档，文件可能已损坏或不是有效的 .docx 文件。",{cause:n||i})}}function qr(...t){return Be("office","Office 渲染").XLSX.read(...t)}var Ht=On(()=>Be("office","Office 渲染").XLSX.utils);var No=300,Jl=40,Lo=No+20;function Qo(t){if(!t)return"";let e;try{e=Ht.format_cell(t)}catch{e=t.v}return e==null?"":String(e).replace(/\r\n?/g,`
`).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"")}function Vl(t,e){let n=t["!ref"];if(!n)return{node:null,empty:!0};let r,i;try{r=Ht.decode_range(n),i=t["!fullref"]?Ht.decode_range(t["!fullref"]):r}catch{return{node:null,empty:!0}}let o=r.s.r,a=r.s.c,s=Math.min(r.e.r,o+No-1),c=Math.min(r.e.c,a+Jl-1),l=Math.max(0,s-o+1),f=Math.max(0,c-a+1),u=Math.max(l,i.e.r-i.s.r+1),p=Math.max(f,i.e.c-i.s.c+1),h=u>l||p>f;if(!l||!f)return{node:null,empty:!0};let m=new Map,d=new Set,A=!1;for(let D of Array.isArray(t["!merges"])?t["!merges"]:[]){if(!D||!D.s||!D.e||D.s.r<o||D.s.c<a)continue;let T=Math.max(D.s.r,o),R=Math.max(D.s.c,a),b=Math.min(D.e.r,s),E=Math.min(D.e.c,c);if(T>b||R>E)continue;let B=b-T+1,Q=E-R+1;if(!(B===1&&Q===1)){m.set(`${T}:${R}`,{rowspan:B,colspan:Q});for(let G=T;G<=b;G+=1)for(let L=R;L<=E;L+=1)(G!==T||L!==R)&&d.add(`${G}:${L}`);T===o&&B>1&&(A=!0)}}let y=Array.isArray(t["!cols"])?t["!cols"]:[],C=[],w=0,k=Math.min(s,o+79);for(let D=a;D<=c;D+=1){let T=y[D]||{},R=0;if(Number.isFinite(T.wpx)&&T.wpx>0?R=T.wpx:Number.isFinite(T.wch)&&T.wch>0?R=T.wch*7.2+18:Number.isFinite(T.width)&&T.width>0&&(R=T.width*7.2+18),!R){let b=0;for(let E=o;E<=k;E+=1){let B=`${E}:${D}`;if(d.has(B)||m.has(B))continue;let Q=Qo(t[Ht.encode_cell({r:E,c:D})]);if(Q)for(let G of Q.split(`
`)){let L=0;for(let z of G){let H=z.codePointAt(0);L+=H>11903&&H<65519?2:1}L>b&&(b=L)}}R=Math.max(76,Math.min(340,b*6.9+24))}R=Math.max(56,Math.min(400,Math.round(R))),C.push(R),w+=R}let F=x("table",{class:"ap-sheet-table",role:"grid","aria-label":e});F.style.width=w<=1e3?"100%":`${w}px`;let I=document.createElement("colgroup");for(let D of C){let T=document.createElement("col");T.style.width=`${D}px`,I.appendChild(T)}F.appendChild(I);let S=document.createElement("tbody"),P=!A,v=!1;for(let D=o;D<=s;D+=1){let T=document.createElement("tr");D===o&&P&&(T.className="ap-sheet-head");for(let R=a;R<=c;R+=1){let b=`${D}:${R}`;if(d.has(b))continue;let E=document.createElement("td"),B=m.get(b);B&&(B.colspan>1&&(E.colSpan=B.colspan),B.rowspan>1&&(E.rowSpan=B.rowspan));let Q=t[Ht.encode_cell({r:D,c:R})],G=Qo(Q);G.trim()&&(v=!0),E.textContent=G,Q&&(Q.t==="n"?E.classList.add("ap-cell-num"):Q.t==="b"?E.classList.add("ap-cell-center"):Q.t==="e"&&E.classList.add("ap-cell-error")),T.appendChild(E)}S.appendChild(T)}return F.appendChild(S),v?{node:F,empty:!1,shownRows:l,shownCols:f,totalRows:u,totalCols:p,truncated:h}:{node:null,empty:!0}}async function Oo({bytes:t,format:e,container:n}){let r;try{if(e.kind==="csv"){let d=at(t),A={type:"string",raw:!0,sheetRows:Lo};e.ext==="tsv"&&(A.FS="	"),r=qr(d,A)}else r=qr(t,{type:"array",sheetRows:Lo,cellDates:!1,cellNF:!0,cellText:!0,cellStyles:!1,bookVBA:!1})}catch(d){throw new Error("无法解析该表格文件，文件可能已损坏、已加密或格式不受支持。",{cause:d})}let i=Array.isArray(r?.SheetNames)?r.SheetNames:[];if(!i.length)throw new Error("表格文件中没有可预览的工作表。");let o=x("div",{class:"ap-sheet-tabs",role:"tablist","aria-label":"工作表列表"}),a=x("div",{class:"ap-sheet-info"}),s=x("div",{class:"ap-toolbar ap-sheet-bar"},o,a),c=x("div",{class:"ap-viewer-notice",hidden:!0}),l=x("div",{class:"ap-sheet-scroll",tabindex:"0"}),f=x("div",{class:"ap-sheet-body"},c,l),u=x("div",{class:"ap-viewer ap-sheet"},s,f);n.appendChild(u);let p=0,h=[],m=d=>{if(d<0||d>=i.length)return;p=d,h.forEach((w,k)=>{let F=k===d;w.classList.toggle("ap-active",F),w.setAttribute("aria-selected",F?"true":"false"),w.tabIndex=F?0:-1});let A=h[d];A&&typeof A.scrollIntoView=="function"&&A.scrollIntoView({block:"nearest",inline:"nearest"});let y=i[d],C=r.Sheets[y];Fe(l),l.scrollTop=0,l.scrollLeft=0;e:{if(!C)break e;let w=Vl(C,y);if(w.empty||!w.node)break e;l.appendChild(w.node),a.textContent=`${w.shownRows} 行 × ${w.shownCols} 列${i.length>1?` · 共 ${i.length} 个工作表`:""}`,w.truncated?(c.textContent=`表格较大，仅预览前 ${w.shownRows} 行、前 ${w.shownCols} 列（完整范围约 ${w.totalRows} 行 × ${w.totalCols} 列），完整内容请下载查看。`,c.hidden=!1):c.hidden=!0;return}a.textContent=`${i.length>1?`共 ${i.length} 个工作表 · `:""}空工作表`,c.hidden=!0,l.appendChild(x("div",{class:"ap-empty",style:{marginTop:"56px"}},x("div",{class:"ap-empty-title"},"此工作表为空"),x("div",null,"当前工作表中没有可显示的数据。")))};return i.forEach((d,A)=>{let y=x("button",{type:"button",class:"ap-sheet-tab",role:"tab","aria-selected":"false",tabIndex:-1,title:d,onclick:()=>m(A)},d);y.addEventListener("keydown",C=>{if(C.key!=="ArrowLeft"&&C.key!=="ArrowRight")return;C.preventDefault(),C.stopPropagation();let w=C.key==="ArrowRight"?1:-1,k=(p+w+i.length)%i.length;m(k),h[k]?.focus()}),h.push(y),o.appendChild(y)}),m(0),{destroy(){}}}function zo(){let t=Be("office","Office 渲染");return typeof t.loadPptxRenderer!="function"?Promise.reject(new Error("Office 远程依赖缺少 PPTX 渲染器，请确认 @require 文件版本与脚本版本一致。")):t.loadPptxRenderer()}function Zl(){return zo()}function ef(t){let e=String(t?.message||t||"");return/password|encrypt|decrypt/i.test(e)?"该演示文稿已加密或受密码保护，无法在线预览。请下载后使用 PowerPoint / WPS 输入密码打开。":/zip|limit|size|too large|memory|decompress/i.test(e)?"无法解析该 PPT 文件，文件可能已损坏、超出体积限制或不是有效的 .pptx 文档。":/invalid|corrupt|missing|parse|presentation|slide/i.test(e)?"无法解析该 PPT 文件，文件可能已损坏或不是有效的 .pptx 文档。":`无法解析该 PPT 文件${e?`：${e}`:"，文件可能已损坏"}。`}async function Uo({bytes:t,container:e}){let n=x("div",{class:"ap-pptx-stage ap-pptxjs-stage"}),r=x("div",{class:"ap-pptxjs-viewport"}),i=x("div",{class:"ap-pptxjs-mount"});r.appendChild(i);let o=x("div",{class:"ap-pptx-film",role:"tablist","aria-label":"幻灯片缩略图"}),a=x("div",{class:"ap-ppt-counter","aria-live":"polite"},""),s=x("button",{type:"button",class:"ap-ppt-nav ap-prev","aria-label":"上一张幻灯片",title:"上一张幻灯片 (←)"},Z("chevron-left",20)),c=x("button",{type:"button",class:"ap-ppt-nav ap-next","aria-label":"下一张幻灯片",title:"下一张幻灯片 (→)"},Z("chevron-right",20)),l=x("div",{class:"ap-ppt-arrows"},s,c);n.append(r,l,a);let f=x("div",{class:"ap-viewer ap-pptx ap-pptxjs"},n,o),u=null,p=!1,h=0,m=0,d=1280,A=720,y=[],C=[],w=null,k=new Set,F=null,I=null,S=0,P=0,v=0,D=()=>{w&&(clearTimeout(w),w=null),I!==null&&(cancelAnimationFrame(I),I=null)};e.appendChild(f);try{let{PptxViewer:H,RECOMMENDED_ZIP_LIMITS:J}=await Zl(),q={...J,maxEntries:8e3,maxEntryUncompressedBytes:128*1024*1024,maxTotalUncompressedBytes:512*1024*1024,maxMediaBytes:384*1024*1024},te=t.buffer.slice(t.byteOffset,t.byteOffset+t.byteLength);if(u=await H.open(te,i,{renderMode:"slide",fitMode:"contain",zipLimits:q,pdfjs:!1,externalMedia:"block",lazySlides:!0,lazyMedia:!0,embeddedFontLimits:{maxFaces:0},onSlideError:(oe,K)=>{console.warn(`[AttachmentPreview] PPTX slide ${oe+1} rendered with errors:`,K)}}),p||!u)return null;if(d=Number(u.slideWidth)||1280,A=Number(u.slideHeight)||720,m=Math.max(0,Number(u.slideCount)||0),!m)throw new Error("演示文稿中没有任何幻灯片");h=Math.max(0,Math.min(m-1,Number(u.currentSlideIndex)||0))}catch(H){D();try{u?.destroy?.()}catch{}throw f.remove(),new Error(ef(H),{cause:H})}let T=()=>{if(p||!u)return;let H=r.clientWidth,J=r.clientHeight;if(!H||!J)return;let q=d/A,te=Math.max(80,Math.floor(Math.min(H,J*q))),oe=Math.max(45,Math.round(te/q));Math.abs(te-P)<1&&Math.abs(oe-v)<1||(P=te,v=oe,i.style.width=`${te}px`,i.style.height=`${oe}px`)};T(),typeof ResizeObserver=="function"&&(F=new ResizeObserver(()=>{p||I===null&&(I=requestAnimationFrame(()=>{I=null,T()}))}),F.observe(r));let R=()=>{let J=window.innerWidth<=760?52:70,q=d/A;return{innerW:Math.max(48,Math.min(168,Math.round(J*q))),innerH:J}};for(let H=0;H<m;H+=1){let J=R(),q=x("span",{class:"ap-thumb-wrap"},x("span",{class:"ap-thumb-skeleton"}));q.style.width=`${J.innerW}px`,q.style.height=`${J.innerH}px`;let te=x("button",{type:"button",class:"ap-thumb",role:"tab","aria-label":`第 ${H+1} 张幻灯片`,"aria-selected":"false",title:`第 ${H+1} 张幻灯片`,onclick:()=>G(H)},q,x("span",{class:"ap-thumb-num"},String(H+1)));te.style.width=`${J.innerW+4}px`,te.style.height=`${J.innerH+4}px`,y.push(te),o.appendChild(te)}let b=async H=>{if(p||!u)return;let J=y[H];if(!J)return;let q=J.querySelector(".ap-thumb-wrap");if(!q||q.querySelector("[data-pptx-thumbnail]"))return;let te=R();q.style.width=`${te.innerW}px`,q.style.height=`${te.innerH}px`,J.style.width=`${te.innerW+4}px`,J.style.height=`${te.innerH+4}px`;try{let oe=u.renderThumbnailToContainer(H,q,{width:te.innerW});if(!oe)return;C[H]=oe;let K=q.querySelector(".ap-thumb-skeleton");if(oe.ready&&typeof oe.ready.then=="function"&&await oe.ready,p){try{oe.dispose?.()}catch{}return}K&&K.parentNode===q&&K.remove()}catch(oe){console.warn(`[AttachmentPreview] PPTX thumbnail ${H+1} failed:`,oe)}},E=0,B=()=>{if(p||!u)return;if(E>=m){w=null;return}let H=E;E+=1,b(H).catch(()=>{}).finally(()=>{if(p||E>=m){w=null;return}w=setTimeout(B,12)})},Q=()=>{a.textContent=`${h+1} / ${m}`,s.disabled=h<=0,c.disabled=h>=m-1,y.forEach((J,q)=>{let te=q===h;J.classList.toggle("ap-active",te),J.setAttribute("aria-selected",te?"true":"false")});let H=y[h];if(H&&typeof H.scrollIntoView=="function")try{H.scrollIntoView({block:"nearest",inline:"nearest"})}catch{}};async function G(H){if(p||!u)return;let J=Math.max(0,Math.min(m-1,Math.round(H)));h=J,Q();let q=S+=1;try{await u.renderSlide(J)}catch(te){q===S&&!p&&console.warn(`[AttachmentPreview] PPTX slide ${J+1} failed:`,te);return}q!==S||p||Q()}s.addEventListener("click",()=>G(h-1)),c.addEventListener("click",()=>G(h+1));let L=()=>{if(p)return;P=0,v=0,T();let H=setTimeout(()=>{k.delete(H),!p&&(P=0,v=0,T())},260);k.add(H)};Q(),B();function z(H){if(p||H.ctrlKey||H.metaKey||H.altKey)return!1;let J=H.key;return J==="ArrowLeft"||J==="PageUp"?(h>0&&G(h-1),!0):J==="ArrowRight"||J==="PageDown"?(h<m-1&&G(h+1),!0):J==="Home"?(h!==0&&G(0),!0):J==="End"?(h!==m-1&&G(m-1),!0):!1}return{handleKeyDown:z,onShow:L,destroy(){if(!p){p=!0,D();for(let H of k)clearTimeout(H);k.clear(),F?.disconnect(),F=null;for(let H of C)try{H?.dispose?.()}catch{}C=[],y=[];try{u?.destroy?.()}catch{}u=null}}}}var Xr=1e6,tf=new Set(["json","xml","log"]);async function $o({bytes:t,format:e,container:n}){let i=at(t),o=!1;i.length>Xr&&(i=i.slice(0,Xr),o=!0);let a=x("div",{class:"ap-viewer ap-text-viewer"});if(o&&a.appendChild(x("div",{class:"ap-viewer-notice"},`文本内容较长，仅预览前 ${Ee(Xr)} 个字符，完整内容请下载查看。`)),!i.trim()){let f=x("div",{class:"ap-empty",style:{margin:"auto"}},x("div",{class:"ap-empty-title"},"文件内容为空"),x("div",null,"该文本文件中没有可显示的内容。"));return a.appendChild(f),n.appendChild(a),{destroy(){}}}let s=tf.has(e.ext),c=x("pre",{class:`ap-text-pre${s?" ap-nowrap":""}`,tabindex:"0"});c.textContent=i;let l=x("div",{class:"ap-text-scroll"},c);return a.appendChild(l),n.appendChild(a),{destroy(){}}}var nf={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",webp:"image/webp",bmp:"image/bmp",svg:"image/svg+xml",avif:"image/avif"};async function Ho({blob:t,format:e,fileName:n,container:r}){let i=nf[e.ext]||t.type||"application/octet-stream",o=t.type===i?t:new Blob([t],{type:i}),a=URL.createObjectURL(o),s=document.createElement("img");s.className="ap-image",s.alt=n||"图片附件",s.draggable=!1;let c=new Promise((u,p)=>{s.addEventListener("load",()=>u(),{once:!0}),s.addEventListener("error",()=>p(new Error("图片解码失败，文件可能已损坏或格式不受浏览器支持。")),{once:!0})});s.src=a;let l=x("div",{class:"ap-image-scroll"},s),f=x("div",{class:"ap-viewer ap-image-viewer"},l);r.appendChild(f);try{await c}catch(u){throw URL.revokeObjectURL(a),f.remove(),u}return{destroy(){URL.revokeObjectURL(a)}}}function Wo({format:t,fileName:e,sizeText:n,container:r,onDownload:i,onOpenExternal:o,canOpenExternal:a}){let s=t.note||"该格式暂不支持在线预览，请下载后使用对应的办公软件打开。",c=x("div",{class:"ap-unsupported-actions"},x("button",{type:"button",class:"ap-btn ap-btn-primary",onclick:()=>i?.()},Z("download",16),"下载附件"),a?x("button",{type:"button",class:"ap-btn ap-btn-secondary",onclick:()=>o?.()},Z("external",15),"在新标签页打开"):null),l=x("div",{class:"ap-unsupported-card"},x("div",{class:`ap-unsupported-icon ap-tone-${t.tone||"slate"}`},t.short||t.ext.toUpperCase()),x("h3",{class:"ap-unsupported-title"},"暂不支持在线预览此格式"),x("p",{class:"ap-unsupported-text"},s),x("div",{class:"ap-file-chip"},Z("file",14),x("span",{class:"ap-file-chip-name",title:e},e||t.label),n?x("span",{class:"ap-file-chip-size"},n):null),c),f=x("div",{class:"ap-viewer ap-unsupported"},l);return r.appendChild(f),{destroy(){}}}var Kr=class{constructor(e=!1){Ae(this,"_enabled");this._enabled=e}get enabled(){return this._enabled}set enabled(e){this._enabled=e}log(e,n){this._enabled&&console.log(`[DOC Parser] ${e}`,n||"")}error(e,n){this._enabled&&console.error(`[DOC Parser ERROR] ${e}`,n||"")}warn(e,n){this._enabled&&console.warn(`[DOC Parser WARN] ${e}`,n||"")}info(e,n){this._enabled&&console.info(`[DOC Parser INFO] ${e}`,n||"")}},M=new Kr;function Hn(){return"文件超过最大支持大小（50 MiB）"}var Go="ÐÏà¡±á",rf="PK",of="<?xml",dt=-1,Wn=-2,Gn=class{constructor(e){Ae(this,"buffer");Ae(this,"view");Ae(this,"_header",null);Ae(this,"_fat",null);Ae(this,"_miniFat",null);Ae(this,"_directory",null);this.buffer=e,this.view=new DataView(e)}resetCache(){this._header=null,this._fat=null,this._miniFat=null,this._directory=null}safeReadUint8(e,n=0){return e<0||e>=this.buffer.byteLength?(M.warn(`Uint8 越界访问: offset=${e}, length=${this.buffer.byteLength}`),n):this.view.getUint8(e)}safeReadUint16(e,n=!0,r=0){return e<0||e+2>this.buffer.byteLength?(M.warn(`Uint16 越界访问: offset=${e}, length=${this.buffer.byteLength}`),r):this.view.getUint16(e,n)}safeReadInt32(e,n=!0,r=0){return e<0||e+4>this.buffer.byteLength?(M.warn(`Int32 越界访问: offset=${e}, length=${this.buffer.byteLength}`),r):this.view.getInt32(e,n)}safeReadUint32(e,n=!0,r=0){return e<0||e+4>this.buffer.byteLength?(M.warn(`Uint32 越界访问: offset=${e}, length=${this.buffer.byteLength}`),r):this.view.getUint32(e,n)}safeReadUint64(e,n=!0,r=0n){if(e<0||e+8>this.buffer.byteLength)return M.warn(`Uint64 越界访问: offset=${e}, length=${this.buffer.byteLength}`),r;let i=BigInt(this.view.getUint32(e,n)),o=BigInt(this.view.getUint32(e+4,n));return n?(o<<32n)+i:(i<<32n)+o}detectFormat(){if(this.view.byteLength<4)return"unknown";let e=this._getString(0,4);return e===rf||e.startsWith("PK")?"docx":this.view.byteLength>=8&&this._getString(0,8)===Go?"ole":this._getString(0,Math.min(20,this.view.byteLength)).startsWith(of)?"xml":"unknown"}getFormatErrorString(){switch(this.detectFormat()){case"docx":return`不支持 .docx 格式。

此工具仅支持旧版 OLE2 格式的 .doc 文件。
.docx 文件需使用其他支持 Open XML 格式的工具打开。`;case"xml":return`文件包含 XML 格式头，可能不是有效的 .doc 文件。

请确认文件是 Word 97-2003 (.doc) 格式。`;case"unknown":return`无法识别的文件格式。

请确认文件是有效的 Word 97-2003 (.doc) 文件。`;default:return`文件不是有效的 OLE 复合文档格式。

请确认文件是 Word 97-2003 (.doc) 格式。`}}isOleFile(){if(this.view.byteLength<8)return M.error(`文件太小，不是有效的 OLE 文件: ${this.view.byteLength} bytes`),!1;if(this.detectFormat()==="docx")return M.error("检测到 DOCX 格式（ZIP 压缩），此工具仅支持 OLE2 格式的 .doc 文件"),!1;let n=this._getString(0,8),r=n===Go;return M.log(`OLE 签名检查: ${r?"通过":"失败"} (${n.charCodeAt(0).toString(16)})`),r}parseHeader(){if(this._header)return this._header;M.log("开始解析文件头");let e={minorVersion:this.safeReadUint16(24),majorVersion:this.safeReadUint16(26),byteOrder:this.safeReadUint16(28),sectorSizePower:this.safeReadUint16(30),miniSectorSizePower:this.safeReadUint16(32),directorySectorsCount:this.safeReadUint32(40),fatSectorsCount:this.safeReadUint32(44),firstDirectorySector:this.safeReadUint32(48),miniStreamCutoffSize:this.safeReadUint32(56,!0,4096),firstMiniFatSector:this.safeReadUint32(60),miniFatSectorsCount:this.safeReadUint32(64),firstDifatSector:this.safeReadInt32(68),difatSectorsCount:this.safeReadUint32(72),difat:this._getDifat(76,109)},n=e.majorVersion===4?12:9;return e.sectorSizePower!==n&&(M.warn(`非法扇区位移 ${e.sectorSizePower}，按 CFB v${e.majorVersion||3} 默认值 ${n} 处理`),e.sectorSizePower=n),e.miniSectorSizePower!==6&&(M.warn(`非法迷你扇区位移 ${e.miniSectorSizePower}，按默认值 6 处理`),e.miniSectorSizePower=6),e.miniStreamCutoffSize===0&&(e.miniStreamCutoffSize=4096),e.difat.push(...this._getExtendedDifat(e)),e.difat=this._normalizeDifat(e.difat,e),M.log(`版本: ${e.majorVersion}.${e.minorVersion}, 字节序: ${e.byteOrder}`),M.log(`扇区大小: ${Math.pow(2,e.sectorSizePower)} bytes`),M.log(`DIFAT 表数量: ${e.difat.length}`),this._header=e,e}getSectorSize(e){return Math.pow(2,e.sectorSizePower)}sectorToOffset(e,n){return(e+1)*this.getSectorSize(n)}getFatSectors(e){if(this._fat)return this._fat;let n=this.getSectorSize(e),r=n/4,i=Math.max(0,Math.floor((this.buffer.byteLength-n)/n));M.log(`开始读取 FAT 表，共 ${e.difat.length} 个 FAT 扇区, ${i} 总扇区`);let o=new Array(i).fill(dt);for(let a=0;a<e.difat.length;a++){let s=e.difat[a],c=this.sectorToOffset(s,e);if(c+n>this.buffer.byteLength){M.warn(`FAT 扇区 ${s} 越界`);continue}let l=a*r;for(let f=0;f<r;f++){let u=l+f;if(u>=i)break;let p=c+f*4;if(p+4>this.buffer.byteLength)break;o[u]=this.safeReadInt32(p)}}return M.log(`FAT 表读取完成，${o.length} 个条目`),this._fat=o,o}getDirectorySectors(e,n){if(this._directory)return this._directory;let r=[],i=this.getSectorSize(e),o=i/128;M.log(`开始读取目录表，firstDirectorySector: ${e.firstDirectorySector}`);let a=e.firstDirectorySector,s=0,c=new Set,l=e.directorySectorsCount>0?e.directorySectorsCount:n.length,f=Math.min(n.length+8,l+8);for(;a>=0&&a<n.length&&n[a]!==dt&&s<f;){if(c.has(a)){M.warn(`目录 FAT 链检测到循环: sector=${a}`);break}c.add(a),s++;let u=this.sectorToOffset(a,e);if(u+i>this.buffer.byteLength){M.warn(`目录扇区 ${a} 越界`);break}for(let p=0;p<o;p++){let h=u+p*128;if(h+128>this.buffer.byteLength){M.warn(`目录条目 ${p} 越界`);break}let m=this._parseDirectoryEntry(h);m&&m.name.length>0&&(r.push(m),M.log(`找到目录条目: ${m.name} (类型: ${m.objectType}, 大小: ${m.size})`))}if(n[a]===Wn)break;a=n[a]}return M.log(`目录表读取完成，共 ${r.length} 个条目`),this._directory=r,r}findWordDocumentStream(e){M.log("开始查找 WordDocument 流");for(let o of e)M.log(`  - name="${o.name}", type=${o.objectType}, size=${o.size}, startSector=${o.startSector}`);let n=e.find(o=>o.name==="WordDocument"&&o.objectType===2);if(n)return M.info("找到标准 WordDocument 流"),this.readStream(n);M.warn("未找到标准 WordDocument 流，尝试不区分大小写匹配");let r=e.find(o=>o.name.toLowerCase().includes("worddocument")&&o.objectType===2);if(r)return M.info(`找到近似匹配: ${r.name}`),this.readStream(r);M.warn("搜索以 WordDocument 为核心名称的流");let i=e.filter(o=>o.objectType!==2?!1:o.name.toLowerCase().replace(/[\s_-]/g,"")==="worddocument");return i.length>0?(M.info(`找到 ${i.length} 个包含 Word 的流，尝试第一个: ${i[0].name}`),this.readStream(i[0])):(M.error("未找到 WordDocument 流"),null)}findStreamByName(e,n){if(!n)return null;let r=n.toLowerCase();for(let i of e)if(i.objectType===2&&i.name.toLowerCase()===r)return i;return null}findTableStream(e,n){let r=n===1?"1Table":"0Table",i=n===1?"0Table":"1Table",o=this.findStreamByName(e,r);if(o)return M.info(`使用 ${r} 流作为表格流`),this.readStream(o);let a=this.findStreamByName(e,i);return a?(M.warn(`未找到 ${r}，回退到 ${i} 流`),this.readStream(a)):(M.warn("未找到任何表格流 (0Table/1Table)"),null)}readStream(e){M.log(`开始读取流: ${e.name}, 起始扇区: ${e.startSector}, 大小: ${e.size}`);let n=this.parseHeader(),r=this.getFatSectors(n);if(this.shouldUseMiniStream(e,n)){let i=this.getMiniFatSectors(n,r),o=this.findRootEntry(n,r);if(o){let a=this.readRegularStream(o,n,r);if(a.size>0){let s=this.readMiniStream(e,a.data,i,n);if(s.size>0)return M.info(`迷你流读取完成: ${s.data.length} bytes`),s}}}return this.readRegularStream(e,n,r)}shouldUseMiniStream(e,n){return e.objectType===2&&e.size>0&&e.size<n.miniStreamCutoffSize}findRootEntry(e,n){return this.getDirectorySectors(e,n).find(i=>i.objectType===5)||null}readRegularStream(e,n,r){let i=this.getSectorSize(n),o=Math.min(e.size,this.buffer.byteLength),a=new Uint8Array(o),s=e.startSector,c=0,l=Math.ceil(e.size/i)+8,f=Math.min(r.length+8,l),u=0,p=new Set;for(;s>=0&&s<r.length&&r[s]!==dt&&c<o&&u<f;){if(p.has(s)){M.warn(`流 FAT 链检测到循环: sector=${s}`);break}p.add(s),u++;let h=this.sectorToOffset(s,n);if(h<0||h>=this.buffer.byteLength){M.warn(`扇区偏移越界: sector=${s}, offset=${h}`);break}let m=Math.min(i,o-c,this.buffer.byteLength-h);a.set(new Uint8Array(this.buffer,h,m),c),c+=m,s=r[s]}return M.info(`流读取完成: ${c} bytes`),{data:a.subarray(0,c),size:c}}getMiniFatSectors(e,n){if(this._miniFat)return this._miniFat;let r=this.getSectorSize(e),i=r/4,o=Math.min(e.miniFatSectorsCount,n.length),a=o*i,s=new Array(a).fill(dt);if(o!==e.miniFatSectorsCount&&M.warn(`MiniFAT 声明扇区数 ${e.miniFatSectorsCount} 超出文件容量，截断为 ${o}`),o<=0||e.firstMiniFatSector<0)return this._miniFat=s,s;let c=e.firstMiniFatSector,l=0,f=new Set;for(;c>=0&&c<n.length&&n[c]!==dt&&l<o;){if(f.has(c)){M.warn(`MiniFAT 链检测到循环: sector=${c}`);break}f.add(c),l++;let u=this.sectorToOffset(c,e);if(u+r>this.buffer.byteLength){M.warn(`MiniFAT 扇区 ${c} 越界`);break}let p=(l-1)*i;for(let h=0;h<i;h++){let m=p+h;if(m>=a)break;let d=u+h*4;if(d+4>this.buffer.byteLength)break;s[m]=this.safeReadInt32(d)}if(n[c]===Wn)break;c=n[c]}return this._miniFat=s,s}readMiniStream(e,n,r,i){let o=Math.pow(2,i.miniSectorSizePower),a=Math.min(e.size,n.length),s=new Uint8Array(a),c=e.startSector,l=0,f=0,u=new Set,p=Math.min(r.length+8,Math.ceil(a/o)+8);for(;c>=0&&c<r.length&&r[c]!==dt&&l<a&&f<p;){if(u.has(c)){M.warn(`迷你流链检测到循环: miniSector=${c}`);break}u.add(c),f++;let h=c*o;if(h<0||h>=n.length){M.warn(`迷你扇区偏移越界: miniSector=${c}, offset=${h}`);break}let m=Math.min(o,a-l,n.length-h);s.set(n.subarray(h,h+m),l),l+=m,c=r[c]}return{data:s.subarray(0,l),size:l}}_getString(e,n){let r="",i=Math.min(e+n,this.buffer.byteLength);for(let o=e;o<i;o++)try{let a=this.view.getUint8(o);a!==0&&(r+=String.fromCharCode(a))}catch{M.warn(`读取字符串时越界: offset=${o}`);break}return r}_getDifat(e,n){let r=[];for(let i=0;i<n;i++){let o=e+i*4;if(o+4>this.buffer.byteLength){M.warn(`DIFAT 表读取越界: offset=${o}`);break}let a=this.safeReadInt32(o);if(a===dt||a<0){M.log(`DIFAT 表结束于索引 ${i}`);break}r.push(a)}return r}_getExtendedDifat(e){let n=[],r=this.getSectorSize(e),i=r/4-1,o=e.firstDifatSector,a=new Set;for(let s=0;s<e.difatSectorsCount&&!(o<0||o===dt||o===Wn);s++){if(a.has(o)){M.warn(`DIFAT 链检测到循环: sector=${o}`);break}a.add(o);let c=this.sectorToOffset(o,e);if(c<0||c+r>this.buffer.byteLength){M.warn(`DIFAT 扇区 ${o} 越界`);break}for(let l=0;l<i;l++){let f=this.safeReadInt32(c+l*4);if(f===dt||f===Wn||f<0)break;n.push(f)}o=this.safeReadInt32(c+i*4)}return n}_normalizeDifat(e,n){let r=this.getSectorSize(n),i=0;r>0&&(i=Math.max(0,Math.floor((this.buffer.byteLength-r)/r)));let o=n.fatSectorsCount>0?n.fatSectorsCount:e.length,a=[],s=new Set;for(let c of e){if(a.length>=o)break;c<0||c>=i||s.has(c)||(s.add(c),a.push(c))}return a.length!==e.length&&M.warn(`DIFAT 已规范化: ${e.length} -> ${a.length} 个 FAT 扇区`),a}_parseDirectoryEntry(e){try{let n=this.safeReadUint8(e+66),r=this.safeReadUint8(e+67),i=this.safeReadUint16(e+64);if(M.log(`目录条目 @ offset ${e}: objectType=${n}, colorFlag=${r}, nameLength=${i}`),n===0&&r===0)return M.log("目录条目为空（根条目标记）"),null;if(n!==1&&n!==2&&n!==5)return M.warn(`无效的 objectType: ${n}，跳过此条目`),null;if(i>64||i%2!==0)return M.warn(`无效的目录名称长度: ${i}，跳过此条目`),null;let o=i>=2&&this.safeReadUint16(e+i-2)===0?i-2:i,a="";for(let s=0;s<o&&e+s+1<this.buffer.byteLength;s+=2){let c=this.safeReadUint16(e+s);if(c===0)break;a+=String.fromCharCode(c)}return{name:a,objectType:n,startSector:this.safeReadInt32(e+116),size:this._readDirectoryStreamSize(e+120),nameLength:i}}catch(n){return M.warn(`解析目录条目失败: ${n}`),null}}_readDirectoryStreamSize(e){let n=this._header,r=this.safeReadUint32(e);if(!n||n.majorVersion<4)return r<=this.buffer.byteLength?r:(M.warn(`目录流大小 ${r} 超出文件大小 ${this.buffer.byteLength}，按文件大小截断`),this.buffer.byteLength);let i=this.safeReadUint64(e);if(i<=BigInt(Number.MAX_SAFE_INTEGER)){let o=Number(i);return o<=this.buffer.byteLength?o:(M.warn(`目录流大小 ${o} 超出文件大小 ${this.buffer.byteLength}，按文件大小截断`),this.buffer.byteLength)}return M.warn(`目录流大小 ${i.toString()} 超出 JavaScript 安全整数范围，按文件大小截断`),this.buffer.byteLength}};function af(t){return!Number.isInteger(t)||t<93||t>65535?"unknown":t===93?"word6":t<=95?"word95":t<=193?"word97":t<=217?"word2000":t<=225?"word2002":t<=263?"word2003":t>=264?"word2007+":"unknown"}var sf={word6:"Word 6.0",word95:"Word 95 (7.0)",word97:"Word 97 (8.0)",word2000:"Word 2000 (9.0)",word2002:"Word 2002/XP (10.0)",word2003:"Word 2003 (11.0)","word2007+":"Word 2007+",unknown:"未知版本"};function cf(t){return!(t.length<32||t[10]!==191||(t[32]|t[33]<<8)>100)}var jo={ccpText:0,ccpFtn:0,ccpHdd:0,ccpMcr:0,ccpAtn:0,ccpEdn:0,ccpTxbx:0,ccpHdrTxbx:0};function jn(t){if(t.length<32)return M.warn("数据太短，无法解析FIB"),null;let e=t[0]|t[1]<<8;if(e!==42476&&e!==42475)return M.warn(`无效的FIB magic: 0x${e.toString(16)}`),null;M.log(`FIB magic: 0x${e.toString(16)}`);try{let n=t[10]|t[11]<<8,r=(n&4)!==0,i=(n&512)!==0,o=cf(t);o&&M.log("检测到 macOS textutil 生成的文件，fComplex 标志可能不可靠");let a=t[2]|t[3]<<8,s=af(a);M.log(`Word 版本: ${sf[s]} (nFib=0x${a.toString(16).toUpperCase()})`);let c=Ke(t,24),l=Ke(t,28),u=34+(t[32]|t[33]<<8)*2;if(u+4>t.length)return M.warn("FIB FibRgW超出范围，仅使用fFlags标志"),{fcMin:0,fcMac:0,fcMinBase:c,fcMacBase:l,fcClx:0,lcbClx:0,fComplex:r,fWhichTblStm:i,isTextutil:o,nFib:a,wordVersion:s,fibBase:32,rgCcp:{...jo},fcPlcfBteChpx:0,lcbPlcfBteChpx:0,fcPlcfBtePapx:0,lcbPlcfBtePapx:0,fcStshf:0,lcbStshf:0,fcSttbfFfn:0,lcbSttbfFfn:0,fcLst:0,lcbLst:0,fcPlcfLfo:0,lcbPlcfLfo:0,fcPlcfFldMom:0,lcbPlcfFldMom:0,fcDop:0,lcbDop:0};let p=t[u]|t[u+1]<<8,h=u+2;(p<1||p>200||h+p*4+2>t.length)&&(M.warn(`cslw=${p} 非法，回退到默认 22 DWORDs`),p=22);let m=h+p*4;if(m+2>t.length)return M.warn("FIB FibRgLw超出范围，仅使用fFlags标志"),{fcMin:0,fcMac:0,fcMinBase:c,fcMacBase:l,fcClx:0,lcbClx:0,fComplex:r,fWhichTblStm:i,isTextutil:o,nFib:a,wordVersion:s,fibBase:32,rgCcp:{...jo},fcPlcfBteChpx:0,lcbPlcfBteChpx:0,fcPlcfBtePapx:0,lcbPlcfBtePapx:0,fcStshf:0,lcbStshf:0,fcSttbfFfn:0,lcbSttbfFfn:0,fcLst:0,lcbLst:0,fcPlcfLfo:0,lcbPlcfLfo:0,fcPlcfFldMom:0,lcbPlcfFldMom:0,fcDop:0,lcbDop:0};let d=h,A={ccpText:Ke(t,d+12),ccpFtn:Ke(t,d+16),ccpHdd:Ke(t,d+20),ccpMcr:Ke(t,d+24),ccpAtn:Ke(t,d+28),ccpEdn:Ke(t,d+32),ccpTxbx:Ke(t,d+36),ccpHdrTxbx:Ke(t,d+40)},y=t[m]|t[m+1]<<8,C=m+2,w=Math.floor((t.length-C)/8);if(y<2||y>w)return M.warn(`FIB blob无效(cbRgFcLcb=${y})，返回rgCcp供文本提取`),{fcMin:0,fcMac:0,fcMinBase:c,fcMacBase:l,fcClx:0,lcbClx:0,fComplex:r,fWhichTblStm:i,isTextutil:o,nFib:a,wordVersion:s,fibBase:32,rgCcp:A,fcPlcfBteChpx:0,lcbPlcfBteChpx:0,fcPlcfBtePapx:0,lcbPlcfBtePapx:0,fcStshf:0,lcbStshf:0,fcSttbfFfn:0,lcbSttbfFfn:0,fcLst:0,lcbLst:0,fcPlcfLfo:0,lcbPlcfLfo:0,fcPlcfFldMom:0,lcbPlcfFldMom:0,fcDop:0,lcbDop:0};let k=me=>me<y?Ke(t,C+me*8)&1073741823:0,F=me=>me<y?Ke(t,C+me*8+4):0,I=0,S=0,P=k(1),v=F(1),D=k(6),T=F(6),R=k(11),b=F(11),E=k(12),B=F(12),Q=k(13),G=F(13),L=k(15),z=F(15),H=k(16),J=F(16),q=k(21),te=F(21),oe=k(22),K=F(22),re=k(23),he=F(23),ae=k(31),xe=F(31),ke=k(33),ve=F(33),se=k(51),le=F(51),X=k(73),W=F(73),ne=k(74),pe=F(74);return M.log(`nFib=${t[2]|t[3]<<8} fComplex=${r} fWhichTblStm=${i} fcMin=0x${I.toString(16)} fcMac=0x${S.toString(16)}`),M.log(`fcClx=0x${ke.toString(16)} lcbClx=${ve} ccpText=${A.ccpText} ccpFtn=${A.ccpFtn} ccpHdd=${A.ccpHdd} ccpAtn=${A.ccpAtn} ccpEdn=${A.ccpEdn}`),M.log(`fcPlcfBteChpx=0x${E.toString(16)} lcbPlcfBteChpx=${B} fcPlcfBtePapx=0x${Q.toString(16)} lcbPlcfBtePapx=${G} fcStshf=0x${P.toString(16)} lcbStshf=${v} fcSttbfFfn=0x${L.toString(16)} lcbSttbfFfn=${z} fcLst=0x${X.toString(16)} lcbLst=${W} fcPlcfLfo=0x${ne.toString(16)} lcbPlcfLfo=${pe} fcPlcfFldMom=0x${H.toString(16)} lcbPlcfFldMom=${J} fcDop=0x${ae.toString(16)} lcbDop=${xe} fcSttbfRMark=0x${se.toString(16)} lcbSttbfRMark=${le}`),{fcClx:ke,lcbClx:ve,fcMin:I,fcMac:S,fcMinBase:c,fcMacBase:l,fComplex:r,fWhichTblStm:i,isTextutil:o,nFib:a,wordVersion:s,fibBase:32,rgCcp:A,fcPlcfBteChpx:E,lcbPlcfBteChpx:B,fcPlcfBtePapx:Q,lcbPlcfBtePapx:G,fcStshf:P,lcbStshf:v,fcSttbfFfn:L,lcbSttbfFfn:z,fcLst:X,lcbLst:W,fcPlcfLfo:ne,lcbPlcfLfo:pe,fcPlcfFldMom:H,lcbPlcfFldMom:J,fcDop:ae,lcbDop:xe,fcSttbfRMark:se,lcbSttbfRMark:le,fcPlcfBkf:oe,lcbPlcfBkf:K,fcPlcfBkl:re,lcbPlcfBkl:he,fcSttbfBkmk:q,lcbSttbfBkmk:te,fcPlcfSed:D,lcbPlcfSed:T,fcPlcfHdd:R,lcbPlcfHdd:b}}catch(n){return M.error(`FIB解析错误: ${n}`),null}}function Ke(t,e){return(t[e]|t[e+1]<<8|t[e+2]<<16|t[e+3]<<24)>>>0}function lf(t,e=!1){if(!t)return null;if(t.includes("\x07")){let i=t.replace(/\u00a0/g," ").split("\x07").map(a=>a.trim());return!e&&i.length>0&&i[i.length-1]===""&&i.pop(),i.filter(a=>a.length>0).length<2?null:i}if(!t.includes("	"))return null;let n=t.replace(/\u00a0/g," ").split(/\t+/).map(i=>i.trim());return n.filter(i=>i.length>0).length<2?null:n}function Yo(t){return lf(t)!==null}var qo=[137,80,78,71,13,10,26,10],Xo=[255,216],ff=[71,73,70,56,55,97],pf=[71,73,70,56,57,97];function Yn(t,e,n){if(e+n.length>t.length)return!1;for(let r=0;r<n.length;r++)if(t[e+r]!==n[r])return!1;return!0}function uf(t,e){let n=e+qo.length,r=1e4;for(let i=0;i<r;i++){if(n+8>t.length)return-1;let o=t[n]<<24|t[n+1]<<16|t[n+2]<<8|t[n+3],a=String.fromCharCode(t[n+4],t[n+5],t[n+6],t[n+7]);if(o<0||o>t.length)return-1;let s=n+12+o;if(s>t.length)return-1;if(a==="IEND")return s;n=s}return-1}function df(t,e){let n=e+Xo.length,r=-1;for(;n+1<t.length;)if(t[n]===255){let i=t[n+1];for(;i===255&&n+2<t.length;)n++,i=t[n+1];if(i===0){n+=2;continue}if(i===217)return n+2;if(i===218){if(r=n,n+3>=t.length)break;let a=t[n+2]<<8|t[n+3];if(a<2)break;for(n+=2+a;n+1<t.length;){if(t[n]===255){let s=t[n+1];for(;s===255&&n+2<t.length;)n++,s=t[n+1];if(s===0){n+=2;continue}break}n++}continue}if(i===208||i===209||i===210||i===211||i===212||i===213||i===214||i===215||i===1){n+=2;continue}if(n+3>=t.length)break;let o=t[n+2]<<8|t[n+3];if(o<2)break;n+=2+o}else n++;return r>=0?t.length:-1}function hf(t,e){if(e+6>t.length)return-1;let n=t[e+2]|t[e+3]<<8|t[e+4]<<16|t[e+5]<<24;return n<54||n>t.length-e?-1:e+n}function gf(t,e){let n=e+13;if(e+10<t.length){let i=t[e+10];if((i&128)!==0){let a=3*(1<<(i&7)+1);n+=a}}let r=1e6;for(let i=0;i<r;i++){if(n>=t.length)return-1;let o=t[n];if(o===59)return n+1;if(o===33)for(n+=2;n<t.length;){let a=t[n];if(n++,a===0)break;n+=a}else if(o===44){if(n+=10,n>t.length)return-1;let a=t[n-1];if((a&128)!==0){let c=3*(1<<(a&7)+1);n+=c}for(n++;n<t.length;){let c=t[n];if(n++,c===0)break;n+=c}}else return-1}return-1}function Wt(t){if(!t||t.length<8)return[];let e=[],n=0;for(;n<t.length;){if(Yn(t,n,qo)){let r=uf(t,n);if(r>n){e.push({format:"png",data:t.subarray(n,r)}),n=r;continue}}if(Yn(t,n,Xo)&&n+2<t.length&&t[n+2]===255){let r=df(t,n);if(r>n){e.push({format:"jpeg",data:t.subarray(n,r)}),n=r;continue}}if(Yn(t,n,ff)||Yn(t,n,pf)){let r=gf(t,n);if(r>n){e.push({format:"gif",data:t.subarray(n,r)}),n=r;continue}}if(t[n]===66&&t[n+1]===77){let r=hf(t,n);if(r>n){e.push({format:"bmp",data:t.subarray(n,r)}),n=r;continue}}n++}return e}function Ko(t){switch(t){case"png":return"image/png";case"jpeg":return"image/jpeg";case"bmp":return"image/bmp";case"gif":return"image/gif"}}function qn(t){return t.map(e=>{let n="",r=e.data,i=32768;for(let o=0;o<r.length;o+=i){let a=r.subarray(o,Math.min(o+i,r.length));n+=String.fromCharCode.apply(null,Array.from(a))}return`data:${Ko(e.format)};base64,${btoa(n)}`})}var mf=10,xf=8,Af=3,bf=15,yf=4,wf=2,Kn=68;function Xn(t,e){return e<0||e+2>t.length?0:t[e]|t[e+1]<<8}function Vr(t,e){return e<0||e+4>t.length?0:(t[e]|t[e+1]<<8|t[e+2]<<16|t[e+3]<<24)>>>0}function Jo(t){switch(t){case xf:return"jpeg";case mf:return"png";case Af:return"bmp";case bf:return"gif";case yf:return"emf";case wf:return"wmf";default:return"unknown"}}function Cf(t){return t==="jpeg"||t==="png"||t==="bmp"||t==="gif"?t:"unknown"}function fn(t,e,n){if(e+n.length>t.length)return!1;for(let r=0;r<n.length;r++)if(t[e+r]!==n[r])return!1;return!0}var Jr=[137,80,78,71,13,10,26,10],Ef=[255,216],Sf=[71,73,70,56,55,97],If=[71,73,70,56,57,97],kf=[66,77];function vf(t,e){return fn(t,e,Jr)?"png":fn(t,e,Ef)&&e+2<t.length&&t[e+2]===255?"jpeg":fn(t,e,Sf)||fn(t,e,If)?"gif":fn(t,e,kf)?"bmp":null}function Ff(t,e,n){let r=Math.min(e+n,t.length),i=e+2;for(;i+1<r;){if(t[i]!==255){i++;continue}let o=t[i+1];for(;o===255&&i+2<r;)i++,o=t[i+1];if(o===217)return i+2;if(o===208||o===209||o===210||o===211||o===212||o===213||o===214||o===215||o===1){i+=2;continue}if(i+3>=r)return-1;let a=t[i+2]<<8|t[i+3];if(a<2)return-1;i+=2+a}return-1}function Pf(t,e,n){let r=Math.min(e+n,t.length),i=e+8;for(let o=0;o<1e4;o++){if(i+8>r)return-1;let a=t[i]<<24|t[i+1]<<16|t[i+2]<<8|t[i+3];if(a<0||a>r-i)return-1;let s=String.fromCharCode(t[i+4],t[i+5],t[i+6],t[i+7]),c=i+12+a;if(c>r)return-1;if(s==="IEND")return c;i=c}return-1}function Bf(t,e,n){if(e+6>t.length)return-1;let r=Vr(t,e+2);return r<54||r>n||e+r>t.length?-1:e+r}function Tf(t,e,n){let r=Math.min(e+n,t.length);if(e+13>r)return-1;let i=t[e+10],o=e+13;if((i&128)!==0){let a=3*(1<<(i&7)+1);o+=a}for(let a=0;a<1e6;a++){if(o>=r)return-1;let s=t[o];if(s===59)return o+1;if(s===33)for(o+=2;o<r;){let c=t[o];if(o++,c===0)break;o+=c}else if(s===44){if(o+=10,o>r)return-1;let c=t[o-1];if((c&128)!==0){let l=3*(1<<(c&7)+1);o+=l}for(o++;o<r;){let l=t[o];if(o++,l===0)break;o+=l}}else return-1}return-1}function Mf(t,e,n,r){switch(n){case"png":return Pf(t,e,r);case"jpeg":return Ff(t,e,r);case"bmp":return Bf(t,e,r);case"gif":return Tf(t,e,r)}}function Jn(t,e){if(e<0||e+8>t.length)return null;let n=Vr(t,e);if(n<Kn||n>t.length-e||n>50*1024*1024)return null;let r=e+4,i=Xn(t,r),o=Jo(i),a=Xn(t,r+2),s=Xn(t,r+4),c=e+4+n,l=r+Kn,f=c,u=Cf(o);if(u==="unknown"){let m=vf(t,l);m&&(u=m)}if(u!=="unknown"){let m=Mf(t,l,u,n);m>0&&(f=m)}if(f<=l||f>t.length)return null;let p=t.subarray(l,f),h={format:u,data:p,type:o,dataOffset:l};if(a>0&&s>0)h.widthPx=a,h.heightPx=s;else if(o==="jpeg"){let m=Vo(p);m&&(h.widthPx=m.width,h.heightPx=m.height)}return h}function Vo(t){if(!t||t.length<8||t[0]!==255||t[1]!==216)return null;let e=2;for(;e+4<=t.length;){if(t[e]!==255){e++;continue}let n=t[e+1];for(;n===255&&e+2<t.length;)e++,n=t[e+1];if(n===217||n===218)return null;if(n>=208&&n<=215||n===1){e+=2;continue}if(n>=192&&n<=207&&n!==196&&n!==200&&n!==204){if(e+9>t.length)return null;let i=t[e+5]<<8|t[e+6],o=t[e+7]<<8|t[e+8];return i>0&&o>0&&i<1e5&&o<1e5?{width:o,height:i}:null}if(e+3>=t.length)return null;let r=t[e+2]<<8|t[e+3];if(r<2)return null;e+=2+r}return null}function Rf(t){if(!t||t.length<24)return null;for(let r=0;r<Jr.length;r++)if(t[r]!==Jr[r])return null;if(t[12]!==73||t[13]!==72||t[14]!==68||t[15]!==82)return null;let e=t[16]<<24|t[17]<<16|t[18]<<8|t[19],n=t[20]<<24|t[21]<<16|t[22]<<8|t[23];return e>0&&n>0&&e<1e5&&n<1e5?{width:e,height:n}:null}function Zr(t){if(!t||t.length<64)return[];let e=[],n=new Set,r=Wt(t);if(r.length===0)return[];let i=0;for(let o of r){let a=Df(t,o.data,i);if(a<0)continue;i=a+o.data.length;let s=_f(t,a);if(s>=0&&!n.has(s)){let c=Jn(t,s);if(c){n.add(s),e.push(c);continue}}if(!n.has(a)){n.add(a);let c={format:o.format,data:o.data,type:o.format,dataOffset:a};if(o.format==="jpeg"){let l=Vo(o.data);l&&(c.widthPx=l.width,c.heightPx=l.height)}else if(o.format==="png"){let l=Rf(o.data);l&&(c.widthPx=l.width,c.heightPx=l.height)}e.push(c)}}return e}function Df(t,e,n){if(e.length===0)return-1;let r=e[0];for(let i=n;i<t.length-e.length+1;i++){if(t[i]!==r)continue;let o=!0;for(let a=1;a<Math.min(e.length,16);a++)if(t[i+a]!==e[a]){o=!1;break}if(o)return i}return-1}function _f(t,e){let r=Math.max(0,e-256);for(let i=r;i<e-4;i++){let o=Vr(t,i);if(o<Kn||o>e-i+1024||o>50*1024*1024)continue;let a=i+4,s=Xn(t,a);if(!(s<1||s>20||Jo(s)==="unknown")&&!(e<a+Kn))return i}return-1}var Zo={1:"#000000",2:"#0000FF",3:"#00FFFF",4:"#00FF00",5:"#FF00FF",6:"#FF0000",7:"#FFFF00",8:"#FFFFFF",9:"#000080",10:"#008080",11:"#008000",12:"#800080",13:"#800000",14:"#808000",15:"#808080",16:"#C0C0C0"};function we(t,e){return e<0||e+2>t.length?0:t[e]|t[e+1]<<8}function rt(t,e){if(e<0||e+2>t.length)return 0;let n=t[e]|t[e+1]<<8;return n>32767?n-65536:n}function Ie(t,e){return e<0||e+4>t.length?0:(t[e]|t[e+1]<<8|t[e+2]<<16|t[e+3]<<24)>>>0}function Vn(t,e,n){if(t===54792){if(n+2>e.length)return 0;let i=we(e,n);return 2+Math.max(i-1,0)}if(t===17424)return 1;switch(t>>13&7){case 0:return 1;case 1:return 1;case 2:return 2;case 3:return 4;case 4:return 2;case 5:return 2;case 7:return 3;case 6:return n>=e.length?0:1+e[n];default:return 0}}function ea(t,e,n){if(n<=0||e<0||e+n>t.length)return[];let r=Math.min(2e4,Math.floor((n-4)/6)),i=0;if(Ie(t,e)>16777215)return[];let a=0;for(let f=1;f<=r;f++){let u=e+f*4;if(u+4>e+n)break;let p=Ie(t,u),h=Ie(t,u-4);if(p<=h||p>268435455)break;a=f}if(a===0)return[];for(let f=a;f>=1;f--){let u=e+(f+1)*4;if(u>e+n)continue;let p=u,h=!0,m=0;for(;p<e+n&&m<f;){if(p+2>e+n){h=!1;break}let d=we(t,p);if(d<2||d>8192){h=!1;break}p+=d,m++}if(h&&m===f&&Math.abs(p-(e+n))<=4){i=f;break}}if(i===0)return[];let s=[],l=e+(i+1)*4;for(let f=0;f<i;f++){let u=Ie(t,e+f*4),p=Ie(t,e+(f+1)*4);if(p<=u){l+=we(t,l)||2;continue}let h=we(t,l),{format:m,fontIndex:d,revision:A,isSpecial:y,fcPic:C,istd:w}=Tt(t,l+2,h-2),k={cpStart:u,cpEnd:p,format:m,fontIndex:d,revision:A};y&&(k.isSpecial=!0),C!==void 0&&(k.fcPic=C),w!==void 0&&(k.istd=w),s.push(k),l+=h||2}return s}function Tt(t,e,n){let r={},i,o,a,s,c=!1,l,f,u=0;for(;u+2<=n;){let m=we(t,e+u),d=e+u+2,A=Vn(m,t,d);if(A<=0||u+2+A>n)break;let y=t[d];switch(m){case 2101:y===1?r.bold=!0:y===0&&(r.bold=!1);break;case 2102:y===1?r.italic=!0:y===0&&(r.italic=!1);break;case 2103:y===1?r.strikethrough=!0:y===0&&(r.strikethrough=!1);break;case 10835:y!==0&&(r.strikethrough=!0);break;case 2104:y===1?r.outline=!0:y===0&&(r.outline=!1);break;case 2105:y===1?r.shadow=!0:y===0&&(r.shadow=!1);break;case 2106:y===1?r.smallCaps=!0:y===0&&(r.smallCaps=!1);break;case 2107:y===1?r.allCaps=!0:y===0&&(r.allCaps=!1);break;case 2108:y===1?r.hidden=!0:y===0&&(r.hidden=!1);break;case 10814:r.underline=y!==0;break;case 19011:{let C=we(t,d);C>0&&(r.fontSize=C/2);break}case 18501:{let C=rt(t,d);C>0?r.superscript=!0:C<0&&(r.subscript=!0);break}case 10824:{let C=t[d];C===1?r.superscript=!0:C===2&&(r.subscript=!0);break}case 10818:{let C=t[d];C>=1&&C<=16&&(r.color=Zo[C]);break}case 26736:{let C=t[d],w=t[d+1],k=t[d+2];t[d+3]!==255&&(r.color=`rgb(${C}, ${w}, ${k})`);break}case 10764:{let C=t[d];C!==0&&(r.highlight=Lf(C));break}case 18507:break;case 34880:{let C=rt(t,d);C!==0&&(r.letterSpacing=ht(C));break}case 19023:i=we(t,d);break;case 19024:o=we(t,d);break;case 19025:a=we(t,d);break;case 18992:f=we(t,d);break;case 2049:{y===1&&(s?s.type==="format"&&(s.type="insert"):s={type:"insert"});break}case 2048:{y===1&&(s?s.type="delete":s={type:"delete"});break}case 18436:{let C=we(t,d);s||(s={type:"insert"}),s.authorIndex=C;break}case 26629:{let C=Ie(t,d);C!==0&&(s||(s={type:"insert"}),s.timestamp=C);break}case 18531:{let C=we(t,d);s?s.type="delete":s={type:"delete"},s.authorIndex=C;break}case 26724:{let C=Ie(t,d);C!==0&&(s?s.type="delete":s={type:"delete"},s.timestamp=C);break}case 2133:{y===1&&(c=!0);break}case 27139:{l=Ie(t,d)&1073741823;break}}u+=2+A}let h={format:r,fontIndex:i??o??a,revision:s};return c&&(h.isSpecial=!0),l!==void 0&&(h.fcPic=l),f!==void 0&&(h.istd=f),h}function Lf(t){switch(t){case 1:return"#FFFF00";case 2:return"#00FF00";case 3:return"#00FFFF";case 4:return"#FF00FF";case 5:return"#0000FF";case 6:return"#FF0000";case 7:return"#000080";case 8:return"#008080";case 9:return"#008000";case 10:return"#800080";case 11:return"#800000";case 12:return"#808000";case 13:return"#808080";case 14:return"#C0C0C0";case 15:return"#000000";default:return"#FFFF00"}}function ta(t,e,n){if(n<=0||e<0||e+n>t.length)return[];let r=Math.min(2e4,Math.floor((n-4)/8)),i=0;if(Ie(t,e)>16777215)return[];let a=0;for(let f=1;f<=r;f++){let u=e+f*4;if(u+4>e+n)break;let p=Ie(t,u),h=Ie(t,u-4);if(p<=h||p>268435455)break;a=f}if(a===0)return[];for(let f=a;f>=1;f--){let u=e+(f+1)*4;if(u>e+n)continue;let p=u,h=!0,m=0;for(;p<e+n&&m<f;){if(p+2>e+n){h=!1;break}let d=we(t,p);if(d<4||d>16384){h=!1;break}p+=d,m++}if(h&&m===f&&Math.abs(p-(e+n))<=4){i=f;break}}if(i===0)return[];let s=[],l=e+(i+1)*4;for(let f=0;f<i;f++){let u=Ie(t,e+f*4),p=Ie(t,e+(f+1)*4);if(p<=u){l+=we(t,l)||4;continue}let h=we(t,l),m=we(t,l+2),{format:d,ilvl:A,ilst:y,ilfo:C,table:w}=un(t,l+4,h-4),k={cpStart:u,cpEnd:p,format:d,istd:m};A!==void 0&&(k.ilvl=A),y!==void 0&&(k.ilst=y),C!==void 0&&(k.ilfo=C),w&&(k.table=w),s.push(k),l+=h||4}return s}function un(t,e,n){let r={},i,o,a,s,c=0;for(;c+2<=n;){let l=we(t,e+c),f=e+c+2,u=Vn(l,t,f);if(u<=0||c+2+u>n)break;switch(l){case 17920:break;case 9738:case 17933:{i=t[f];break}case 9219:{switch(t[f]){case 0:r.alignment="left";break;case 1:r.alignment="center";break;case 2:r.alignment="right";break;case 3:r.alignment="justify";break;case 4:r.alignment="justify";break}break}case 33807:{let p=rt(t,f);r.indent=ht(p);break}case 33806:{let p=rt(t,f);r.rightIndent=ht(p);break}case 33809:{let p=rt(t,f);r.firstLineIndent=ht(p);break}case 42003:{let p=we(t,f);r.spaceBefore=ht(p);break}case 42004:{let p=we(t,f);r.spaceAfter=ht(p);break}case 25618:{let p=rt(t,f);we(t,f+2)===1?p!==0&&(r.lineSpacing=Math.abs(p)/240,r.lineSpacingUnit="multiple"):p!==0&&(r.lineSpacing=ht(Math.abs(p)),r.lineSpacingUnit="pt");break}case 9223:{t[f]===1&&(r.pageBreakBefore=!0);break}case 9792:{let p=t[f];p>=0&&p<=8&&(r.outlineLevel=p);break}case 25636:case 25637:case 25638:case 25639:{if(u<4)break;let p=t[f],h=t[f+1],m=t[f+2];if(h===0)break;r.borders||(r.borders={});let d={colorIndex:m,lineWidth:p,borderType:h};switch(l){case 25636:r.borders.top=d;break;case 25637:r.borders.left=d;break;case 25638:r.borders.bottom=d;break;case 25639:r.borders.right=d;break}break}case 17453:{if(u>=2){let h=we(t,f)>>5&31;h>0&&h<=16&&(r.backgroundColor=Zo[h]||void 0)}break}case 17934:{o=rt(t,f);break}case 17931:case 17935:{a=rt(t,f);break}case 50701:{if(u<3)break;let p=f+u,h=t[f+1],m=f+2+h*2;if(m>=p)break;let d=t[m],A=m+1;for(let y=0;y<d;y++){let C=A+y*2;if(C+2>p)break;r.tabs===void 0&&(r.tabs=[]),r.tabs.push(ht(rt(t,C)))}break}case 50709:{if(u<3||t[f]===255)break;let p=f+u,h=t[f+1],m=f+2+h*4;if(m>=p)break;let d=t[m],A=m+1;for(let y=0;y<d;y++){let C=A+y*2;if(C+2>p)break;let w=ht(rt(t,C));r.tabs===void 0&&(r.tabs=[]),r.tabs.includes(w)||r.tabs.push(w)}break}case 9238:{t[f]!==0&&(s?s.inTable=!0:s={inTable:!0});break}case 9239:{t[f]!==0&&(s?s.inTable=!0:s={inTable:!0});break}case 26185:{let p=Ie(t,f);p>0&&p<16&&(s?s.depth=p:s={inTable:!0,depth:p});break}case 17424:{let p=t[f];p>0&&(s?s.depth=p:s={inTable:!0,depth:p});break}case 54792:{let p=Qf(t,f,u);p.cells.length>0&&(s||(s={inTable:!0}),s.cells=p.cells,p.indentTwips!==void 0&&s.indentTwips===void 0&&(s.indentTwips=p.indentTwips));break}case 54789:{let p=Nf(t,f,u);p&&(s||(s={inTable:!0}),s.borders=p);break}case 21504:{let p=we(t,f),h;p===0?h="left":p===1?h="center":p===2&&(h="right"),h&&(s||(s={inTable:!0}),s.justification=h);break}case 54793:break}c+=2+u}return{format:r,ilvl:i,ilst:o,ilfo:a,table:s}}function Qf(t,e,n){if(n<3)return{cells:[]};let r=e+2,i=e+n;if(r>=t.length)return{cells:[]};let o=t[r];if(o===0||o>63)return{cells:[]};let a=r+1,s=a+(o+1)*2;if(s>i)return{cells:[]};let c=rt(t,a),l=c>0?c:void 0,f=[];for(let u=0;u<o;u++){let p=s+u*20,h=p+20<=i&&p+20<=t.length,m={column:u,verticalMerge:"none"};if(h){let d=we(t,p),A=(d&1)!==0,y=(d&2)!==0,C=(d&32)!==0;(d&64)!==0?m.verticalMerge="restart":C&&(m.verticalMerge="continue"),A?m.horizontalMerge="restart":y&&(m.horizontalMerge="continue");let k={},F=pn(t,p+4),I=pn(t,p+8),S=pn(t,p+12),P=pn(t,p+16);F&&(k.top=F),I&&(k.left=I),S&&(k.bottom=S),P&&(k.right=P),Object.keys(k).length>0&&(m.borders=k)}f.push(m)}return{cells:f,indentTwips:l}}function pn(t,e){if(e+4>t.length)return null;let n=t[e],r=t[e+1],i=t[e+2];if(r===0&&n===0&&i===0)return null;let o={};return n>0&&(o.lineWidth=n),r>0&&(o.borderType=r),i>0&&(o.colorIndex=i),Object.keys(o).length>0?o:null}function Nf(t,e,n){let r=e+1;if(r+24>t.length||n-1<24)return null;let i={},o=["top","left","bottom","right","insideH","insideV"];for(let a=0;a<6;a++){let s=pn(t,r+a*4);s&&(i[o[a]]=s)}return i}function ht(t){return Math.round(t/20*100)/100}function na(t,e,n,r,i){let o=n-e;if(o<=0||t.length===0)return{};let a=0,s=0,c=0,l=0,f=0,u=0,p=0,h=0,m=0,d=0,A,y,C,w=0,k=t.length;for(;w<k;){let I=w+k>>1;t[I].cpEnd>e?k=I:w=I+1}for(let I=w;I<t.length;I++){let S=t[I];if(S.cpStart>=n)break;let P=S.cpStart>e?S.cpStart:e,v=S.cpEnd<n?S.cpEnd:n;if(v<=P)continue;let D=v-P,T=S.istd!==void 0?i?.get(S.istd):void 0,R=T?{...T,...S.format}:S.format;if(R.bold&&(a+=D),R.italic&&(s+=D),R.underline&&(c+=D),R.strikethrough&&(l+=D),R.superscript&&(f+=D),R.subscript&&(u+=D),R.smallCaps&&(p+=D),R.allCaps&&(h+=D),R.fontSize!==void 0&&(m+=R.fontSize*D,d+=D),R.color&&!A&&(A=R.color),R.highlight&&!y&&(y=R.highlight),S.fontIndex!==void 0&&r&&!C){let b=r[S.fontIndex];b&&(C=b)}!C&&R.fontName&&(C=R.fontName)}let F={};return a>o*.5&&(F.bold=!0),s>o*.3&&(F.italic=!0),c>o*.3&&(F.underline=!0),l>o*.3&&(F.strikethrough=!0),f>o*.3&&(F.superscript=!0),u>o*.3&&(F.subscript=!0),p>o*.5&&(F.smallCaps=!0),h>o*.5&&(F.allCaps=!0),d>o*.5&&d>0&&(F.fontSize=Math.round(m/d)),A&&(F.color=A),y&&(F.highlight=y),C&&(F.fontName=C),F}function ra(t,e,n){let r=[];for(let i of n){let o=i.compressed?1:2,a=i.fcStart+(i.cpEnd-i.cpStart)*o,s=Math.max(t,i.fcStart),c=Math.min(e,a);if(c<=s)continue;let l=i.cpStart+Math.floor((s-i.fcStart)/o),f=i.cpStart+Math.ceil((c-i.fcStart)/o);f>l&&r.push({cpStart:l,cpEnd:f})}return r}function ia(t,e,n){if(n<12||e<0||e+n>t.length)return[];let r=Math.floor((n-4)/8);if(r<=0||r>1e5)return[];let i=[];for(let o=0;o<r;o++){let a=Ie(t,e+o*4),s=Ie(t,e+(o+1)*4);if(s<=a)return[];let l=Ie(t,e+(r+1)*4+o*4)&4194303;i.push({fcStart:a,fcEnd:s,pn:l})}return i}function oa(t,e,n,r,i){if(i.length===0)return[];let o=ia(t,n,r);if(o.length===0)return[];let a=[];for(let s of o){let c=s.pn*512;if(c+512>e.length)continue;let l=e[c+511];if(!(l===0||(l+1)*4+l>511))for(let f=0;f<l;f++){let u=Ie(e,c+f*4),p=Ie(e,c+(f+1)*4);if(p<=u)continue;let h=e[c+(l+1)*4+f];if(h===0)continue;let m=c+h*2;if(m>=c+511)continue;let d=e[m];if(d===0||m+1+d>c+512)continue;let{format:A,fontIndex:y,revision:C,isSpecial:w,fcPic:k,istd:F}=Tt(e,m+1,d);if(!(Object.keys(A).length===0&&y===void 0&&!C&&!w&&k===void 0&&F===void 0))for(let I of ra(u,p,i)){let S={cpStart:I.cpStart,cpEnd:I.cpEnd,format:A,fontIndex:y,revision:C};w&&(S.isSpecial=!0),k!==void 0&&(S.fcPic=k),F!==void 0&&(S.istd=F),a.push(S)}}}return a.sort((s,c)=>s.cpStart-c.cpStart||s.cpEnd-c.cpEnd),a}function aa(t,e,n,r,i){if(i.length===0)return[];let o=ia(t,n,r);if(o.length===0)return[];let a=[];for(let s of o){let c=s.pn*512;if(c+512>e.length)continue;let l=e[c+511];if(!(l===0||(l+1)*4+l*13>511))for(let f=0;f<l;f++){let u=Ie(e,c+f*4),p=Ie(e,c+(f+1)*4);if(p<=u)continue;let h=e[c+(l+1)*4+f*13];if(h===0)continue;let m=c+h*2;if(m>=c+511)continue;let d=e[m],A;if(d===0?(A=e[m+1]*2,m+=2):(A=d*2-1,m+=1),A<2||m+A>c+512)continue;let y=we(e,m),C=A-2,{format:w,ilvl:k,ilst:F,ilfo:I,table:S}=un(e,m+2,C);for(let P of ra(u,p,i)){let v={cpStart:P.cpStart,cpEnd:P.cpEnd,format:w,istd:y};k!==void 0&&(v.ilvl=k),F!==void 0&&(v.ilst=F),I!==void 0&&(v.ilfo=I),S&&(v.table=S),a.push(v)}}}return a.sort((s,c)=>s.cpStart-c.cpStart||s.cpEnd-c.cpEnd),a}var Gt={0:{name:"Normal",type:"paragraph"},1:{name:"Heading 1",type:"paragraph"},2:{name:"Heading 2",type:"paragraph"},3:{name:"Heading 3",type:"paragraph"},4:{name:"Heading 4",type:"paragraph"},5:{name:"Heading 5",type:"paragraph"},6:{name:"Heading 6",type:"paragraph"},7:{name:"Heading 7",type:"paragraph"},8:{name:"Heading 8",type:"paragraph"},9:{name:"Heading 9",type:"paragraph"},10:{name:"Index 1",type:"paragraph"},11:{name:"Index 2",type:"paragraph"},12:{name:"Index 3",type:"paragraph"},13:{name:"TOC 1",type:"paragraph"},14:{name:"TOC 2",type:"paragraph"},15:{name:"TOC 3",type:"paragraph"},16:{name:"TOC 4",type:"paragraph"},17:{name:"TOC 5",type:"paragraph"},18:{name:"TOC 6",type:"paragraph"},19:{name:"TOC 7",type:"paragraph"},20:{name:"TOC 8",type:"paragraph"},21:{name:"TOC 9",type:"paragraph"},22:{name:"Normal Indent",type:"paragraph"},23:{name:"Footnote Text",type:"paragraph"},24:{name:"Footnote Reference",type:"character"},25:{name:"Header",type:"paragraph"},26:{name:"Footer",type:"paragraph"},27:{name:"Index Heading",type:"paragraph"},28:{name:"Caption",type:"paragraph"},29:{name:"Table of Figures",type:"paragraph"},30:{name:"Endnote Reference",type:"character"},31:{name:"Endnote Text",type:"paragraph"},32:{name:"Table of Authorities",type:"paragraph"},33:{name:"Macro Text",type:"paragraph"},34:{name:"ATOth",type:"paragraph"},35:{name:"ATNRef",type:"character"},37:{name:"Hyperlink",type:"character"},38:{name:"Followed Hyperlink",type:"character"},39:{name:"Annotation Reference",type:"character"},40:{name:"Line Number",type:"paragraph"},41:{name:"Page Number",type:"character"},42:{name:"No List",type:"paragraph"},43:{name:"Note Heading",type:"paragraph"},44:{name:"Note Body",type:"paragraph"},64:{name:"Comment Reference",type:"character"},65:{name:"Comment Subject",type:"paragraph"},66:{name:"Comment Text",type:"paragraph"},67:{name:"Bookmark Reference",type:"character"},105:{name:"Strong",type:"character"},106:{name:"Emphasis",type:"character"},107:{name:"Default Paragraph Font",type:"character"},126:{name:"Subtitle",type:"paragraph"},127:{name:"Title",type:"paragraph"}};function Te(t,e){return e<0||e+2>t.length?0:t[e]|t[e+1]<<8}function sa(t,e,n){if(e<0||e+n>t.length)return"";let r="";for(let i=0;i+1<n;i+=2){let o=t[e+i]|t[e+i+1]<<8;if(o===0)break;r+=String.fromCharCode(o)}return r}function Zn(t,e,n){if(n<=0||e<0||e+n>t.length)return[];let r=e+n,i=Te(t,e);if(i>=6&&e+2+i<=r){let o=e+2,a=Te(t,o),s=Te(t,o+2);if(a>0&&a<=1e4&&s>=8&&s<=32){let c=zf(t,e+2+i,r,a,s);if(c.length>0)return Of(c),c}}return Uf(t,e,n)}function Of(t){if(!(t.length>=10))for(let e=0;e<50;e++){let n=Gt[e];n&&!t.find(r=>r.istd===e)&&t.push({istd:e,name:n.name,type:n.type})}}function zf(t,e,n,r,i){let o=[],a=e;for(let s=0;s<r&&a+2<=n;s++){let c=Te(t,a);if(a+=2,c===0){let P=Gt[s];o.push({istd:s,name:P?.name||`Style ${s}`,type:P?.type||"unknown"});continue}if(a+c>n||c<i)break;let l=a,f=l+c,u=Te(t,l+2),p=Te(t,l+4),h=u&15,m=u>>4&4095,d=p&15,A="unknown";h===1?A="paragraph":h===2?A="character":h===3?A="table":h===4&&(A="numbering");let y=l+i,C="";if(y+2<=f){let P=Te(t,y);y+=2,P>0&&P<256&&y+P*2<=f&&(C=sa(t,y,P*2)),y+=P*2+2}y-l&1&&y++;let w,k,F;if(h===1&&d>=1&&y+2<=f){let P=Te(t,y);if(P>=2&&y+2+P<=f){let v=P-2;if(v>0&&(k=un(t,y+4,v).format),y+=2+P,y-l&1&&y++,d>=2&&y+2<=f){let D=Te(t,y);if(D>0&&y+2+D<=f){let T=Tt(t,y+2,D);w=T.format,F=T.fontIndex}}}}else if(h===2&&d>=1&&y+2<=f){let P=Te(t,y);if(P>0&&y+2+P<=f){let v=Tt(t,y+2,P);w=v.format,F=v.fontIndex}}let I=Gt[s],S={istd:s,name:C||I?.name||`Style ${s}`,type:A};m!==4095&&m!==s&&(S.istdBase=m),w&&Object.keys(w).length>0&&(S.charFormat=w),k&&Object.keys(k).length>0&&(S.paraFormat=k),F!==void 0&&(S.fontIndex=F),o.push(S),a=f,c&1&&a++}return o}function er(t,e){let n=[],r=new Set,i=e;for(let a=0;a<16&&!r.has(i);a++){r.add(i);let s=t.find(c=>c.istd===i);if(!s||(n.push(s),s.istdBase===void 0))break;i=s.istdBase}let o={};for(let a=n.length-1;a>=0;a--){let s=n[a];s.charFormat&&Object.keys(s.charFormat).length>0&&(o.charFormat={...o.charFormat,...s.charFormat}),s.paraFormat&&Object.keys(s.paraFormat).length>0&&(o.paraFormat={...o.paraFormat,...s.paraFormat}),s.fontIndex!==void 0&&(o.fontIndex=s.fontIndex)}return o}function Uf(t,e,n){if(n<=0||e<0||e+n>t.length)return[];let r=[];try{let i=e;if(i+4>e+n)return[];let o=Te(t,i);if(i+=4,o===0||o>1e4)return[];for(let a=0;a<o&&i+2<=e+n;a++){let s=Te(t,i);if(s===0||i+2+s>e+n){let k=Gt[a];r.push({istd:a,name:k?.name||`Style ${a}`,type:k?.type||"unknown"}),i+=2;continue}let c=i+2,l=c+s,f=c,u=Te(t,f);f+=2;let p=t[f]&255;f+=2;let h="unknown";p===1?h="paragraph":p===2?h="character":p===3?h="table":p===4&&(h="numbering");let m="";if(f+2<=l){let k=Te(t,f);f+=2,k>0&&k<256&&f+k*2<=l&&(m=sa(t,f,k*2),f+=k*2)}f+=9;let d,A,y;if(h==="paragraph"&&l-f>10)for(let k=f;k+3<l;k++){let F=t[k];if(F<1||F>2)continue;let I=k+1,S=l;if(I+2<=S){let P=Te(t,I);if(P>=4&&P<=1024&&I+P<=S){let v=P-4;v>0&&(A=un(t,I+4,v).format),I+=P}else continue}if(F>=2&&I+2<=S){let P=Te(t,I);if(P>=2&&P<=1024&&I+P<=S){let v=P-2;if(v>0){let D=Tt(t,I+2,v);d=D.format,y=D.fontIndex}I+=P}}if(A!==void 0||d!==void 0)break}else if(h==="character"&&l-f>6)for(let k=f;k+3<l;k++){if(t[k]!==1)continue;let I=k+1,S=l;if(I+2<=S){let P=Te(t,I);if(P>=2&&P<=1024&&I+P<=S){let v=P-2;if(v>0){let D=Tt(t,I+2,v);d=D.format,y=D.fontIndex}break}}}let C=Gt[a],w={istd:a,name:m||C?.name||`Style ${a}`,type:h};u!==0&&u!==65535&&u!==a&&(w.istdNext=u),d&&Object.keys(d).length>0&&(w.charFormat=d),A&&Object.keys(A).length>0&&(w.paraFormat=A),y!==void 0&&(w.fontIndex=y),r.push(w),i=l}if(r.length<10)for(let a=0;a<50;a++){let s=Gt[a];s&&!r.find(c=>c.istd===a)&&r.push({istd:a,name:s.name,type:s.type})}}catch{}return r}var $f=[{name:"Default",patterns:["Normal","Heading 1","Heading 2","Heading 3"]},{name:"Elegant",patterns:["Elegant","Elegant Heading","Elegant Title"]},{name:"Formal",patterns:["Formal","Formal Heading","Formal Title"]},{name:"Modern",patterns:["Modern","Modern Heading","Modern Title"]},{name:"Professional",patterns:["Professional","Professional Heading"]},{name:"Simple",patterns:["Simple","Simple Heading"]},{name:"Traditional",patterns:["Traditional","Traditional Heading"]}];function ei(t){let e=t.map(r=>r.name.toLowerCase());for(let r of $f)if(r.patterns.filter(o=>{let a=o.toLowerCase();return e.includes(a)||e.some(s=>s.includes(a))}).length>=2)return{name:r.name};return t.some(r=>ti(r.name)!==null)&&t.length>=5?{name:"Default",isCustom:!1}:t.length>20?{name:"Custom",isCustom:!0}:null}function ti(t){let e=t.match(/^heading\s*(\d+)$/i);if(e){let r=parseInt(e[1],10);if(r>=1&&r<=9)return r}let n=t.match(/^标题\s*(\d+)$/);if(n){let r=parseInt(n[1],10);if(r>=1&&r<=9)return r}return null}function Hf(t,e){return e<0||e+2>t.length?0:t[e]|t[e+1]<<8}function Wf(t,e,n){let r=[];for(let i=0;i<n&&e+i*2+1<t.length;i++){let o=t[e+i*2]|t[e+i*2+1]<<8;if(o===0)break;r.push(String.fromCharCode(o))}return r.join("")}function ni(t,e,n){if(n<=0||e<0||e+n>t.length)return[];let r=[],i=e;if(i+2>e+n)return[];let o=Hf(t,i);if(i+=2,o>1e3)return[];for(let a=0;a<o&&i<e+n;a++){let s=t[i],c=s+1;if(s<17||i+c>e+n){i+=1;continue}let l=s>=40?40:18,f=i+l,u=Math.max(0,Math.floor((c-l)/2)),p=Wf(t,f,u);r.push(p||`Font${a}`),i+=c}return r}function jt(t,e){return e<0||e+2>t.length?0:t[e]|t[e+1]<<8}function ri(t,e){return e<0||e+4>t.length?0:(t[e]|t[e+1]<<8|t[e+2]<<16|t[e+3]<<24)>>>0}function ca(t,e){let n=jt(t,e);return n>32767?n-65536:n}function la(t){switch(t){case 0:return"decimal";case 1:return"upper-roman";case 2:return"lower-roman";case 3:return"upper-alpha";case 4:return"lower-alpha";case 5:return"ordinal";case 6:return"cardinal-text";case 7:return"ordinal-text";case 10:return"cjk-ideographic";case 11:return"cjk-thousand";case 12:return"cjk-legal";case 16:return"cjk-period";case 18:return"circlenumber";case 23:return"disc";case 24:return"circle";case 25:return"square";case 255:return"none";default:return`nfc-${t}`}}function Gf(t,e,n){let r=jt(t,e),i=t[e+2]&255,o=i>=23&&i<=25,a=0,s=0;if(e+40<n){let c=t[e+37]&255,l=t[e+38]&255,f=e+40+c,u=f+l;if(u<=n){let m=f;for(;m+2<=u;){let d=jt(t,m),A=m+2,y=Vn(d,t,A);if(y<=0||A+y>u)break;d===33807?a=ca(t,A):d===33809&&(s=ca(t,A)),m=A+y}}let p=u,h="";if(p+2<=n){let m=jt(t,p);for(let d=0;d<m&&p+2+d*2+1<n;d++){let A=jt(t,p+2+d*2);if(A===0)break;h+=String.fromCharCode(A)}}return{nfc:la(i),startAt:r,numberText:h,isBullet:o,dxaIndent:a,dxaFirstLine:s}}return{nfc:la(i),startAt:r,numberText:"",isBullet:o,dxaIndent:0,dxaFirstLine:0}}function fa(t,e,n){if(n<=0||e<0||e+n>t.length)return[];let r=[],i=e,o=e+n;for(;i+28<o&&r.length<1e3;){let a=ri(t,i),s=ri(t,i+4),c=t[i+26]!==0,l=c?1:9,f=i+28,u=[];for(let p=0;p<l&&!(f+40>=o);p++){let h=t[f+37]&255,m=t[f+38]&255,d=f+40+h+m,A=0;d+2<=o&&(A=2+jt(t,d)*2);let y=40+h+m+A,C=Gf(t,f,Math.min(f+y,o));u.push(C),f+=y,y%2!==0&&f++}r.push({lsid:a,tplc:s,fSimpleList:c,levels:u}),i=f}return r}function ii(t,e,n=0){if(e<0||e>=t.length)return null;let r=t[e];(n<0||n>=r.levels.length)&&(n=0);let i=r.levels[n];return i?{listType:i.isBullet||i.nfc==="none"||i.nfc==="disc"||i.nfc==="circle"||i.nfc==="square"?"unordered":"ordered",listStyle:i.nfc,listLevel:n}:null}function pa(t,e,n){if(n<=0||e<0||e+n>t.length)return[];let r=Math.floor((n-4)/12);if(r<=0||r>1e4)return[];let i=[],o=e+(r+1)*4;for(let a=0;a<r;a++){let s=o+a*8;if(s+8>e+n)break;let c=ri(t,s),l=t[s+4]&255;i.push({lsid:c,clfoLvl:l})}return i}function ua(t,e,n,r=0){let i=n-1;if(i<0||i>=e.length)return null;let o=e[i],a=t.findIndex(s=>s.lsid===o.lsid);return a<0?null:ii(t,a,r)}function jf(t,e){return e<0||e+4>t.length?0:(t[e]|t[e+1]<<8|t[e+2]<<16|t[e+3]<<24)>>>0}function nr(t,e,n){if(n<=0||e<0||e+n>t.length)return[];let r=Math.floor((n-4)/6);if(r<=0||r>1e4)return[];let i=[],o=e+(r+1)*4;for(let a=0;a<r;a++){let s=jf(t,e+a*4),c=t[o+a*2]&255,l=t[o+a*2+1]&255;i.push({cp:s,ch:c,flt:l})}return i}function da(t,e,n){return Yt(t,e,n).filter(i=>i.flt===37&&(i.url||i.instruction.includes("HYPERLINK")))}function Yt(t,e,n){let r=[],i=0;for(;i+2<t.length;){let o=t[i],a=t[i+1],s=t[i+2];if(o.ch!==19||a.ch!==20||s.ch!==21){i++;continue}let c=o.cp+1,l=a.cp,f=a.cp+1,u=s.cp,p="";if(n&&l>c){let d=c*2,A=l*2;d<n.length&&A<=n.length&&(p=Jf(n,d,A-d))}let h="";u>f&&(h=e.slice(f,u));let m={cpStart:o.cp,cpEnd:s.cp+1,flt:o.flt,instruction:p,result:h};if(o.flt===37){let d=p.match(/HYPERLINK\s+"([^"]+)"/i);d&&(m.url=d[1])}else o.flt===19?(m.tocEntries=qf(h),m.tocOptions=Yf(p)):o.flt===14&&(m.indexEntries=Xf(h));r.push(m),i+=3}return r}function Yf(t){let e={};if(!t)return e;let n=t.match(/\\o\s+"?(\d+)-(\d+)"?/i);n&&(e.outlineLevels={start:parseInt(n[1],10),end:parseInt(n[2],10)});let r=t.match(/\\t\s+"([^"]+)"/i);r&&(e.customStyles=r[1]);let i=t.match(/\\p\s+"([^"]+)"/i);i&&(e.separator=i[1]);let o=t.match(/\\l\s+"?(\d+)-(\d+)"?/i);return o&&(e.levelsOnly={start:parseInt(o[1],10),end:parseInt(o[2],10)}),/\\f\b/i.test(t)&&(e.includeTc=!0),/\\h\b/i.test(t)&&(e.hyperlinks=!0),/\\n\b/i.test(t)&&(e.hidePageNumbers=!0),/\\z\b/i.test(t)&&(e.hideTabLeader=!0),/\\u\b/i.test(t)&&(e.useAppliedOutlineLevel=!0),e}function qf(t){let e=[],n=t.split(`
`).filter(r=>r.trim());for(let r of n){let i=r.trim();if(!i)continue;let o=Kf(i);o&&e.push(o)}return e}function Xf(t){let e=[],n=t.split(`
`).filter(i=>i.trim()),r="";for(let i of n){let o=i.trim();if(!o)continue;let s=i.length-o.length>=2,c=/^(.*?)\.{3,}\s*(\d+)$/,l=o.match(c);if(l){let f=l[1].trim(),u=l[2];s&&r?e.push({mainTerm:r,subTerm:f,pageNumber:u}):(r=f,e.push({mainTerm:f,pageNumber:u}))}else{let f=/^(.*?)\t+(\d+)$/,u=o.match(f);if(u){let p=u[1].trim(),h=u[2];s&&r?e.push({mainTerm:r,subTerm:p,pageNumber:h}):(r=p,e.push({mainTerm:p,pageNumber:h}))}else o.length>0&&(s&&r?e.push({mainTerm:r,subTerm:o}):(r=o,e.push({mainTerm:o})))}}return e}function Kf(t){let e=/^(.*?)\.{3,}\s*(\d+)$/,n=t.match(e);if(n)return{level:tr(n[1].trim()),text:n[1].trim(),pageNumber:n[2]};let r=/^(.*?)\t+(\d+)$/,i=t.match(r);if(i)return{level:tr(i[1].trim()),text:i[1].trim(),pageNumber:i[2]};let o=/^(.*?)\s{2,}(\d+)$/,a=t.match(o);return a?{level:tr(a[1].trim()),text:a[1].trim(),pageNumber:a[2]}:t.length>0?{level:tr(t),text:t}:null}function tr(t){let e=/^(heading|标题)\s*(\d+)/i,n=t.match(e);if(n){let r=parseInt(n[2],10);return Math.max(1,Math.min(9,r))}return 1}function Jf(t,e,n){let r="",i=Math.min(e+n,t.length);for(let o=e;o+1<i;o+=2){let a=t[o]|t[o+1]<<8;if(a===0)break;r+=String.fromCharCode(a)}return r}function ha(t,e,n){let r={},i=Yt(t,e,n);for(let o of i){let a=o.result.trim();if(a)switch(o.flt){case 1:r.author||(r.author=a);break;case 5:r.title||(r.title=a);break;case 7:r.subject||(r.subject=a);break;case 8:r.keywords||(r.keywords=a);break;case 9:r.comments||(r.comments=a);break;case 11:r.lastSavedBy||(r.lastSavedBy=a);break;case 13:r.createDate||(r.createDate=a);break;case 15:r.lastSavedDate||(r.lastSavedDate=a);break;case 16:r.printDate||(r.printDate=a);break;case 29:r.date||(r.date=a);break;case 30:r.time||(r.time=a);break;case 42:r.revisionNumber||(r.revisionNumber=a);break}}return r}var Vf=[{keyword:"SECTIONPAGES",type:"sectionPages"},{keyword:"NUMPAGES",type:"numPages"},{keyword:"PAGE",type:"page"},{keyword:"SECTION",type:"section"}];function ga(t,e,n){let r=Yt(t,e,n),i=[];for(let o of r){let a=o.instruction.trim();if(!a)continue;let s=a.match(/^(\S+)/);if(!s)continue;let c=s[1].toUpperCase();for(let{keyword:l,type:f}of Vf)if(c===l){i.push({cpStart:o.cpStart,cpEnd:o.cpEnd,type:f,instruction:a,result:o.result});break}}return i}var Zf=[{keyword:"NOTEREF",type:"noteref"},{keyword:"REF",type:"ref"}];function ep(t){let e=t.trim().split(/\s+/).filter(i=>i.length>0),n=[],r="";for(let i=1;i<e.length;i++){let o=e[i];o.startsWith("\\")?n.push(o):r?r+=" "+o.replace(/^"|"$/g,""):r=o.replace(/^"|"$/g,"")}return{targetBookmarkName:r,switches:n}}function ma(t,e,n){let r=Yt(t,e,n),i=[];for(let o of r){let a=o.instruction.trim();if(!a)continue;let s=a.match(/^(\S+)/);if(!s)continue;let c=s[1].toUpperCase();for(let{keyword:l,type:f}of Zf)if(c===l){let{targetBookmarkName:u,switches:p}=ep(a);if(!u)break;i.push({cpStart:o.cpStart,cpEnd:o.cpEnd,type:f,instruction:a,targetBookmarkName:u,result:o.result,switches:p});break}}return i}function rr(t,e){return(t[e]|t[e+1]<<8)&65535}function je(t,e){return(t[e]|t[e+1]<<8|t[e+2]<<16|t[e+3]<<24)>>>0}function tp(t,e){return t[e]|t[e+1]<<8|t[e+2]<<16|t[e+3]<<24}function np(t,e){let n=BigInt(je(t,e));return BigInt(je(t,e+4))<<32n|n}function rp(t,e){let n=e;for(;n<t.length&&t[n]!==0;)n++;return new TextDecoder("latin1").decode(t.subarray(e,n))}function ip(t,e){let n=je(t,e);if(n===0)return"";let r=t.subarray(e+4,e+4+n),i=r.length;return i>=2&&r[i-2]===0&&r[i-1]===0&&(i-=2),new TextDecoder("utf-16le").decode(r.subarray(0,i))}function op(t,e,n){switch(n){case 0:case 1:return{value:null,size:0};case 2:return{value:rr(t,e),size:2};case 3:case 19:return{value:tp(t,e),size:4};case 4:return{value:new DataView(t.buffer,t.byteOffset+e,4).getFloat32(0,!0),size:4};case 5:return{value:new DataView(t.buffer,t.byteOffset+e,8).getFloat64(0,!0),size:8};case 11:return{value:rr(t,e)!==0,size:2};case 64:case 20:case 21:return{value:np(t,e),size:8};case 30:{let r=rp(t,e),i=r.length+1;return{value:r,size:i+(4-i%4)%4}}case 31:{let r=je(t,e);return{value:ip(t,e),size:4+r}}case 65:{let r=je(t,e);return{value:t.subarray(e+4,e+4+r),size:4+r}}default:return{value:void 0,size:4}}}function xa(t){if(t.length<48)return null;let e=rr(t,0);if(e!==65534&&e!==65279)return null;let n=je(t,24);if(n===0||n>10)return null;let r=je(t,44);return r===0||r>=t.length?null:ba(t,r)}function Aa(t){if(t.length<48)return null;let e=rr(t,0);if(e!==65534&&e!==65279)return null;let n=je(t,24);if(n===0||n>10)return null;let r=je(t,44);return r===0||r>=t.length?null:ba(t,r,!0)}function ba(t,e,n=!1){if(e+8>t.length)return null;let r=je(t,e+4);if(r===0||r>100)return null;let i={};for(let o=0;o<r;o++){let a=e+8+o*8;if(a+8>t.length)break;let s=je(t,a),c=je(t,a+4),l=e+c;if(l+4>t.length)continue;let f=je(t,l),{value:u}=op(t,l+4,f);n?sp(i,s,u):ap(i,s,u)}return i}function ap(t,e,n){switch(e){case 2:typeof n=="string"&&(t.title=n);break;case 3:typeof n=="string"&&(t.subject=n);break;case 4:typeof n=="string"&&(t.author=n);break;case 5:typeof n=="string"&&(t.keywords=n);break;case 6:typeof n=="string"&&(t.comments=n);break;case 7:typeof n=="string"&&(t.template=n);break;case 8:typeof n=="string"&&(t.lastAuthor=n);break;case 9:typeof n=="string"&&(t.revisionNumber=n);break;case 10:(typeof n=="bigint"||typeof n=="number")&&(t.editTime=Number(n)/6e8);break;case 11:(typeof n=="bigint"||typeof n=="number")&&(t.lastPrinted=Number(n));break;case 12:(typeof n=="bigint"||typeof n=="number")&&(t.createdTime=Number(n));break;case 13:(typeof n=="bigint"||typeof n=="number")&&(t.lastSavedTime=Number(n));break;case 14:typeof n=="number"&&(t.pageCount=n);break;case 15:typeof n=="number"&&(t.wordCount=n);break;case 16:typeof n=="number"&&(t.charCount=n);break;case 24:typeof n=="string"&&(t.appName=n);break;case 17:n instanceof Uint8Array&&(t.thumbnail=n);break}}function sp(t,e,n){switch(e){case 2:typeof n=="string"&&(t.category=n);break;case 3:typeof n=="string"&&(t.presentationFormat=n);break;case 4:typeof n=="number"&&(t.byteCount=n);break;case 5:typeof n=="number"&&(t.lineCount=n);break;case 6:typeof n=="number"&&(t.paragraphCount=n);break;case 7:typeof n=="number"&&(t.slideCount=n);break;case 8:typeof n=="number"&&(t.noteCount=n);break;case 9:typeof n=="number"&&(t.hiddenCount=n);break;case 14:typeof n=="string"&&(t.manager=n);break;case 15:typeof n=="string"&&(t.company=n);break;case 17:typeof n=="number"&&(t.charCountWithSpaces=n);break;case 19:typeof n=="boolean"&&(t.sharedDoc=n);break}}function ya(t){return t?!!(t.title||t.subject||t.author||t.keywords||t.comments||t.lastAuthor||t.pageCount||t.wordCount||t.charCount||t.category||t.company||t.manager||t.template||t.appName||t.revisionNumber):!1}function wa(t){if(!t||t.length<2)return M.warn("DOP 数据太短，无法解析"),null;try{let e=t[0],n=t[1],r={facingPages:(e&1)!==0,titlePage:(e&2)!==0,pmhMain:(e&4)!==0,ftnRestart:(e&16)!==0,ftnEnd:(e&32)!==0,ftnAtEnd:(e&64)!==0,trackChanges:(n&1)!==0};return M.log(`DOP: facingPages=${r.facingPages} titlePage=${r.titlePage} pmhMain=${r.pmhMain} trackChanges=${r.trackChanges} ftnRestart=${r.ftnRestart} ftnEnd=${r.ftnEnd} ftnAtEnd=${r.ftnAtEnd}`),r}catch(e){return M.error(`DOP 解析错误: ${e}`),null}}function oi(t,e){return e<0||e+2>t.length?0:t[e]|t[e+1]<<8}function cp(t,e,n){let r=[];for(let i=0;i<n&&e+i*2+1<t.length;i++){let o=t[e+i*2]|t[e+i*2+1]<<8;if(o===0)break;r.push(String.fromCharCode(o))}return r.join("")}function Ca(t,e,n){if(n<=0||e<0||e+n>t.length)return[];let r=e+n,i=e;if(i+4>r)return[];let a=oi(t,i)===65535;i+=2;let s=oi(t,i);if(i+=2,s>1e4)return[];let c=[];for(let l=0;l<s&&i<r&&!(i+2>r);l++){let f=oi(t,i);if(i+=2,a){if(i+f*2>r)break;c.push(cp(t,i,f)),i+=f*2}else{if(i+f>r)break;let u=[];for(let p=0;p<f&&i+p<r;p++)u.push(String.fromCharCode(t[i+p]));c.push(u.join("")),i+=f}}return c}function lp(t,e,n){if(e===void 0||e<0||n===void 0||n<=0||e+n>t.length)return[];let r=Math.floor((n-4)/8);if(r<=0)return[];let i=[],o=e,a=[];for(let s=0;s<=r;s++)a.push(t[o]|t[o+1]<<8|t[o+2]<<16|t[o+3]<<24),o+=4;for(let s=0;s<r;s++){let c=t[o]|t[o+1]<<8;i.push({cpStart:a[s],bklIndex:c}),o+=4}return i}function fp(t,e,n){if(e===void 0||e<0||n===void 0||n<=0||e+n>t.length)return[];let r=Math.floor((n-4)/8);if(r<=0)return[];let i=[],o=e;for(let a=0;a<=r;a++)i.push(t[o]|t[o+1]<<8|t[o+2]<<16|t[o+3]<<24),o+=4;return i}function pp(t,e,n){if(e===void 0||e<0||n===void 0||n<=0||e+n>t.length)return[];let r=e,i=t[r]|t[r+1]<<8;r+=2;let o=i===65535,a=t[r]|t[r+1]<<8;r+=2;let s=[];for(let c=0;c<a&&r<e+n;c++){let l=t[r]|t[r+1]<<8;if(r+=2,l===0){s.push("");continue}let f=Math.max(0,l-1);if(o){let u="";for(let p=0;p<f&&r+1<e+n;p++){let h=t[r]|t[r+1]<<8;u+=String.fromCharCode(h),r+=2}r+=2,s.push(u)}else{let u="";for(let p=0;p<f&&r<e+n;p++)u+=String.fromCharCode(t[r]),r+=1;r+=1,s.push(u)}}return s}function Ea(t,e,n,r,i,o,a){if(!t||t.length===0)return[];let s=lp(t,e,n),c=fp(t,r,i),l=pp(t,o,a);if(s.length===0)return[];M.log(`书签解析: bkf=${s.length} bkl=${c.length} names=${l.length}`);let f=[];for(let u=0;u<s.length;u++){let p=s[u],h=l[u]||`书签${u}`,m=c[p.bklIndex]??p.cpStart;p.cpStart>=m&&p.cpStart!==m||h&&f.push({name:h,cpStart:p.cpStart,cpEnd:m})}return f}var up=45056,dp=45057,hp=45058,gp=45059,mp=45060,xp=45061,Ap=45062,bp=45063,yp=45064,wp=12297,Cp=12298,Ep=12299,Sp=12300,Ip=20491,kp=20492,vp=12303,Fp=45087,Pp=45088,Bp=45089,Tp=45090,Mp=36899,Rp=36900,Dp=45093;function Ct(t){return t/20}function Ye(t,e){return(t[e]|t[e+1]<<8)>>>0}function Sa(t,e){return(t[e]|t[e+1]<<8|t[e+2]<<16|t[e+3]<<24)>>>0}function _p(t,e,n){switch(t>>13&7){case 0:return 1;case 1:return 1;case 2:return 2;case 3:return 4;case 4:return 2;case 5:return 2;case 7:return 3;case 6:return n>=e.length?0:1+e[n];default:return 0}}function Lp(t,e,n){if(e===void 0||e<0||n===void 0||n<=0||e+n>t.length)return[];let r=Math.floor((n-4)/12);if(r<=0)return[];let i=[],o=e,a=[];for(let s=0;s<=r;s++)a.push(Sa(t,o)),o+=4;for(let s=0;s<r;s++){let c=Ye(t,o),l=Sa(t,o+2);i.push({cpStart:a[s],cpEnd:a[s+1],fcSepx:l,fn:c}),o+=8}return i}function Qp(t,e){let n={};if(e===4294967295||e===0||e+2>t.length)return n;let r=Ye(t,e);if(r===0||e+2+r>t.length)return n;let i=e+2,o=i+r,a=i;for(;a+2<=o;){let s=Ye(t,a);if(a+=2,a>o)break;let c=_p(s,t,a);if(c===0||a+c>o)break;switch(s){case hp:case Fp:n.pageWidthPt=Ct(Ye(t,a));break;case gp:case Pp:n.pageHeightPt=Ct(Ye(t,a));break;case mp:case Bp:n.marginLeftPt=Ct(Ye(t,a));break;case xp:case Tp:n.marginRightPt=Ct(Ye(t,a));break;case Ap:case Mp:n.marginTopPt=Ct(Ye(t,a));break;case bp:case Rp:n.marginBottomPt=Ct(Ye(t,a));break;case yp:case Dp:n.gutterPt=Ct(Ye(t,a));break;case wp:{let l=t[a];n.orientation=l===1?"landscape":"portrait";break}case Cp:{let l=t[a],f=["nextPage","evenPage","oddPage","continuous"];n.breakType=f[l]||"nextPage";break}case Sp:n.pageStart=Ye(t,a);break;case Ip:n.columnCount=Ye(t,a);break;case kp:n.columnSpacingPt=Ct(Ye(t,a));break;case up:case dp:case Ep:case vp:default:break}a+=c}return n}function Ia(t,e,n,r){if(!t||t.length===0)return[];if(!e||e.length===0)return[];if(n===void 0||n<0||r===void 0||r<=0)return[];let i=Lp(t,n,r);if(i.length===0)return[];M.log(`分节解析: PlcfSed 解析到 ${i.length} 个节`);let o=[];for(let a=0;a<i.length;a++){let s=i[a],c=Qp(e,s.fcSepx);o.push({cpStart:s.cpStart,cpEnd:s.cpEnd,index:a,...c})}return M.info(`解析到 ${o.length} 个节`),o}function ai(t,e){return e<0||e+2>t.length?0:t[e]|t[e+1]<<8}function or(t,e){return e<0||e+4>t.length?0:(t[e]|t[e+1]<<8|t[e+2]<<16|t[e+3]<<24)>>>0}function ir(t,e){return e<0||e+4>t.length?0:t[e]|t[e+1]<<8|t[e+2]<<16|t[e+3]<<24}function Et(t,e){if(e+8>t.length)return null;let n=t[e]>>6&3,r=(t[e]&63)<<8|t[e+1],i=t[e+2]|t[e+3]<<8,o=or(t,e+4);return{recVer:n,recInstance:r,recType:i,recLen:o}}function Np(t){switch(t>>28&15){case 0:return"rectangle";case 1:return"ellipse";case 2:return"line";case 3:return"freeform";case 4:return"textbox";case 5:return"picture";case 6:return"group";default:return"unknown"}}function Op(t,e){if(e+60>t.length)return null;let n=ir(t,e+4),r=ir(t,e+8),i=ir(t,e+28),o=ir(t,e+32);return{x:n,y:r,width:i,height:o}}function zp(t,e,n){let r=Et(t,e);if(!r||r.recType!==61443)return null;let i=e+8+r.recLen;if(i>t.length)return null;let o={spid:0,type:"unknown",anchorType:"unknown",floating:!0},a=e+8;for(;a<i;){let s=Et(t,a);if(!s)break;let c=a+8,l=c+s.recLen;switch(s.recType){case 4:{if(s.recLen<72)break;let f=or(t,c);o.spid=f,o.type=Np(f);let u=Op(t,c+8);u&&(o.x=u.x,o.y=u.y,o.width=u.width,o.height=u.height);let p=ai(t,c+4);o.floating=(p&1)!==0;break}case 22:case 23:case 24:{if(o.hasPicture=!0,s.recLen>=4){let f=or(t,c)&1073741823;f>0&&(o.fcPic=f)}break}case 16:{if(s.recLen>=8){let f=or(t,c);f>0&&(o.anchorCp=f,o.anchorType="char")}break}}a=l}return o.spid>0?o:null}function Up(t,e){let n=Et(t,e);if(!n||n.recType!==61442)return[];let r=e+8+n.recLen;if(r>t.length)return[];let i=[],o=e+8;for(;o<r;){let a=Et(t,o);if(!a)break;if(a.recType===61443){let s=zp(t,o,e);s&&i.push(s)}o+=8+a.recLen}return i}function ka(t,e){let n=Et(t,e);if(!n||n.recType!==61440)return[];let r=e+8+n.recLen;if(r>t.length)return[];let i=[],o=e+8;for(;o<r;){let a=Et(t,o);if(!a)break;if(a.recType===61442){let s=Up(t,o);i.push(...s)}o+=8+a.recLen}return i}function va(t){if(!t||t.length<64)return[];let e=[],n=new Set;for(let r=0;r<t.length-8;r++){if((ai(t,r)&49152)!==49152)continue;let o=Et(t,r);if(o&&o.recType===61440){let a=ka(t,r);for(let s of a)n.has(s.spid)||(n.add(s.spid),e.push(s))}}return e}function Fa(t){if(!t||t.length<64)return[];let e=[],n=new Set;for(let r=0;r<t.length-8;r++){if((ai(t,r)&49152)!==49152)continue;let o=Et(t,r);if(o&&o.recType===61440){let a=ka(t,r);for(let s of a)n.has(s.spid)||(n.add(s.spid),e.push(s))}}return e}var $p=/^Equation\.\d+/;function Hp(t,e){return e+2>t.length?0:t[e+1]<<8|t[e]}function Wp(t,e){return e+4>t.length?0:t[e+3]<<24|t[e+2]<<16|t[e+1]<<8|t[e]}function Gp(t,e,n){let r=[],i=Math.min(e+n*2,t.length);for(let o=e;o<i;o+=2){let a=Hp(t,o);if(a===0)break;r.push(String.fromCharCode(a))}return r.join("")}function Pa(t){let e=t;return e=e.replace(/\\alpha/g,"\\alpha"),e=e.replace(/\\beta/g,"\\beta"),e=e.replace(/\\gamma/g,"\\gamma"),e=e.replace(/\\delta/g,"\\delta"),e=e.replace(/\\epsilon/g,"\\epsilon"),e=e.replace(/\\zeta/g,"\\zeta"),e=e.replace(/\\eta/g,"\\eta"),e=e.replace(/\\theta/g,"\\theta"),e=e.replace(/\\iota/g,"\\iota"),e=e.replace(/\\kappa/g,"\\kappa"),e=e.replace(/\\lambda/g,"\\lambda"),e=e.replace(/\\mu/g,"\\mu"),e=e.replace(/\\nu/g,"\\nu"),e=e.replace(/\\xi/g,"\\xi"),e=e.replace(/\\pi/g,"\\pi"),e=e.replace(/\\rho/g,"\\rho"),e=e.replace(/\\sigma/g,"\\sigma"),e=e.replace(/\\tau/g,"\\tau"),e=e.replace(/\\upsilon/g,"\\upsilon"),e=e.replace(/\\phi/g,"\\phi"),e=e.replace(/\\chi/g,"\\chi"),e=e.replace(/\\psi/g,"\\psi"),e=e.replace(/\\omega/g,"\\omega"),e=e.replace(/\\Gamma/g,"\\Gamma"),e=e.replace(/\\Delta/g,"\\Delta"),e=e.replace(/\\Theta/g,"\\Theta"),e=e.replace(/\\Lambda/g,"\\Lambda"),e=e.replace(/\\Xi/g,"\\Xi"),e=e.replace(/\\Pi/g,"\\Pi"),e=e.replace(/\\Sigma/g,"\\Sigma"),e=e.replace(/\\Upsilon/g,"\\Upsilon"),e=e.replace(/\\Phi/g,"\\Phi"),e=e.replace(/\\Psi/g,"\\Psi"),e=e.replace(/\\Omega/g,"\\Omega"),e=e.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g,"\\frac{$1}{$2}"),e=e.replace(/\\sqrt\{([^}]+)\}/g,"\\sqrt{$1}"),e=e.replace(/\\sum/g,"\\sum"),e=e.replace(/\\prod/g,"\\prod"),e=e.replace(/\\int/g,"\\int"),e=e.replace(/\\oint/g,"\\oint"),e=e.replace(/\\sumfrom\{([^}]+)\}\{([^}]+)\}/g,"\\sum_{$1}^{$2}"),e=e.replace(/\\prodfrom\{([^}]+)\}\{([^}]+)\}/g,"\\prod_{$1}^{$2}"),e=e.replace(/\\intfrom\{([^}]+)\}\{([^}]+)\}/g,"\\int_{$1}^{$2}"),e=e.replace(/\^([a-zA-Z0-9]+)/g,"^{$1}"),e=e.replace(/_([a-zA-Z0-9]+)/g,"_{$1}"),e=e.replace(/\\sin/g,"\\sin"),e=e.replace(/\\cos/g,"\\cos"),e=e.replace(/\\tan/g,"\\tan"),e=e.replace(/\\cot/g,"\\cot"),e=e.replace(/\\sec/g,"\\sec"),e=e.replace(/\\csc/g,"\\csc"),e=e.replace(/\\log/g,"\\log"),e=e.replace(/\\ln/g,"\\ln"),e=e.replace(/\\exp/g,"\\exp"),e=e.replace(/\\cdot/g,"\\cdot"),e=e.replace(/\\times/g,"\\times"),e=e.replace(/\\div/g,"\\div"),e=e.replace(/\\pm/g,"\\pm"),e=e.replace(/\\mp/g,"\\mp"),e=e.replace(/\\neq/g,"\\neq"),e=e.replace(/\\leq/g,"\\leq"),e=e.replace(/\\geq/g,"\\geq"),e=e.replace(/\\approx/g,"\\approx"),e=e.replace(/\\equiv/g,"\\equiv"),e=e.replace(/\\propto/g,"\\propto"),e=e.replace(/\\infty/g,"\\infty"),e=e.replace(/\\leftarrow/g,"\\leftarrow"),e=e.replace(/\\rightarrow/g,"\\rightarrow"),e=e.replace(/\\leftrightarrow/g,"\\leftrightarrow"),e=e.replace(/\\uparrow/g,"\\uparrow"),e=e.replace(/\\downarrow/g,"\\downarrow"),e=e.replace(/\\deg/g,"^{\\circ}"),e=e.replace(/\\rad/g,""),e=e.replace(/\s+/g," "),e=e.trim(),e}function jp(t){let e=t.data;if(!e||e.length===0)return"";let n=0;if(e.length>=4){let i=Wp(e,0);i>0&&i<e.length&&(n=4)}if(e[n]===255&&e[n+1]===254)return Gp(e,n+2,e.length-n-2);if(e[n]===254&&e[n+1]===255){let i=[];for(let o=n+2;o+1<e.length;o+=2){let a=e[o]<<8|e[o+1];if(a===0)break;i.push(String.fromCharCode(a))}return i.join("")}let r="";for(let i=n;i<e.length&&e[i]!==0;i++)r+=String.fromCharCode(e[i]);return r}function Yp(t,e){let n=`${e}\0Picture`;return t.some(r=>r.name===n&&r.objectType===2)}function Ba(t,e){let n=[],r=t.filter(i=>$p.test(i.name)&&i.objectType===1);for(let i of r){let o=`${i.name}\0EquationText`,a=t.find(s=>s.name===o&&s.objectType===2);if(a)try{let s=e(a);if(!s||!s.data)continue;let c=jp(s);if(!c||c.trim().length===0)continue;let l=Pa(c),f=Yp(t,i.name);n.push({id:n.length+1,eqnText:c.trim(),latex:l,hasPicture:f})}catch(s){M.warn(`解析公式 ${i.name} 失败: ${s}`)}}return n}function Ta(t){let e=[],n=new Uint8Array([239,191,189,239,191,189]);for(let r=0;r<t.length-100;r++){let i=!0;for(let a=0;a<n.length;a++)if(t[r+a]!==n[a]){i=!1;break}if(!i)continue;let o=r+n.length;for(;o+1<t.length&&!(t[o]===0&&t[o+1]===0);)o+=2;if(o-r>10&&o-r<2e3){let a="";for(let s=r;s<o&&!(s+1>=t.length);s+=2){let c=t[s+1]<<8|t[s];if(c===0)break;a+=String.fromCharCode(c)}if(a=a.replace(/[^\x20-\x7E\\]/g,""),a.length>2&&a.includes("\\")){let s=Pa(a);e.push({id:e.length+1,eqnText:a,latex:s})}}}return e}var Ma={"MSGraph.Chart":{type:"msgraph",subtype:"chart"},"MSGraph.Chart.8":{type:"msgraph",subtype:"chart"},"Excel.Sheet":{type:"excel",subtype:"chart"},"Excel.Sheet.8":{type:"excel",subtype:"chart"},"Excel.Sheet.12":{type:"excel",subtype:"chart"},"Excel.Chart":{type:"excel",subtype:"chart"},"Excel.Chart.8":{type:"excel",subtype:"chart"},"Excel.Chart.12":{type:"excel",subtype:"chart"},SmartArt:{type:"smartart",subtype:"process"},"Microsoft.Office.SmartArt":{type:"smartart",subtype:"process"},OrgChart:{type:"smartart",subtype:"orgchart"},"LibreOffice.Chart":{type:"chart",subtype:"chart"},"LibreOffice.ChartDocument":{type:"chart",subtype:"chart"}},Ra=/^Object\.\d+/,Da=/^_\d+$/;function qp(t){let e=t.toLowerCase();if(Da.test(t))return{type:"chart",subtype:"chart"};if(e.includes("libreoffice")&&(e.includes("chart")||e.includes("graphic")))return{type:"chart",subtype:"chart"};if(e.includes("smartart"))return e.includes("orgchart")?{type:"smartart",subtype:"orgchart"}:e.includes("process")?{type:"smartart",subtype:"process"}:e.includes("cycle")?{type:"smartart",subtype:"cycle"}:e.includes("hierarchy")?{type:"smartart",subtype:"hierarchy"}:e.includes("matrix")?{type:"smartart",subtype:"matrix"}:{type:"smartart",subtype:"process"};for(let[n,r]of Object.entries(Ma))if(t.includes(n))return r;return e.includes("excel")||e.includes("sheet")?{type:"excel",subtype:"chart"}:e.includes("graph")||e.includes("chart")?{type:"msgraph",subtype:"chart"}:Ra.test(t)?{type:"oleobject",subtype:"unknown"}:{type:"unknown",subtype:"unknown"}}function Xp(t,e){let n=`${e}\0Picture`;return t.some(r=>r.name===n&&r.objectType===2)}function Kp(t,e){let n=`${e}\0Data`;return t.find(r=>r.name===n&&r.objectType===2)}function Jp(t,e){let n=`${e}\0Picture`;return t.find(r=>r.name===n&&r.objectType===2)}function Vp(t,e,n){if(!n)return;let r=Jp(t,e);if(!(!r||r.size<8))try{let i=n(r);if(!i||!i.data||i.data.length<8)return;let o=Wt(i.data);return o.length>0?qn(o)[0]:void 0}catch(i){M.warn(`提取图表 ${e} 预览图失败: ${i}`);return}}function si(t,e){let n=[],r=t.filter(i=>{if(i.objectType===2||i.objectType===5)return!1;let o=i.name.trim();if(Ra.test(o)||Da.test(o))return!0;for(let a of Object.keys(Ma))if(o.includes(a))return!0;return!!(o.toLowerCase().includes("smartart")||o.toLowerCase().includes("chart")||o.toLowerCase().includes("graph"))});for(let i of r)try{let{type:o,subtype:a}=qp(i.name),s=Xp(t,i.name),c=Kp(t,i.name),l=Vp(t,i.name,e);n.push({id:n.length+1,name:i.name,type:o,subtype:a,hasPicture:s,hasData:!!c,dataSize:c?.size,pictureSize:s?i.size:void 0,objectType:i.objectType,dataUrl:l})}catch(o){M.warn(`解析图表 ${i.name} 失败: ${o}`)}return n}function _a(t){let e=[],n=[new Uint8Array([208,207,17,224]),new Uint8Array([80,75,3,4])];for(let r=0;r<t.length-100;r++)for(let i of n){let o=!0;for(let c=0;c<i.length;c++)if(t[r+c]!==i[c]){o=!1;break}if(!o)continue;let a=r+100;for(;a<t.length&&a-r<1e4&&!(t[a]===0&&t[a+1]===0&&t[a+2]===0&&t[a+3]===0);)a++;let s=a-r;if(s>500){let c=i[0]===208?"oleobject":"excel";e.push({id:e.length+1,name:`Embedded ${c==="excel"?"Excel":"OLE"} Object ${e.length+1}`,type:c,subtype:"chart",hasData:!0,dataSize:s}),r=a+4;break}}return e}var Zp={WordArt:!0,"WordArt.1":!0,"WordArt.2":!0,"WordArt.3":!0,"WordArt.4":!0,"WordArt.5":!0,"WordArt.6":!0,"WordArt.7":!0,"WordArt.8":!0,"WordArt.9":!0,"WordArt.10":!0,"Microsoft.WordArt":!0,"Microsoft.WordArt.2":!0},eu=/^WordArt(?:\.\d+)?$/;function La(t,e){let n=[],r=t.toLowerCase();return(r.includes("gradient")||r.includes("gradientfill"))&&n.push("gradient"),(r.includes("shadow")||r.includes("drop"))&&n.push("shadow"),r.includes("emboss")&&n.push("emboss"),r.includes("bevel")&&n.push("bevel"),r.includes("outline")&&n.push("outline"),r.includes("3d")&&n.push("3d"),r.includes("rotate")&&n.push("rotate"),r.includes("flip")&&n.push("flip"),e&&e.length>0&&(tu(e)&&n.push("gradient"),nu(e)&&n.push("shadow"),ru(e)&&n.push("3d")),n.length===0&&n.push("fill"),n}function tu(t){for(let e=0;e<t.length-16;e++)if(t[e]===16&&t[e+1]===0&&t[e+2]===0&&t[e+3]===0&&t[e+4]===0&&t[e+5]===0&&t[e+6]===0&&t[e+7]===0)return!0;return!1}function nu(t){for(let e=0;e<t.length-8;e++)if(t[e]===75&&t[e+1]===0&&t[e+2]===0&&t[e+3]===0)return!0;return!1}function ru(t){for(let e=0;e<t.length-8;e++)if(t[e]===76&&t[e+1]===0&&t[e+2]===0&&t[e+3]===0)return!0;return!1}function Qa(t){let e=[],n=!1;for(let r=0;r<t.length-1;r++){let i=t[r],o=t[r+1];if(i===0&&o!==0&&o>=32&&o<=126)n=!0,e.push(o),r++;else if(i>=32&&i<=126)e.push(i);else if(n&&i===0&&o===0)break}if(e.length>0)return new TextDecoder("utf-8").decode(new Uint8Array(e))}function Na(t){let e=[];for(let n=0;n<t.length-3;n++){if(t[n]===0&&t[n+1]===0&&t[n+2]===0&&t[n+3]===0)continue;let r=t[n],i=t[n+1],o=t[n+2];if(t[n+3]===255){let s=`#${o.toString(16).padStart(2,"0")}${i.toString(16).padStart(2,"0")}${r.toString(16).padStart(2,"0")}`;e.includes(s)||e.push(s)}n+=3}return e.slice(0,8)}function Oa(t,e){let n=[],r=t.filter(i=>{if(i.objectType!==1)return!1;let o=i.name.trim();if(eu.test(o))return!0;for(let a of Object.keys(Zp))if(o.includes(a))return!0;return!1});for(let i of r)try{let o=e(i),a=La(i.name,o?.data),s=o?Qa(o.data):void 0,c=o?Na(o.data):[];n.push({id:n.length+1,name:i.name,text:s,effects:a,colors:c.length>0?c:void 0,hasPicture:!1})}catch(o){M.warn(`解析 WordArt ${i.name} 失败: ${o}`)}return n}function za(t){let e=[],n=new Uint8Array([0,0,0,0,0,0,0,0]),r=new Uint8Array([224,0,0,0]);for(let i=0;i<t.length-100;i++){let o=!0;for(let p=0;p<r.length;p++)if(t[i+p]!==r[p]){o=!1;break}if(!o)continue;let a=i,s=i+100;for(;s<t.length&&s-i<5e3;){let p=!0;for(let h=0;h<n.length;h++)if(t[s+h]!==n[h]){p=!1;break}if(p)break;s++}let c=t.slice(a,s),l=La("",c),f=Qa(c),u=Na(c);(f||l.length>1||u.length>0)&&(e.push({id:e.length+1,name:`WordArt ${e.length+1}`,text:f,effects:l,colors:u.length>0?u:void 0,hasPicture:!1}),i=s+8)}return e}function iu(t){if(t.format==="unknown")return null;let e="",n=t.data,r=32768;for(let o=0;o<n.length;o+=r){let a=n.subarray(o,Math.min(o+r,n.length));e+=String.fromCharCode.apply(null,Array.from(a))}let i=t.format==="png"?"image/png":t.format==="jpeg"?"image/jpeg":t.format==="gif"?"image/gif":t.format==="bmp"?"image/bmp":"application/octet-stream";return{format:t.format,dataUrl:`data:${i};base64,${btoa(e)}`,widthPx:t.widthPx,heightPx:t.heightPx,floating:t.floating}}function Ua(t,e){let n=[];return t&&(n.push("titleHeader"),n.push("titleFooter")),n.push("oddHeader"),n.push("oddFooter"),e&&(n.push("evenHeader"),n.push("evenFooter")),n}function $a(t,e,n){if(!t||t.length<8)return M.warn("PlcfHdd 数据太短，无法解析"),null;try{let r=Math.floor((t.length-4)/12);if(r<=0)return M.warn(`PlcfHdd 子范围数量无效 (n=${r})`),null;let i=[];for(let c=0;c<=r&&c*4+3<t.length;c++){let l=(t[c*4]|t[c*4+1]<<8|t[c*4+2]<<16|t[c*4+3]<<24)>>>0;i.push(l)}if(i.length<2)return M.warn("PlcfHdd CP 数量不足"),null;let o=Ua(e,n),a=o.length;if(a===0)return{parts:[]};let s=[];for(let c=0;c<a&&c<i.length-1;c++){let l=i[c],f=i[c+1];l>=f||s.push({type:o[c],startCp:l,endCp:f})}return M.log(`PlcfHdd: n=${r} cps=${i.length} activeTypes=${o.length} parts=${s.length} (titlePage=${e} facingPages=${n})`),{parts:s}}catch(r){return M.error(`PlcfHdd 解析错误: ${r}`),null}}function Ha(t,e){if(!t||t.length===0||!e||e.parts.length===0)return null;try{let n={};for(let r of e.parts){let i=Math.max(0,Math.min(r.startCp,t.length)),o=Math.max(i,Math.min(r.endCp,t.length));if(o>i){let a=t.substring(i,o).trim();a&&(n[r.type]=a)}}return Object.keys(n).length>0?n:null}catch(n){return M.error(`页眉页脚文本拆分错误: ${n}`),null}}function Wa(t,e,n=[]){if(!t||t.length===0||!e||e.parts.length===0)return null;try{let r={};for(let i of e.parts){let o=Math.max(0,Math.min(i.startCp,t.length)),a=Math.max(o,Math.min(i.endCp,t.length));if(a<=o)continue;let s=t.substring(o,a).trim(),c=[];for(let l of n)if(l.dataOffset!==void 0){let f=l.dataOffset;if(f>=o&&f<a){let u=iu(l);u&&c.push(u)}}(s||c.length>0)&&(r[i.type]={text:s,images:c.length>0?c:void 0})}return Object.keys(r).length>0?r:null}catch(r){return M.error(`页眉页脚文本和图片拆分错误: ${r}`),null}}function Ga(t,e,n){if(!t||t.trim().length===0)return null;try{let r=Ua(e,n),i=t.split(/[\r\n]+/).map(a=>a.trim()).filter(a=>a.length>0);if(i.length===0)return null;let o={};for(let a=0;a<r.length&&a<i.length;a++)o[r[a]]=i[a];if(i.length>r.length){let a=r.indexOf("oddHeader");if(a>=0){let s=o[r[a]]||"",c=i.slice(r.length).join(`
`);o[r[a]]=s+`
`+c}}return M.log(`页眉页脚启发式拆分: paragraphs=${i.length} activeTypes=${r.length} result=${Object.keys(o).length}`),Object.keys(o).length>0?o:null}catch(r){return M.error(`页眉页脚启发式拆分错误: ${r}`),null}}var ou=10*1024*1024,fe=class fe{constructor(e,n){Ae(this,"buffer");Ae(this,"ole");Ae(this,"text","");Ae(this,"maxScanBytes");this.buffer=e,this.ole=new Gn(e),this.maxScanBytes=n??ou,M.info(`初始化解析器，文件大小: ${e.byteLength} bytes, 扫描上限: ${this.maxScanBytes}`)}parse(){try{if(this.buffer.byteLength>52428800)return{text:"",success:!1,error:Hn()};if(M.info("开始解析 DOC 文件"),!this.ole.isOleFile()){let o=this.ole.getFormatErrorString();return M.error(o),{text:"",success:!1,error:o}}let e=this.ole.parseHeader(),n=this.ole.getFatSectors(e),r=this.ole.getDirectorySectors(e,n),i=this.ole.findWordDocumentStream(r);if(!i){M.error("未找到 WordDocument 流，尝试直接扫描文件内容");let o=this.extractTextFromFullFile();return o.length>0?{text:o,success:!0}:{text:"",success:!1,error:"未找到 WordDocument 流"}}return this.text=this.extractTextWithFib(i,r),this.text.length===0&&(this.text=this.extractTextSimple(i.data)),this.text.length===0?{text:"",success:!1,error:"文档内容为空"}:{text:this.text,success:!0}}catch(e){let n=e instanceof Error?`${e.message}
${e.stack}`:"未知错误";return M.error("解析过程发生异常",n),{text:"",success:!1,error:`解析失败: ${e instanceof Error?e.message:"未知错误"}`}}}parseWithFormat(e){try{if(this.buffer.byteLength>52428800)return{success:!1,error:Hn()};if(M.info("开始解析带格式的 DOC 文件"),e?.("verifying",5),!this.ole.isOleFile())return{success:!1,error:this.ole.getFormatErrorString()};e?.("parsing_fib",15);let n=this.ole.parseHeader(),r=this.ole.getFatSectors(n),i=this.ole.getDirectorySectors(n,r),o=this.ole.findWordDocumentStream(i);if(!o){let m=this.extractTextFromFullFile();return m.length>0?{success:!0,document:{paragraphs:this.createFormattedParagraphsFromText(m)},text:m}:{success:!1,error:"未找到 WordDocument 流"}}e?.("parsing_clx",25);let a=this.extractFormattedText(o,i,e);if(a.paragraphs.length===0){let m=this.extractTextSimple(o.data);return m.length>0?{success:!0,text:m}:{success:!1,error:"文档内容为空"}}e?.("building_paragraphs",80);let s=a.paragraphs.map(m=>m.text).join(`

`),c={paragraphs:a.paragraphs};a.stories&&(c.stories=a.stories),a.hyperlinks&&a.hyperlinks.length>0&&(c.hyperlinks=a.hyperlinks),a.tocEntries&&a.tocEntries.length>0&&(c.toc=a.tocEntries),a.revisions&&a.revisions.length>0&&(c.revisions=a.revisions),a.documentFields&&Object.keys(a.documentFields).length>0&&(c.documentFields=a.documentFields),a.bookmarks&&a.bookmarks.length>0&&(c.bookmarks=a.bookmarks),a.sections&&a.sections.length>0&&(c.sections=a.sections),a.pageFields&&a.pageFields.length>0&&(c.pageFields=a.pageFields),a.crossReferences&&a.crossReferences.length>0&&(c.crossReferences=a.crossReferences),a.shapes&&a.shapes.length>0&&(c.shapes=a.shapes),a.equations&&a.equations.length>0&&(c.equations=a.equations),a.charts&&a.charts.length>0&&(c.charts=a.charts),a.wordArts&&a.wordArts.length>0&&(c.wordArts=a.wordArts),a.indexEntries&&a.indexEntries.length>0&&(c.index=a.indexEntries),a.styles&&a.styles.length>0&&(c.styles=a.styles),a.styleSet&&(c.styleSet=a.styleSet),e?.("extracting_properties",85);let l=this.extractProperties(i);l&&ya(l)&&(c.properties=l);let f=jn(o.data);if(f){let m=this.extractDop(f,i);if(m){let d={};m.facingPages&&(d.facingPages=!0),m.titlePage&&(d.titlePage=!0),m.pmhMain&&(d.pmhMain=!0),m.trackChanges&&(d.trackChanges=!0),m.ftnRestart&&(d.ftnRestart=!0),m.ftnEnd&&(d.ftnEnd=!0),m.ftnAtEnd&&(d.ftnAtEnd=!0),Object.keys(d).length>0&&(c.docFlags=d)}f.wordVersion&&f.wordVersion!=="unknown"&&(c.wordVersion=f.wordVersion)}e?.("extracting_images",92);let u=this.extractImages(i,o.data);u.length>0&&(c.images=u);let p=a.chpxRuns||[],h=this.extractPictures(i,p,o.data);return h.length>0&&(c.pictures=h),e?.("finalizing",100),{success:!0,document:c,text:s}}catch(n){let r=n instanceof Error?`${n.message}
${n.stack}`:"未知错误";return M.error("解析过程发生异常",r),{success:!1,error:`解析失败: ${n instanceof Error?n.message:"未知错误"}`}}}extractTextWithFib(e,n){let r=e.data;if(r.length<32)return"";let i=jn(r);if(!i)return this.extractTextSimple(r);let o=this.readClxData(i,r,n);if(o){if(i.rgCcp.ccpText>0){let s=this.parseClxWithStories(o,r,i.rgCcp);if(s&&s.stories.main.trim().length>0)return s.stories.main.trim()}let a=this.parseClx(o,r);if(a.length>0)return a}if(i.fcMin===0||i.fcMac===0){let a=i.isTextutil?!1:i.fComplex;return this.extractTextWithAutoDetect(r,a)}return this.extractTextSimple(r,{fcMin:i.fcMin,fComplex:i.fComplex})}readClxData(e,n,r){if(e.lcbClx<=0)return null;let i=e.fWhichTblStm?1:0,o=this.ole.findTableStream(r,i);if(o){let a=o.data;if(e.fcClx+e.lcbClx<=a.length)return a.subarray(e.fcClx,e.fcClx+e.lcbClx);M.warn(`表格流中 CLX 越界 (fcClx=${e.fcClx}, lcbClx=${e.lcbClx}, tableLen=${a.length})`)}return e.fcClx+e.lcbClx<=n.length?(M.warn("回退到 WordDocument 流读取 CLX（规范上应在 0Table/1Table）"),n.subarray(e.fcClx,e.fcClx+e.lcbClx)):null}readTableStream(e,n){let r=e.fWhichTblStm?1:0,i=this.ole.findTableStream(n,r);return i&&i.data.length>0?i.data:null}extractTextWithAutoDetect(e,n){let r=this.detectEncodingFromBinary(e);if(r!==null)return this.extractTextSimple(e,{fcMin:0,fComplex:r});let i=this.extractTextSimple(e,{fcMin:0,fComplex:!0}),o=this.extractTextSimple(e,{fcMin:0,fComplex:!1}),a=this.scorePlainText(i),s=this.scorePlainText(o);return M.log(`自动检测编码评分 - 8-bit: ${a}, UTF-16LE: ${s}`),n?a>=s*.4?i:o:s>=a*.4?o:i}static isValidPrintableChar(e){return!(e<32||e===127||e>=128&&e<=159||e>=55296&&e<=57343||e>=64976&&e<=65007||(e&65534)===65534)}static scanUtf16Char(e,n,r){if(n+2>r)return null;let i=e[n],o=e[n+1];if(i===13&&o===0)return null;if(i===10&&o===0)return{ch:"",advance:2};if(i===9&&o===0)return{ch:"	",advance:2};if(i===1&&o===0)return{ch:"",advance:2};let a=o<<8|i;return o===0&&i>=32&&i<=126?{ch:String.fromCharCode(i),advance:2}:a>=13312&&a<=40959?{ch:String.fromCharCode(a),advance:2}:fe.isValidPrintableChar(a)?{ch:String.fromCharCode(a),advance:2}:null}extractTextSimple(e,n){let r=[],i="",o=Math.min(e.length,this.maxScanBytes),a=n?.fcMin??0;if(n?.fComplex??!1)for(let p=a;p<o;p++){let h=e[p];if(h===13){i.trim().length>=2&&r.push(i.trim()),i="";continue}if(h===9){i+="	";continue}h===10||h===0||h>=32&&(i+=String.fromCharCode(h))}else for(let p=a;p<o-1;p++){let h=e[p],m=e[p+1];if(h===13&&m===0){i.trim().length>=2&&r.push(i.trim()),i="",p++;continue}let d=fe.scanUtf16Char(e,p,o);d&&(d.ch&&(i+=d.ch),p+=d.advance-1)}i.trim().length>=2&&r.push(i.trim());let c=new RegExp(`[${fe.JUNK_CHAR_CLASS}]`,"g"),l=!1,f=[];for(let p of r)if(l){let h=this.cleanParagraph(p);this.shouldSkipParagraph(h)||f.push(h)}else{let h=this.cleanParagraph(p);if(h.length>5){let m=(h.match(/[\u4e00-\u9fff]/g)||[]).length,d=(h.match(c)||[]).length;if(m>=3&&d<m){l=!0,f.push(h);continue}}}return l||f.push(...r.slice(0,3).map(p=>this.cleanParagraph(p)).filter(p=>!this.shouldSkipParagraph(p))),f.filter(p=>{if(p.length<2||this.shouldSkipParagraph(p)||!this.hasSignificantContent(p))return!1;let h=p.toUpperCase(),m=["ROOT","SUMMARY","DOCUMENT","WORD","WPS","MICROSOFT","PROPERTY","STORAGE","STREAM","TABLE","FORMAT","XMLDATA","BASE64","TEMPLATE","REGISTRY"];for(let d of m)if(h.includes(d))return!1;return!0}).join(`

`).trim()}static readUint32(e,n){return n<0||n+4>e.length?0:(e[n]|e[n+1]<<8|e[n+2]<<16|e[n+3]<<24)>>>0}static readUint16(e,n){return n<0||n+2>e.length?0:(e[n]|e[n+1]<<8)&65535}parseClx(e,n){let r=this.parseClxPieces(e);if(r.length===0)return"";let i=[],o=0;for(let a of r){if(o+=a.charCount,o>fe.MAX_TOTAL_CHARS){M.warn("总字符数超出限制，停止读取");break}let s=a.fcValue,c=a.fCompressed?a.fcValue+a.charCount:a.fcValue+a.charCount*2;if(s<0||c>n.length){M.warn(`Piece (cp=${a.cpStart}) 越界，跳过`);continue}let l=this.extractTextFromRange(n,s,c,a.fCompressed,!1);l.trim().length>0&&i.push(l.trim())}return i.length>0?i.join(`

`):this.extractTextSimple(n)}parseClxPieces(e){if(e.length<5)return[];let n=0;for(;n<e.length&&e[n]===1;){if(n+3>e.length)return[];let u=fe.readUint16(e,n+1),p=n+3+u;if(p>e.length)return M.warn(`CLX RgPrc 越界: offset=${n}, cbGrpprl=${u}`),[];n=p}if(n+5>e.length||e[n]!==2)return[];let r=fe.readUint32(e,n+1),i=n+5;if(r<4||i+r>e.length)return[];if((r-4)%12!==0)return M.warn(`PlcPcd lcb=${r} 不是有效长度`),[];let o=Math.floor((r-4)/12);if(o<=0||o>fe.MAX_TOTAL_CHARS)return M.warn(`PlcPcd n=${o} 超出范围`),[];let a=o+1,s=a*4,c=[];for(let u=0;u<a;u++){let p=fe.readUint32(e,i+u*4);if(u===0&&p!==0)return M.warn(`PlcPcd 首个 CP 必须为 0，实际为 ${p}`),[];if(p>fe.MAX_TOTAL_CHARS)return M.warn(`CP 值过大: ${p}`),[];c.push(p)}let l=i+s,f=[];for(let u=0;u<o;u++){let p=l+u*8,h=fe.readUint32(e,p+2),m=(h&1073741824)!==0,d=(h&2147483648)!==0,A=h&1073741823;if(m&&(A&1)!==0)return M.warn(`压缩 Piece 的 FC 未按 2 字节对齐: ${A}`),[];let y=m?Math.floor(A/2):A,C=d?fe.readUint16(e,p+6):void 0,w=c[u],k=c[u+1],F=k-w;if(F<0)return M.warn(`CP 边界倒退: ${w} > ${k}`),[];if(F===0)continue;let I={cpStart:w,cpEnd:k,fcValue:y,fCompressed:m,fChp:d,charCount:F};C!==void 0&&(I.chpxIndex=C),f.push(I)}return f}splitPiecesByStory(e,n,r){if(e.length===0||n.ccpText<=0)return null;let i=0,o=[],a=(u,p)=>{o.push({name:u,start:i,end:i+p}),i+=p};a("main",n.ccpText),a("footnotes",n.ccpFtn),a("headers",n.ccpHdd),i+=n.ccpMcr,a("comments",n.ccpAtn),a("endnotes",n.ccpEdn),a("textboxes",n.ccpTxbx),i+=n.ccpHdrTxbx;let s={main:"",footnotes:"",headers:"",endnotes:"",comments:"",textboxes:""},c={main:[],footnotes:[],headers:[],endnotes:[],comments:[],textboxes:[]},l=0,f={main:0,footnotes:0,headers:0,endnotes:0,comments:0,textboxes:0};for(let u=0;u<e.length;u++){let p=e[u];for(let h of o){if(h.end<=h.start||p.cpEnd<=h.start||p.cpStart>=h.end)continue;let m=Math.max(p.cpStart,h.start),A=Math.min(p.cpEnd,h.end)-m;if(A<=0)continue;if(l+=A,l>fe.MAX_TOTAL_CHARS)return M.warn("总字符数超出限制，停止 story 分流"),{stories:s,pieceMap:c};let y=m-p.cpStart,C=p.fCompressed?y:y*2,w=p.fCompressed?A:A*2,k=p.fcValue+C,F=k+w;if(k<0||F>r.length){M.warn(`Story segment 越界 (cp=${m})，跳过`);continue}let I=this.extractTextFromRange(r,k,F,p.fCompressed,!1),S=I.length,P=f[h.name];s[h.name]+=I,S>0&&c[h.name].push({start:P,end:P+S,chpxIndex:p.fChp?p.chpxIndex:void 0}),f[h.name]+=S}}return{stories:s,pieceMap:c}}parseClxWithStories(e,n,r){let i=this.parseClxPieces(e);return i.length===0?null:this.splitPiecesByStory(i,r,n)}containsBinarySignature(e){let n=e.slice(-64);return fe.BINARY_SIGNATURES.some(r=>n.includes(r))}extractTextFromRange(e,n,r,i=!1,o=!0){if(n<0||r>e.length||n>=r)return"";let a="",s=0;if(i)for(let c=n;c<r;c++){let l=e[c];if(l===13)a+=`
`;else if(l===9)a+="	";else if(l===12)a+="\f";else if(l===11)a+="\v";else if(l===7)a+="\x07";else if(l===1)a+="";else if(l===160)a+=" ";else if(l===173)a+="­";else if(l===30)a+="‑";else{if(l===10||l===0)continue;if(l>=128&&l<=255){let f=fe.HIGH_BYTE_MAP[l-128];f!==null&&(a+=f)}else l>=32&&(a+=String.fromCharCode(l))}if(o&&++s>=fe.SIGNATURE_CHECK_INTERVAL&&a.length>=8&&(s=0,this.containsBinarySignature(a))){let f=a.lastIndexOf(`
`);return a=f>=0?a.slice(0,f):"",a}}else for(let c=n;c<r-1;c+=2){let l=(e[c]|e[c+1]<<8)&65535;if(l===13)a+=`
`;else if(l===9)a+="	";else if(l===12)a+="\f";else if(l===11)a+="\v";else if(l===7)a+="\x07";else if(l===1)a+="";else if(l===160)a+=" ";else if(l===173)a+="­";else if(l===30)a+="‑";else{if(l===10||l===0)continue;fe.isValidPrintableChar(l)&&(a+=String.fromCharCode(l))}if(o&&++s>=fe.SIGNATURE_CHECK_INTERVAL&&a.length>=8&&(s=0,this.containsBinarySignature(a))){let f=a.lastIndexOf(`
`);return a=f>=0?a.slice(0,f):"",a}}if(o&&a.length>=8&&this.containsBinarySignature(a)){let c=a.lastIndexOf(`
`);a=c>=0?a.slice(0,c):""}return a}parseFormatRuns(e,n,r,i){let o=[],a=[],s=[],c,l=[],f=[],u=[],p=[],h=[],m=[],d=[],A=[],y={},C=[],w=[],k=[],F=[],I=[],S=[];if(!e)return{chpxRuns:o,papxRuns:a,styles:s,fontNames:l,listEntries:f,lfoEntries:u,hyperlinks:p,tocEntries:h,indexEntries:m,authors:d,revisions:A,documentFields:y,bookmarks:C,sections:w,pageFields:k,crossReferences:F,shapes:I,equations:S,charts:[],wordArts:[]};let P=this.readTableStream(e,n);if(!P||P.length===0)return{chpxRuns:o,papxRuns:a,styles:s,fontNames:l,listEntries:f,lfoEntries:u,hyperlinks:p,tocEntries:h,indexEntries:m,authors:d,revisions:A,documentFields:y,bookmarks:C,sections:w,pageFields:k,crossReferences:F,shapes:I,equations:S,charts:[],wordArts:[]};let D=!(e.lcbStshf>0||e.lcbPlcfBteChpx>0||e.lcbPlcfBtePapx>0)&&P.length>100,T=null,R=()=>{if(T!==null)return T;if(T=[],r&&e.lcbClx>0){let L=this.readClxData(e,r,n);L&&(T=this.parseClxPieces(L).map(z=>({cpStart:z.cpStart,cpEnd:z.cpEnd,fcStart:z.fcValue,compressed:z.fCompressed})))}return T};try{if(e.lcbPlcfBteChpx>0&&e.fcPlcfBteChpx+e.lcbPlcfBteChpx<=P.length){let L=ea(P,e.fcPlcfBteChpx,e.lcbPlcfBteChpx);if(L.length>0)M.info(`解析到 ${L.length} 个 CHPX 字符格式运行`),o.push(...L);else if(r){let z=oa(P,r,e.fcPlcfBteChpx,e.lcbPlcfBteChpx,R());z.length>0&&(M.info(`FKP 路径解析到 ${z.length} 个 CHPX 字符格式运行`),o.push(...z))}}}catch(L){M.warn(`CHPX 解析失败: ${L}`)}try{e.fcSttbfRMark!==void 0&&e.lcbSttbfRMark!==void 0&&e.lcbSttbfRMark>0&&e.fcSttbfRMark+e.lcbSttbfRMark<=P.length&&(d=Ca(P,e.fcSttbfRMark,e.lcbSttbfRMark),d.length>0&&M.info(`解析到 ${d.length} 个修订作者`))}catch(L){M.warn(`SttbfRMark 解析失败: ${L}`)}for(let L of o)if(L.revision){let z={cpStart:L.cpStart,cpEnd:L.cpEnd,type:L.revision.type};L.revision.authorIndex!==void 0&&(z.authorIndex=L.revision.authorIndex,d.length>0&&L.revision.authorIndex<d.length&&(z.author=d[L.revision.authorIndex])),L.revision.timestamp!==void 0&&(z.timestamp=L.revision.timestamp),A.push(z)}A.length>0&&M.info(`解析到 ${A.length} 个修订标记`);try{if(e.lcbPlcfBtePapx>0&&e.fcPlcfBtePapx+e.lcbPlcfBtePapx<=P.length){let L=ta(P,e.fcPlcfBtePapx,e.lcbPlcfBtePapx);if(L.length>0)M.info(`解析到 ${L.length} 个 PAPX 段落格式运行`),a.push(...L);else if(r){let z=aa(P,r,e.fcPlcfBtePapx,e.lcbPlcfBtePapx,R());z.length>0&&(M.info(`FKP 路径解析到 ${z.length} 个 PAPX 段落格式运行`),a.push(...z))}}}catch(L){M.warn(`PAPX 解析失败: ${L}`)}try{if(e.lcbStshf>0&&e.fcStshf+e.lcbStshf<=P.length){let L=Zn(P,e.fcStshf,e.lcbStshf);if(L.length>0){M.info(`解析到 ${L.length} 个样式定义`),s=L;let z=ei(L);z&&(M.info(`检测到样式集: ${z.name}`),c=z)}}}catch(L){M.warn(`样式表解析失败: ${L}`)}if(D&&s.length===0)try{let L=Zn(P,0,P.length);if(L.length>0){M.info(`libwv回退：从偏移0解析到 ${L.length} 个样式定义`),s=L;let z=ei(L);z&&(c=z)}}catch(L){M.warn(`libwv样式表回退解析失败: ${L}`)}if(s.length>0&&o.length>0)for(let L of o){if(L.istd===void 0)continue;let z=s.find(J=>J.istd===L.istd);if(!z||z.type!=="character")continue;let H=er(s,L.istd);H.charFormat&&Object.keys(H.charFormat).length>0&&(L.format={...H.charFormat,...L.format}),L.fontIndex===void 0&&H.fontIndex!==void 0&&(L.fontIndex=H.fontIndex)}try{e.lcbSttbfFfn>0&&e.fcSttbfFfn+e.lcbSttbfFfn<=P.length&&(l=ni(P,e.fcSttbfFfn,e.lcbSttbfFfn),l.length>0&&M.info(`解析到 ${l.length} 个字体名称`))}catch(L){M.warn(`字体表解析失败: ${L}`)}try{if(e.lcbLst>0&&e.fcLst+e.lcbLst<=P.length&&(f=fa(P,e.fcLst,e.lcbLst),f.length>0&&M.info(`解析到 ${f.length} 个列表定义`)),e.lcbPlcfLfo>0&&e.fcPlcfLfo+e.lcbPlcfLfo<=P.length){let L=pa(P,e.fcPlcfLfo,e.lcbPlcfLfo);L.length>0&&(u.push(...L),M.info(`解析到 ${L.length} 个列表格式覆盖 (LFO)`))}}catch(L){M.warn(`列表表解析失败: ${L}`)}let b=e.fcMinBase!==void 0&&e.fcMinBase>0?e.fcMinBase:0,E=e.fComplex?1:2,B=b>0&&r&&b*E<=r.length?r.subarray(b*E):r;try{if(e.lcbPlcfFldMom>0&&e.fcPlcfFldMom+e.lcbPlcfFldMom<=P.length){let L=nr(P,e.fcPlcfFldMom,e.lcbPlcfFldMom);if(L.length>0&&r&&i){let z=da(L,i,B);z.length>0&&(p.push(...z),M.info(`解析到 ${z.length} 个超链接`));let H=Yt(L,i,B),J=H.filter(K=>K.flt===19&&K.tocEntries&&K.tocEntries.length>0);for(let K of J)K.tocEntries&&h.push(...K.tocEntries);h.length>0&&M.info(`解析到 ${h.length} 个目录条目`);let q=H.filter(K=>K.flt===14&&K.indexEntries&&K.indexEntries.length>0);for(let K of q)K.indexEntries&&m.push(...K.indexEntries);m.length>0&&M.info(`解析到 ${m.length} 个索引条目`);let te=ha(L,i,B),oe=Object.keys(te).length;oe>0&&(Object.assign(y,te),M.info(`解析到 ${oe} 个文档域（AUTHOR/TITLE/DATE 等）`))}}}catch(L){M.warn(`域表解析失败: ${L}`)}try{if(e.fcPlcfBkf!==void 0&&e.lcbPlcfBkf!==void 0&&e.fcPlcfBkl!==void 0&&e.lcbPlcfBkl!==void 0&&e.fcSttbfBkmk!==void 0&&e.lcbSttbfBkmk!==void 0){let L=Ea(P,e.fcPlcfBkf,e.lcbPlcfBkf,e.fcPlcfBkl,e.lcbPlcfBkl,e.fcSttbfBkmk,e.lcbSttbfBkmk);L.length>0&&(C=L,M.info(`解析到 ${C.length} 个书签`))}}catch(L){M.warn(`书签解析失败: ${L}`)}try{if(e.fcPlcfSed!==void 0&&e.lcbPlcfSed!==void 0&&e.lcbPlcfSed>0&&r){let L=Ia(P,r,e.fcPlcfSed,e.lcbPlcfSed);L.length>0&&(w=L)}}catch(L){M.warn(`分节解析失败: ${L}`)}try{if(e.lcbPlcfFldMom>0&&e.fcPlcfFldMom+e.lcbPlcfFldMom<=P.length&&r&&i){let L=nr(P,e.fcPlcfFldMom,e.lcbPlcfFldMom);if(L.length>0){let z=ga(L,i,B);z.length>0&&(k=z,M.info(`解析到 ${k.length} 个页码域（PAGE/NUMPAGES/SECTION）`))}}}catch(L){M.warn(`页码域解析失败: ${L}`)}try{if(e.lcbPlcfFldMom>0&&e.fcPlcfFldMom+e.lcbPlcfFldMom<=P.length&&r&&i){let L=nr(P,e.fcPlcfFldMom,e.lcbPlcfFldMom);if(L.length>0){let z=ma(L,i,B);z.length>0&&(F=z,M.info(`解析到 ${F.length} 个交叉引用（REF/NOTEREF）`))}}}catch(L){M.warn(`交叉引用解析失败: ${L}`)}try{let L=this.ole.findStreamByName(n,"Data");if(L){let z=this.ole.readStream(L);if(z.data&&z.data.length>0){let H=va(z.data);H.length>0&&I.push(...H)}}if(r&&r.length>0){let z=Fa(r);for(let H of z)I.some(J=>J.spid===H.spid)||I.push(H)}I.length>0&&M.info(`解析到 ${I.length} 个形状（Office Art Drawing Container）`)}catch(L){M.warn(`形状解析失败: ${L}`)}try{let L=Ba(n,z=>this.ole.readStream(z));if(L.length>0&&(S.push(...L),M.info(`解析到 ${L.length} 个公式（OLE 对象）`)),r&&r.length>0){let z=Ta(r);for(let H of z)S.some(J=>J.eqnText===H.eqnText)||S.push(H);z.length>0&&M.info(`从 WordDocument 流解析到 ${z.length} 个公式`)}}catch(L){M.warn(`公式解析失败: ${L}`)}let Q=[];try{let L=si(n,z=>this.ole.readStream(z));if(L.length>0&&(Q.push(...L),M.info(`解析到 ${L.length} 个图表（OLE 对象）`)),r&&r.length>0){let z=_a(r);for(let H of z)Q.some(J=>J.name===H.name)||Q.push(H);z.length>0&&M.info(`从 WordDocument 流解析到 ${z.length} 个图表`)}}catch(L){M.warn(`图表解析失败: ${L}`)}let G=[];try{let L=Oa(n,z=>this.ole.readStream(z));if(L.length>0&&(G.push(...L),M.info(`解析到 ${L.length} 个 WordArt（OLE 对象）`)),r&&r.length>0){let z=za(r);for(let H of z)G.some(J=>J.name===H.name&&J.text===H.text)||G.push(H);z.length>0&&M.info(`从 WordDocument 流解析到 ${z.length} 个 WordArt`)}}catch(L){M.warn(`WordArt 解析失败: ${L}`)}return{chpxRuns:o,papxRuns:a,styles:s,fontNames:l,listEntries:f,lfoEntries:u,hyperlinks:p,tocEntries:h,indexEntries:m,authors:d,revisions:A,documentFields:y,bookmarks:C,sections:w,pageFields:k,crossReferences:F,shapes:I,equations:S,charts:Q,wordArts:G,styleSet:c}}createParagraphsWithRealFormats(e,n,r,i,o,a,s,c){let l=[],f=0,u=e.split(/\n/);for(let m=0;m<u.length;m++){let d=u[m],A=d.includes("\x07\x07")?d.split(/(?<=\u0007\u0007)/):[d],y=0;for(let C of A)l.push({text:C,cpStart:f+y,originalIndex:m}),y+=C.length;f+=d.length+1}let p=[],h=new Map;for(let m of i){let d=er(i,m.istd),A={...d.charFormat};d.fontIndex!==void 0&&o[d.fontIndex]&&(A.fontName=o[d.fontIndex]),Object.keys(A).length>0&&h.set(m.istd,A)}for(let m=0;m<l.length;m++){let d=l[m],A=d.text,y=!1,C=A;if(A.startsWith("\f")&&(y=!0,C=A.slice(1)),C.includes("\f")){let k=C.split("\f")[0],F=C.slice(k.length+1);k.trim().length>0?C=k:(y=!0,C=F)}let w=this.cleanParagraph(C.trim());if(!this.shouldSkipParagraph(w)&&w.length>0){let k=this.detectParagraphFormat(w,m,l.length),F=this.guessCharFormat(w,m);y&&(k.pageBreakBefore=!0);let I={text:w,paraFormat:k,charFormat:F,_cpStart:d.cpStart},S;if(r.length>0){let R=d.text.endsWith("\x07")?d.cpStart+d.text.length-1:d.cpStart+d.text.length,b=0,E=r.length-1;for(;b<=E;){let B=b+E>>1,Q=r[B];if(Q.cpEnd<=R)b=B+1;else if(Q.cpStart>R)E=B-1;else{S=Q;break}}!S&&d.originalIndex<r.length&&(S=r[d.originalIndex])}if(S){if(S.format&&Object.keys(S.format).length>0&&(I.paraFormat={...I.paraFormat,...S.format},I.paraFormatFromReal=!0),S.format.outlineLevel!==void 0&&S.format.outlineLevel>=0&&S.format.outlineLevel<=8&&(I.paraFormat.headingLevel=S.format.outlineLevel+1),i.length>0&&S.istd!==void 0){let R=i.find(b=>b.istd===S.istd);if(R){I.paraFormat.styleName=R.name;let b=er(i,S.istd);if(b.paraFormat&&Object.keys(b.paraFormat).length>0&&(I.paraFormat={...b.paraFormat,...I.paraFormat}),b.charFormat&&Object.keys(b.charFormat).length>0&&(I.charFormat={...b.charFormat,...I.charFormat}),b.fontIndex!==void 0&&o&&o.length>b.fontIndex&&(I.charFormat.fontName||(I.charFormat.fontName=o[b.fontIndex])),I.paraFormat.headingLevel===void 0){let E=ti(R.name);E!==null&&(I.paraFormat.headingLevel=E)}}}if(S.ilfo!==void 0&&S.ilfo>0&&c&&c.length>0&&s&&s.length>0){let R=S.ilvl??0,b=ua(s,c,S.ilfo,R);b&&(I.paraFormat.listType=b.listType,I.paraFormat.listStyle=b.listStyle,I.paraFormat.listLevel=b.listLevel,I.paraFormat.listId=S.ilfo,I.paraFormatFromReal=!0)}else if(S.ilst!==void 0&&s&&s.length>0){let R=S.ilvl??0,b=ii(s,S.ilst,R);b&&(I.paraFormat.listType=b.listType,I.paraFormat.listStyle=b.listStyle,I.paraFormat.listLevel=b.listLevel,I.paraFormat.listId=S.ilst,I.paraFormatFromReal=!0)}S.table&&(I.paraFormat.table=S.table,I.paraFormatFromReal=!0)}let P=d.cpStart,v=P+d.text.length,D={},T=!1;if(a&&a.length>0){let R=a.filter(b=>!(b.end<=P||b.start>=v));if(R.length>0&&R.reduce((E,B)=>{let Q=Math.max(B.start,P),G=Math.min(B.end,v);return E+(G-Q)},0)/(v-P)>=.5){for(let E of R)if(E.chpxIndex!==void 0&&E.chpxIndex<n.length){let B=n[E.chpxIndex];if(B.istd!==void 0){let Q=h.get(B.istd);Q&&(D={...D,...Q},T=!0)}B.format&&(D={...D,...B.format},T=!0),B.fontIndex!==void 0&&o&&o[B.fontIndex]&&(D.fontName=o[B.fontIndex],T=!0)}}}!T&&n.length>0&&w.length>0&&(D=na(n,P,v,o,h)),Object.keys(D).length>0&&(I.charFormat={...I.charFormat,...D},I.charFormatFromReal=!0,delete I.charFormat.styles),p.push(I)}}return p}extractFormattedText(e,n,r){let i=e.data,o=jn(i);if(o&&o.fcMin>0&&o.fcMac>0)return{paragraphs:this.extractTextWithFormatFromFib(i,o),tocEntries:[],indexEntries:[],documentFields:{},equations:[]};if(o&&o.lcbClx===0&&o.rgCcp.ccpText>0){M.log(`libwv 模式: ccpText=${o.rgCcp.ccpText}, 直接提取文本`);let w=2048,k=w+o.rgCcp.ccpText*2,F=this.extractParagraphsWithFormat(i,{fcMin:w,fcMac:k,fComplex:!1}),I=this.filterAndEnhanceParagraphs(F);this.applyStructuralFormats(I);let S=this.splitMultiRowTables(I),P=this.tryParseFormatsFromTableStream(n,i);return P&&S.length>0?(this.applyParsedStylesToParagraphs(S,P),{paragraphs:S,styles:P.styles,charts:P.charts}):{paragraphs:S}}if(o&&o.lcbClx>0){let w=this.readClxData(o,i,n);if(w){let k="",F=[],I=null;if(o.rgCcp.ccpText>0){let S=this.parseClxWithStories(w,i,o.rgCcp);S&&S.stories.main.trim().length>0&&(k=S.stories.main,F=S.pieceMap.main,I=S.stories)}if(k||(k=this.parseClx(w,i),F=[]),k.length>0){r?.("parsing_formats",35);let{chpxRuns:S,papxRuns:P,styles:v,fontNames:D,listEntries:T,lfoEntries:R,hyperlinks:b,tocEntries:E,indexEntries:B,revisions:Q,documentFields:G,bookmarks:L,sections:z,pageFields:H,crossReferences:J,shapes:q,equations:te,charts:oe,wordArts:K,styleSet:re}=this.parseFormatRuns(o,n,i,k);r?.("parsing_fields",55),H.length>0&&(k=this.replacePageFieldsInText(k,H)),r?.("parsing_shapes",65);let he=S.length>0||P.length>0||v.length>0||T.length>0,ae;if(he?ae=this.createParagraphsWithRealFormats(k,S,P,v,D,F,T,R):ae=this.createFormattedParagraphsFromText(k),this.applyStructuralFormats(ae),ae.length>0){let xe=this.extractDop(o,n);return{paragraphs:ae,stories:I?this.toDocumentStories(I,o,xe,n,S):void 0,chpxRuns:S,papxRuns:P,styles:v,hyperlinks:b,tocEntries:E,indexEntries:B,revisions:Q,documentFields:G,bookmarks:L,sections:z,pageFields:H,crossReferences:J,shapes:q,equations:te,charts:oe,wordArts:K,styleSet:re}}}}}if(o&&o.fcMinBase!==void 0&&o.fcMacBase!==void 0){let w=o.fcMacBase-o.fcMinBase,k=o.rgCcp,F=k.ccpText+k.ccpFtn+k.ccpHdd+k.ccpMcr+k.ccpAtn+k.ccpEdn+k.ccpTxbx+k.ccpHdrTxbx;if(o.fcMinBase>=32&&o.fcMacBase<=i.length&&w>0&&F>0&&(w===F||w===F*2)){let S=w===F;M.log(`FibBase 范围回退: [${o.fcMinBase}, ${o.fcMacBase}) ${S?"8-bit":"UTF-16LE"}`);let P=this.extractParagraphsWithFormat(i,{fcMin:o.fcMinBase,fcMac:o.fcMacBase,fComplex:S,trustFcMin:!0,_isRetry:!0}),v=this.filterParagraphsWithGenericLogic(P);if(this.applyStructuralFormats(v),v.length>0)return{paragraphs:v}}}let a=o?.isTextutil===!0,s=a?!1:o?.fComplex??!1;M.warn(`FIB无有效偏移，自动检测编码(fComplex=${o?.fComplex}, textutil=${a}, useSuggested=${s})`);let c=this.detectEncodingFromBinary(i);if(c!==null){let k=o?.rgCcp?.ccpText&&o.rgCcp.ccpText>0?2048+o.rgCcp.ccpText*2:void 0,F=this.extractParagraphsWithFormat(i,{fcMin:2048,fcMac:k,fComplex:c}),I=this.filterParagraphsWithGenericLogic(F);this.applyStructuralFormats(I);let S=this.tryParseFormatsFromTableStream(n,i);return S&&I.length>0?(this.applyParsedStylesToParagraphs(I,S),{paragraphs:I,styles:S.styles,charts:S.charts}):{paragraphs:I,tocEntries:void 0}}let l=2048,f=o?.rgCcp?.ccpText&&o.rgCcp.ccpText>0?l+o.rgCcp.ccpText*2:void 0,u=this.extractParagraphsWithFormat(i,{fcMin:l,fcMac:f,fComplex:!0}),p=this.extractParagraphsWithFormat(i,{fcMin:l,fcMac:f,fComplex:!1}),h=this.scoreRawParagraphs(u),m=this.scoreRawParagraphs(p),d=a?.6:.4,A=s?h>=m*d:m<h*d,y=this.filterParagraphsWithGenericLogic(A?u:p);this.applyStructuralFormats(y);let C=this.tryParseFormatsFromTableStream(n,i);return C&&y.length>0?(this.applyParsedStylesToParagraphs(y,C),{paragraphs:y,styles:C.styles,charts:C.charts}):{paragraphs:y,tocEntries:void 0}}toDocumentStories(e,n,r,i,o=[]){let a={};if(e.headers.trim()&&(a.headers=e.headers.trim()),e.footnotes.trim()&&(a.footnotes=e.footnotes.trim()),e.endnotes.trim()&&(a.endnotes=e.endnotes.trim()),e.comments.trim()&&(a.comments=e.comments.trim()),e.textboxes.trim()&&(a.textboxes=e.textboxes.trim()),a.headers&&r&&(r.titlePage||r.facingPages)){let s=this.splitHeaderParts(e.headers,n,r,i,o);s&&(a.headerParts=s.textParts,s.startsWithImages&&(a.headerPartsWithImages=s.startsWithImages))}return a}splitHeaderParts(e,n,r,i,o=[]){if(!e||!r)return null;let a=[];if(o.length>0&&i){let c=this.ole.findStreamByName(i,"Data");if(c){let l=this.ole.readStream(c);if(l.data&&l.data.length>0){let f=new Set;for(let u of o)if(u.fcPic!==void 0&&!f.has(u.fcPic)){f.add(u.fcPic);let p=Jn(l.data,u.fcPic);p&&a.push(p)}}}}if(n&&n.lcbPlcfHdd&&n.lcbPlcfHdd>0&&n.fcPlcfHdd&&i)try{let c=this.readTableStream(n,i);if(c){let l=n.fcPlcfHdd+n.lcbPlcfHdd;if(l<=c.length){let f=c.subarray(n.fcPlcfHdd,l),u=$a(f,r.titlePage,r.facingPages);if(u){let p=Ha(e,u);if(p){M.log(`页眉页脚通过 PlcfHdd 拆分成功: ${Object.keys(p).length} 部分`);let h;if(a.length>0){let m=Wa(e,u,a);m&&Object.keys(m).length>0&&(h=m,M.log(`页眉页脚图片拆分成功: ${Object.keys(m).length} 部分包含图片`))}return{textParts:p,startsWithImages:h}}}}}}catch(c){M.warn(`PlcfHdd 拆分失败，回退到启发式: ${c}`)}let s=Ga(e,r.titlePage,r.facingPages);return s?{textParts:s}:null}extractImages(e,n){try{let r=[],i=this.ole.findStreamByName(e,"Data");if(i){let c=this.ole.readStream(i);c.data&&c.data.length>0&&r.push(c.data)}n&&n.length>0&&r.push(n);let o=[];for(let c of r){let l=Wt(c);for(let f of l){if(o.length>=fe.MAX_IMAGES)break;o.push(f)}if(o.length>=fe.MAX_IMAGES)break}if(o.length===0)return[];let a=new Set,s=[];for(let c of o){let l=Array.from(c.data.subarray(0,Math.min(16,c.data.length))).join(","),f=`${c.format}:${c.data.length}:${l}`;a.has(f)||(a.add(f),s.push(c))}return qn(s)}catch(r){return M.warn("图片提取失败:",r instanceof Error?r.message:String(r)),[]}}extractPictures(e,n=[],r){try{let i=this.ole.findStreamByName(e,"Data"),o=null;if(i){let f=this.ole.readStream(i);f.data&&f.data.length>=64&&(o=f.data)}let a=[],s=new Set,c=new Map;if(o){for(let f of n){if(f.fcPic===void 0||(c.has(f.fcPic)||c.set(f.fcPic,f.cpStart),s.has(f.fcPic)))continue;s.add(f.fcPic);let u=Jn(o,f.fcPic);u&&(u.dataOffset=f.fcPic,a.push(u))}if(a.length===0){let f=Zr(o);a.push(...f.slice(0,fe.MAX_IMAGES))}}if(a.length===0&&r&&r.length>0){let f=Zr(r);a.push(...f.slice(0,fe.MAX_IMAGES)),M.info(`从 WordDocument 流扫描到 ${a.length} 个图片`)}if(a.length===0)return[];let l=[];for(let f of a){if(f.format==="unknown")continue;if(l.length>=fe.MAX_IMAGES)break;let u="",p=f.data,h=32768;for(let y=0;y<p.length;y+=h){let C=p.subarray(y,Math.min(y+h,p.length));u+=String.fromCharCode.apply(null,Array.from(C))}let m;f.format==="png"?m="image/png":f.format==="jpeg"?m="image/jpeg":f.format==="gif"?m="image/gif":f.format==="bmp"?m="image/bmp":m="application/octet-stream";let d=`data:${m};base64,${btoa(u)}`,A={format:f.format,dataUrl:d};f.widthPx!==void 0&&(A.widthPx=f.widthPx),f.heightPx!==void 0&&(A.heightPx=f.heightPx),f.floating!==void 0&&(A.floating=f.floating),f.dataOffset!==void 0&&c.has(f.dataOffset)&&(A.cp=c.get(f.dataOffset)),l.push(A)}return l}catch(i){return M.warn("结构化图片提取失败:",i instanceof Error?i.message:String(i)),[]}}extractProperties(e){try{let n=this.ole.findStreamByName(e,"SummaryInformation")||this.ole.findStreamByName(e,"SummaryInformation"),r=null;if(n){let o=this.ole.readStream(n);o.data&&o.data.length>0&&(r=xa(o.data))}let i=this.ole.findStreamByName(e,"DocumentSummaryInformation")||this.ole.findStreamByName(e,"DocumentSummaryInformation");if(i){let o=this.ole.readStream(i);if(o.data&&o.data.length>0){let a=Aa(o.data);a&&(r=r?{...r,...a}:a)}}return r}catch(n){return M.warn("属性提取失败:",n instanceof Error?n.message:String(n)),null}}extractDop(e,n){if(e.lcbDop<=0||e.fcDop===0)return null;try{let r=this.readTableStream(e,n);if(!r)return M.warn("DOP 提取：未找到表格流"),null;let i=e.fcDop+e.lcbDop;if(i>r.length)return M.warn(`DOP 越界 (fcDop=${e.fcDop}, lcbDop=${e.lcbDop}, tableLen=${r.length})`),null;let o=r.subarray(e.fcDop,i);return wa(o)}catch(r){return M.warn("DOP 提取失败:",r instanceof Error?r.message:String(r)),null}}extractTextWithFormatFromFib(e,n){let r=n.fcClx+n.lcbClx,i={fcMin:n.fcMin,fComplex:n.fComplex,fcMac:n.fcMac||e.length};if(r>e.length)return this.extractParagraphsWithFormat(e,i);let o=this.extractParagraphsWithFormat(e,i);return this.filterParagraphsWithGenericLogic(o)}extractParagraphsWithFormat(e,n){let r=[],i="",o=0,a=Math.min(e.length,this.maxScanBytes,n?.fcMac||e.length),s=n?.fcMin??0;s<2048&&!n?.trustFcMin&&(s=2048,M.log(`从 offset ${s} 开始提取`));let c=n?.fComplex??!1;if(c)for(let l=s;l<a;l++){let f=e[l];if(f===13){if(i.trim().length>=2){let u=this.cleanParagraph(i.trim());u.length>0&&(r.push({text:u,paraFormat:this.detectParagraphFormat(u,o,50)||{alignment:"left"},charFormat:this.guessCharFormat(u,o)}),o++)}i="";continue}if(!(f===10||f===0)){if(f===7){i+="\x07";continue}if(f===1){i+="";continue}if(f>=32&&(i+=String.fromCharCode(f)),i.length>=8&&this.containsBinarySignature(i))break}}else for(let l=s;l<a-1;l++){let f=e[l],u=e[l+1];if(f===13&&u===0){if(i.trim().length>=2){let h=this.cleanParagraph(i.trim());h.length>0&&(r.push({text:h,paraFormat:this.detectParagraphFormat(h,o,50)||{alignment:"left"},charFormat:this.guessCharFormat(h,o)}),o++)}i="",l++;continue}if(f===7&&u===0){i+="\x07",l++;continue}let p=fe.scanUtf16Char(e,l,a);if(!p){l++;continue}if(p.ch&&(i+=p.ch),l+=p.advance-1,i.length>=8&&this.containsBinarySignature(i))break}if(i.trim().length>=2){let l=this.cleanParagraph(i.trim());l.length>0&&r.push({text:l,paraFormat:this.detectParagraphFormat(l,o,50)||{alignment:"left"},charFormat:this.guessCharFormat(l,o)})}if(c&&r.length>0&&!n?._isRetry&&this.detectEncodingFromBinary(e)===!1){let f=this.extractParagraphsWithFormat(e,{...n,fComplex:!1,_isRetry:!0});return this.filterAndEnhanceParagraphs(f)}return this.filterAndEnhanceParagraphs(r)}filterParagraphsWithGenericLogic(e){let n=e.filter(r=>{if(r.text&&r.text.length===1&&r.text.charCodeAt(0)===1)return!0;if(r.text.length<2||!this.hasSignificantContent(r.text))return!1;if(r.text.length<80){let i=r.text.toUpperCase(),o=["ROOT","SUMMARY","DOCUMENT","WORD","WPS","MICROSOFT","PROPERTY","STORAGE","STREAM","TABLE","FORMAT","XMLDATA","BASE64","TEMPLATE","REGISTRY"];for(let a of o)if(i.includes(a))return!1}return!0});for(let r=0;r<Math.min(3,n.length);r++)n[r].text&&n[r].text.charCodeAt(0)===1&&n[r].text.length===1||(n[r]=this.stripBinaryPrefix(n[r]));return n=n.filter(r=>r.text&&r.text.length===1&&r.text.charCodeAt(0)===1?!0:r.text.length>=2),n=n.filter((r,i)=>r.text&&r.text.length===1&&r.text.charCodeAt(0)===1?!0:!(i>0&&n[i-1].text===r.text)),n=n.filter(r=>r.text&&r.text.length===1&&r.text.charCodeAt(0)===1?!0:r.text.length>=2),n=n.map(r=>{if(r.text&&r.text.length===1&&r.text.charCodeAt(0)===1)return r;let i=this.removeInternalDuplicates(r.text);return i!==r.text?{...r,text:i}:r}),n=n.filter(r=>r.text&&r.text.length===1&&r.text.charCodeAt(0)===1?!0:(r.text.match(/[^\u4e00-\u9fff\u3400-\u4dbf\w\s,.!?，。！？；：""''（）【】、]/g)||[]).length/r.text.length<.5),n=n.map(r=>r.text&&r.text.length===1&&r.text.charCodeAt(0)===1?r:this.cleanWordFieldCodes(r)),n=n.filter(r=>r.text&&r.text.length===1&&r.text.charCodeAt(0)===1?!0:r.text.length>=2),n}filterAndEnhanceParagraphs(e){let n=!1,r=[];for(let i of e){if(!n){this.hasSignificantContent(i.text)&&(n=!0,this.shouldSkipParagraph(i.text)||r.push(i));continue}this.shouldSkipParagraph(i.text)||this.hasSignificantContent(i.text)&&r.push(i)}return!n&&e.length>0?e.filter(i=>!this.shouldSkipParagraph(i.text)).slice(0,5):r}applyStructuralFormats(e){if(e.length===0)return;let n=10,r=150,i=2,o=50,a=100;for(let d of e)if(d.text&&typeof d.text=="string"){let A=d.text;A=A.replace(/\bHYPERLINK\s+"[^"]*"[\s\u0001]*/g,""),A=A.replace(/\bHYPERLINK\s+\S+[\s\u0001]*/g,""),A=A.replace(/\b(?:EMBED|LIBREOFFICE|INCLUDEPICTURE|INCLUDETEXT)\s+\S+/g,""),A!==d.text&&(d.text=A)}for(let d of e){let A=d.text||"";A.includes("")&&A.replace(/\u0001/g,"").trim().length>0&&(d.__hasEmbeddedPic=!0)}for(let d=0;d<Math.min(3,e.length);d++){let A=e[d].text.length;if(A>0&&A<=o){e[d].charFormat=e[d].charFormat||{},e[d].charFormat.bold=!0,e[d].charFormat.fontSize=28,e[d].charFormat.underline=!1,e[d].paraFormat=e[d].paraFormat||{},e[d].paraFormat.alignment="center";break}}let s=-1,c=[];for(let d=0;d<e.length;d++){let A=e[d].text,y=e[d].charFormat?.fontSize===28,w=A.replace(/\u0001/g,"").length,k=w>=n&&w<=r;if(k&&!y&&s===-1)s=d;else if((!k||y)&&s!==-1){let F=d-s;if(F>=i){let I=[];for(let T=s;T<d;T++)I.push(e[T].text.replace(/\u0001/g,"").length);let S=I.reduce((T,R)=>T+R,0)/I.length,P=I.reduce((T,R)=>T+(R-S)**2,0)/I.length,D=Math.sqrt(P)/S;c.push({start:s,end:d,count:F,avgLen:S,cv:D})}s=-1}}if(s!==-1){let d=e.length-s;if(d>=i){let A=[];for(let F=s;F<e.length;F++)A.push(e[F].text.replace(/\u0001/g,"").length);let y=A.reduce((F,I)=>F+I,0)/A.length,C=A.reduce((F,I)=>F+(I-y)**2,0)/A.length,k=Math.sqrt(C)/y;c.push({start:s,end:e.length,count:d,avgLen:y,cv:k})}}if(c.length>0){let d=new Int32Array(e.length+1);for(let y=0;y<e.length;y++){let C=e[y].text;C.startsWith("")&&(C=C.substring(1)),d[y+1]=d[y]+(C.length>r?1:0)}let A=c.filter(y=>y.count>=3&&y.cv<=.6);if(A.length>0){let y=A.map(w=>{let k=w.count*10;return k+=(1-w.cv)*20,d[w.start]>=1&&(k+=15),{...w,score:k}});y.sort((w,k)=>k.score-w.score);let C=y[0];if(C.count>3){let w=(()=>{let F=e[C.start].text;return F.startsWith("")&&(F=F.substring(1)),F.length})(),k=C.avgLen;if(w>=k*1.3&&d[C.start]>0){C={...C,start:C.start+1,count:C.count-1};let I=[];for(let T=C.start;T<C.end;T++){let R=e[T].text;R.startsWith("")&&(R=R.substring(1)),I.push(R.length)}let S=I.reduce((T,R)=>T+R,0)/I.length,P=I.reduce((T,R)=>T+(R-S)**2,0)/I.length,D=Math.sqrt(P)/S;C.avgLen=S,C.cv=D,M.log(`Removed lead-in paragraph from list group: new start=${C.start}, new count=${C.count}, new cv=${D.toFixed(2)}`)}}M.log(`List group selected: start=${C.start}, end=${C.end}, count=${C.count}, cv=${C.cv.toFixed(2)}, score=${C.score.toFixed(1)}`);for(let w=C.start;w<C.end;w++)e[w].paraFormat=e[w].paraFormat||{},e[w].paraFormat.listType="unordered",e[w].paraFormat.listStyle="disc",e[w].paraFormat.listId="structural-list",e[w].paraFormat.alignment=e[w].paraFormat.alignment||"left",e[w].charFormat=e[w].charFormat||{},e[w].charFormat.fontSize=10.5}}let l=!1,f=[];for(let d=0;d<e.length;d++){let A=e[d].text.length;if(!l&&A<=o&&e[d].charFormat?.fontSize===28){l=!0;continue}if(l&&!e[d].paraFormat?.listType)if(A>0&&A<150){let y=e[d].text.trim();if(/^[A-Z][a-z].*[.!?]?$/.test(y)&&A>=20&&f.length===0){f.push(d);break}let w=e[d+1],k=w?w.text.length:0;if(k>=150&&f.length===0||k>=150)break;f.push(d)}else break}for(let d of f)e[d].charFormat=e[d].charFormat||{},e[d].charFormat.fontSize=18,e[d].charFormat.bold=!0,e[d].paraFormat=e[d].paraFormat||{},e[d].paraFormat.alignment="left",e[d].paraFormat.firstLineIndent=0;if(f.length>0){let d=f[f.length-1];e.splice(d+1,0,{text:"",charFormat:{},paraFormat:{}})}let u=new Set(f);for(let d=0;d<e.length;d++){if(e[d].paraFormat?.listType||e[d].charFormat?.fontSize===28||u.has(d)||e[d].text.length===0)continue;let A=e[d].text.length;if(A>=a)e[d].charFormat=e[d].charFormat||{},e[d].charFormat.fontSize=10.5,e[d].paraFormat=e[d].paraFormat||{},e[d].paraFormat.alignment="justify",e[d].paraFormat.firstLineIndent=24;else if(A>0){let y=d>0?e[d-1]:null,C=d<e.length-1?e[d+1]:null,w=y&&y.text.length>=a&&!y.paraFormat?.listType,k=C&&(C.text.length>=a||C.text.includes("\x07"));w&&k&&A<100?(e[d].charFormat=e[d].charFormat||{},e[d].charFormat.fontSize=18,e[d].charFormat.bold=!0,e[d].paraFormat=e[d].paraFormat||{},e[d].paraFormat.alignment="left",e[d].paraFormat.firstLineIndent=0):(e[d].charFormat=e[d].charFormat||{},e[d].charFormat.fontSize=10.5,e[d].charFormat.bold=!1,e[d].charFormat.italic=!1,e[d].charFormat.underline=!1,e[d].paraFormat=e[d].paraFormat||{},e[d].paraFormat.alignment="justify",e[d].paraFormat.firstLineIndent=0)}}for(let d=e.length-1;d>=1;d--){let A=e[d],y=e[d-1];y.text.length>0&&y.text.length<20&&y.charFormat?.fontSize===12&&!y.paraFormat?.listType&&y.charFormat?.fontSize!==16&&A.text.length>=a&&(A.text=y.text+A.text,A.charFormat||(A.charFormat=y.charFormat),e.splice(d-1,1))}let p=0;for(let d=e.length-1;d>=0;d--){let A=e[d];if(!A.text||A.text.length===0)continue;let y=A.charFormat?.fontSize===28,C=A.charFormat?.fontSize===18&&A.charFormat?.bold;if(y)e.splice(d+1,0,{text:"",charFormat:{},paraFormat:{}}),p++;else if(C){if(d>0){let w=e[d-1],k=!w.text||w.text.length===0,F=w.charFormat?.fontSize===28;!k&&!F&&e.splice(d,0,{text:"",charFormat:{},paraFormat:{}})}if(d+1<e.length){let w=e[d+1];!w.text||w.text.length===0||e.splice(d+1,0,{text:"",charFormat:{},paraFormat:{}})}}}M.log(`applyStructuralFormats: Step 3.6 inserted ${p} blank lines, now ${e.length} paragraphs`);let h=-1,m=-1;for(let d=0;d<e.length;d++)if(e[d].paraFormat?.listType)h===-1&&(h=d),m=d+1;else if(h!==-1)break;for(let d=e.length-1;d>=0;d--){let A=e[d],y=A.text||"";if(y.includes("")&&A.__hasEmbeddedPic){let C=y.replace(/\u0001/g,""),w={text:"",charFormat:A.charFormat?{...A.charFormat,fontSize:0}:{fontSize:0},paraFormat:{alignment:"center"}};A.text=C,h>=0&&d>=h&&d<m?(e.splice(m,0,w),m++):e.splice(d+1,0,w)}}}detectEncodingFromBinary(e){let n=Math.min(2048,Math.floor(e.length/4)),r=Math.min(e.length-n,1e5),i=n+r;if(r>100){let s=0;for(let l=n;l<i;l++)e[l]===0&&s++;let c=s/r;if(c>.1)return!1;if(c<.05)return!0}let o=0,a=0;for(let s=n;s<i-1;s++)e[s]===13&&(o++,e[s+1]===0&&a++);return o>0?a/o<.3:null}scoreRawParagraphs(e){if(!e||e.length===0)return 0;let n=0;for(let r of e){let i=r.text||"";if(i.length<4)continue;let o=(i.match(/[A-Za-z]{3,}/g)||[]).length;o>=2?n+=30:o>=1&&(n+=10);let a=(i.match(/[一-鿿]/g)||[]).length;a>=3?n+=25:a>=1&&(n+=5),i.length>=10&&i.length<=500&&(n+=Math.min(i.length/2,50)),(/[,.]/.test(i)||/[，。]/.test(i))&&(n+=10),/^[A-Z]/.test(i.trim())&&(n+=5)}return n}scorePlainText(e){if(!e||e.length===0)return 0;let n=e.split(/\n{2,}/).filter(i=>i.trim().length>0),r=0;for(let i of n){if(i.length<4)continue;let o=(i.match(/[A-Za-z]{3,}/g)||[]).length;o>=2?r+=30:o>=1&&(r+=10);let a=(i.match(/[一-鿿]/g)||[]).length;a>=3?r+=25:a>=1&&(r+=5),i.length>=10&&i.length<=500&&(r+=Math.min(i.length/2,50)),(/[,.]/.test(i)||/[，。]/.test(i))&&(r+=10)}return r}guessCharFormat(e,n){let r={styles:[]},i=(e.match(/[\u4e00-\u9fff]/g)||[]).length,o=e.length,a=i/o,s=e.replace(/\s/g,""),c=e.trim();i>=2?(r.fontSize=16,a>.7?r.fontName="仿宋_GB2312":r.fontName="宋体"):(r.fontSize=12,r.fontName="Times New Roman");let f=!/[，。！？、；.!?]/.test(e);if(!(i>=2&&i<=4&&s.length===i&&c.length<=4)&&f&&!e.includes("：")&&!e.includes(":")){let p=/^[A-Z][a-z]/.test(c)&&/[A-Za-z]/.test(c)&&!/[，。！？、；.!?]/.test(c),h=/^[A-Z\s]{3,}$/.test(c)&&c.length>=3&&c.length<=40,m=a>.5&&o<22&&i>=2;if(h)r.bold=!0,r.fontSize=28;else if(p&&o<40){let d=(c.match(/\b[A-Z][a-z]{2,}\b/g)||[]).length,A=(c.match(/\b[a-zA-Z]{2,}\b/g)||[]).length;(d>=Math.min(A,2)&&A>=2||o<20)&&(r.bold=!0,r.fontSize=22)}else m&&(r.bold=!0,r.fontSize=s.length<6?36:22)}return r.styles=this.detectCharacterStyles(e),r}detectCharacterStyles(e){let n=[],r=null,i=0,o=0;for(let s=0;s<e.length;s++){let c=e[s],l=e.charCodeAt(s),f=l>=48&&l<=57,u=l>=19968&&l<=40959,p=l>=65&&l<=90,h=l>=97&&l<=122,m=/\s/.test(c),d=null;m?d={underline:!1}:f?d={fontName:"Times New Roman",underline:this.shouldHaveUnderline(e,s)}:p||h?d={fontName:"Times New Roman",underline:!1}:u?d={fontName:"仿宋",underline:!1}:d={fontName:s===0||o===0?"Times New Roman":o/s>.7?"宋体":"仿宋",underline:!1},u&&o++,!(r&&this.isSameStyle(r,d))&&(r&&!this.isSameStyle(r,d)&&n.push({start:i,end:s,style:r}),r=d,i=s)}r&&n.push({start:i,end:e.length,style:r});let a=[];for(let s=0;s<e.length;s++)(e[s]==="："||e[s]===":")&&a.push(s);if(a.length>0){let s=new Array(e.length).fill(!1);for(let c=0;c<a.length;c++){let l=a[c]+1,f=c+1<a.length?a[c+1]-4:e.length;for(let u=l;u<f;u++)s[u]=!0}for(let c of n){if(!c.style)continue;let l=0;for(let f=c.start;f<c.end;f++)s[f]&&l++;l>(c.end-c.start)*.4&&(c.style.underline=!0)}}return n}shouldHaveUnderline(e,n){let r=e[n];if(!/[0-9]/.test(r))return!1;let i=e.substring(Math.max(0,n-30),n),o=e.substring(n,Math.min(e.length,n+30)),a=/[：:]\s*$/.test(i),s=/[年日月时分秒]/.test(o)||/[年日月时分秒]/.test(i),c=/[0-9]{2,4}[年月日时分秒]/.test(o)||/[0-9]{2,4}[年月日时分秒]/.test(i);return a||s||c}isSameStyle(e,n){if(!e||!n)return!1;let r=e.fontName,i=n.fontName;return(r===void 0||i===void 0||r===i)&&(e.underline||!1)===(n.underline||!1)}detectParagraphFormat(e,n,r){let i={},o=this.detectAlignment(e,n,r);o&&(i.alignment=o);let a=this.detectListInfo(e);return a&&(i.listType=a.listType,i.listStyle=a.listStyle,a.listLevel>0&&(i.listLevel=a.listLevel)),i}detectListInfo(e){let n=e.match(/^[\s\u3000\t]*/),r=n?n[0].replace(/\t/g,"  ").replace(/\u3000/g,"  ").length:0,i=Math.floor(r/2),o=e.trim();return o.length<2?null:/^\d+(?:\.\d+)+[\.\s\t]/.test(o)?{listType:"ordered",listStyle:"decimal",listLevel:i}:/^\d+[\.\)][\s\t]/.test(o)?{listType:"ordered",listStyle:"decimal",listLevel:i}:/^[\(\（\[]\d+[\)\）\]][\s\t]*/.test(o)?{listType:"ordered",listStyle:"decimal",listLevel:i}:/^(?:i{1,3}|iv|v|vi{0,3}|ix|x|I{1,3}|IV|V|VI{0,3}|IX|X)[\.\)][\s\t]/.test(o)?{listType:"ordered",listStyle:/^[IVXLCDM]/.test(o)?"upper-roman":"lower-roman",listLevel:i}:/^[a-zA-Z][\.\)][\s\t]/.test(o)&&o.length>=3?{listType:"ordered",listStyle:"lower-alpha",listLevel:i}:/^[\(\（][a-zA-Z][\)\）][\s\t]*/.test(o)?{listType:"ordered",listStyle:"lower-alpha",listLevel:i}:o.match(/^([一二三四五六七八九十百千零〇]{1,4}|[甲乙丙丁戊己庚辛壬癸]|[壹贰叁肆伍陆柒捌玖拾佰仟]{1,4})[\、\.\)]/)?{listType:"ordered",listStyle:"cjk-ideographic",listLevel:i}:/^[\(\（]([一二三四五六七八九十]{1,4}|[甲乙丙丁戊己庚辛壬癸])[）\)][\s\t]*/.test(o)?{listType:"ordered",listStyle:"cjk-ideographic",listLevel:i}:/^[\u2460-\u2473\u3251-\u325F\u32B1-\u32BF][\s\t]/.test(o)?{listType:"ordered",listStyle:"cjk-ideographic",listLevel:i}:/^[•\-\*][\s\t]/.test(o)||/^[•\*]\s/.test(o)?{listType:"unordered",listStyle:"disc",listLevel:i}:/^[○●▪▸►→◇◆]\s/.test(o)?{listType:"unordered",listStyle:"disc",listLevel:i}:/^[▪▫◦‣⁃]\s/.test(o)?{listType:"unordered",listStyle:"square",listLevel:i}:null}detectAlignment(e,n,r){let i=e.trim(),o=i.replace(/\s/g,""),a=(o.match(/[一-鿿]/g)||[]).length,s=i.length,c=e.length-e.trimStart().length,l=e.trimEnd().length===0?0:e.length-e.trimEnd().length;if(s>0&&c>0){let h=c/(c+s);if(h>.15&&h<.5)return"center"}if(c>2&&l>2&&s<60)return"center";if(a>=2&&a<=4&&o.length===a&&n>r*.5||/^\s*\d{4}\s*年/.test(i)||/^\s*\d{1,2}\s*月/.test(i))return"right";if(/^[A-Z][A-Z\s]+$/.test(i)&&s>=3&&s<=50)return"center";let u=/[，。！？、；]/.test(i),p=!i.includes("：")&&!i.includes(":")&&!i.includes("？")&&!i.includes("?")&&!u;return s<18&&a>=2&&a/o.length>.5&&p?"center":null}cleanParagraph(e){let n=e.trim(),r=new RegExp(`^[${fe.JUNK_CHAR_CLASS}]+`);return n=n.replace(r,""),n.trim()}removeInternalDuplicates(e){if(e.length<10)return e;let n=e.length;for(let r=Math.floor(n/2);r>=12;r--){let i=0,o=n-r;for(let a=0;a<o;a++)if(e.charCodeAt(a)===e.charCodeAt(a+r)){if(++i>=r){let s=a-r+1,c=e.substring(s,s+r),l=2,f=s+r*2;for(;f+r<=n&&e.substring(f,f+r)===c;)l++,f+=r;let u=e.substring(0,s),p=e.substring(s+r*l);return this.removeInternalDuplicates(u+c+p)}}else i=0}for(let r=Math.floor(n/3);r>=5;r--){let i=0,o=n-r;for(let a=0;a<o;a++)if(e.charCodeAt(a)===e.charCodeAt(a+r)){if(++i>=r*2){let s=a-r*2+1,c=e.substring(0,s),l=e.substring(s+r*3);return this.removeInternalDuplicates(c+e.substring(s,s+r)+l)}}else i=0}return e}stripBinaryPrefix(e){let n=e.text;if(!n||n.length<10)return e;let r=0,i=0,o=0,a=0,s=0,c=-1,l=[],f=0,u=0;for(let m=0;m<n.length;m++){let d=n.charCodeAt(m),A=n[m];this.isValidChar(d)?(a===0&&(s=m),a++,a>i&&(i=a,o=s)):a=0,c===-1&&/[A-Z]/.test(A)&&m+2<n.length&&/[a-z]/.test(n[m+1])&&((m>0?n[m-1]:" ")===" "||!this.isValidChar(n.charCodeAt(m-1)))&&(c=m),d>=19968&&d<=40959?(f===0&&(u=m),f++):(f>=2&&l.push({start:u,len:f}),f=0)}f>=2&&l.push({start:u,len:f});let p=[];if(i>=5&&p.push({pos:o,reason:"longestRun",score:i}),c>=0){let m=Math.abs(c-o)<20?30:0;p.push({pos:c,reason:"capitalWord",score:20+m})}if(l.length>0){let m=l.find(A=>A.len>=4),d=m||l[0];d.start>0&&d.start<=o&&p.push({pos:d.start,reason:m?"cjkRun":"cjkRunShort",score:m?40:24})}if(p.length>0&&(p.sort((m,d)=>d.score-m.score),r=p[0].pos),r>0){let m=n.substring(r),d={...e.charFormat};return d.styles&&d.styles.length>0&&(d.styles=d.styles.map(A=>({start:Math.max(0,A.start-r),end:Math.max(0,A.end-r),style:A.style})).filter(A=>A.end>A.start&&A.start<m.length)),{...e,text:m,charFormat:d}}return(n.match(/[^\u4e00-\u9fff\u3400-\u4dbf\w\s,.!?，。！？；：""''（）【】、]/g)||[]).length>n.length*.4?{...e,text:""}:e}replacePageFieldsInText(e,n){let r=e;for(let i of n){let a=i.instruction.trim()+i.result;if(a.length===0)continue;let s=r.indexOf(a);s>=0&&(r=r.slice(0,s)+i.result+r.slice(s+a.length))}return r}isValidChar(e){return e>=19968&&e<=40959||e>=13312&&e<=19903||e>=32&&e<=126||[12289,12290,65292,65294,12298,12299,65306,8216,8217,8220,8221,65288,65289,65311,65281,12288,8212,65291].includes(e)}cleanWordFieldCodes(e){let n=e.text,r=/第\s*PAGE\s*(\d+)\s*页\s*共\s*NUMPAGES\s*(\d+)\s*页/gi,i=n.replace(r,"第 $1 页 共 $2 页");if(i===n){let a=[/\bPAGE\b/gi,/\bNUMPAGES\b/gi,/\bDATE\b/gi,/\bTIME\b/gi,/\bSECTION\b/gi,/\bSECTIONPAGES\b/gi,/\bFILENAME\b/gi,/\bAUTHOR\b/gi,/\bTITLE\b/gi,/\bSUBJECT\b/gi,/\bKEYWORDS\b/gi,/\bCOMMENTS\b/gi,/\bCREATEDATE\b/gi,/\bSAVEDATE\b/gi,/\bPRINTDATE\b/gi,/\bEDITTIME\b/gi,/\bNUMWORDS\b/gi,/\bNUMCHARS\b/gi,/\bDOCPROPERTY\b/gi,/\bMERGEFIELD\b/gi,/\bREF\b/gi,/\bHYPERLINK\b/gi,/\bINCLUDEPICTURE\b/gi,/\bINCLUDETEXT\b/gi,/\bSEQ\b/gi,/\bTOC\b/gi,/\bTOC\s+o\s+"1-9"\b/gi,/\bTOC\s+o\s+"1-3"\b/gi,/\bEMBED\b/gi,/\bLIBREOFFICE\b/gi],s=n;for(let c of a)s=s.replace(c,"");s=s.replace(/"\s*https?:\/\/[^"]+\s*"/g," "),s=s.replace(/\bHYPERLINK\s+"[^"]*"\s*\u0001/g,""),s=s.replace(/\bHYPERLINK\s+"[^"]*"\s*/g,""),s=s.replace(/\bHYPERLINK\s+\S+\s+\u0001/g,""),s=s.replace(/\bHYPERLINK\s+\S+\s+/g,""),s=s.replace(/\u0001(?:[A-Z][a-z]+){2,}[A-Z]?/g,""),n=s}else n=i;let o=n.replace(/ {2,}/g," ").replace(/，\s*，/g,"，").replace(/。\s*。/g,"。").replace(/：\s*：/g,"：").trim();if(o!==n||n!==e.text){let a={...e.charFormat};return a.styles&&a.styles.length>0&&delete a.styles,{...e,text:o,charFormat:a}}return e}hasSignificantContent(e){if(e.length<2)return!1;if(Yo(e))return!0;let n=(e.match(/[\u4e00-\u9fff]/g)||[]).length,r=n/e.length;if(n>=2&&r>.3||(e.match(/[A-Za-z]{3,}/g)||[]).filter(c=>/[aeiouyAEIOUY]/.test(c)).length>=2)return!0;let o=/[，。、；：""''【】《》]/.test(e),a=/[\u4e00-\u9fff]{2,}/.test(e);return!!(o&&a||e.replace(/[\s\p{P}]/gu,"").length>=3&&n>=1)}shouldSkipParagraph(e){return this.hasTooManyJunkChars(e)}hasTooManyJunkChars(e){let n=new RegExp(`[${fe.JUNK_CHAR_CLASS}${fe.EXTRA_JUNK_CHARS}]`,"g"),r=e.match(n)||[];if(r.length>0){let i=e.trim().length;if(r.length>2||i>0&&r.length/i>.2)return!0}return!1}createFormattedParagraphsFromText(e){let n=[],i=e.includes("\x07")?/\n/:/\n\n/,o=e.split(i).filter(a=>a.trim().length>0);for(let a=0;a<o.length;a++){let s=o[a],c=this.cleanParagraph(s.trim());!this.shouldSkipParagraph(c)&&c.length>0&&n.push({text:c,paraFormat:this.detectParagraphFormat(c,a,o.length),charFormat:this.guessCharFormat(c,a)})}return n}splitMultiRowTables(e){let n=[];for(let r of e){let i=r.text||"";if(!i.includes("\x07\x07")){n.push(r);continue}let o=i.split(/\u0007{2,}/).map(a=>a.replace(/^\u0007+|\u0007+$/g,"")).filter(a=>a.length>0);if(o.length>=2)for(let a of o)n.push({...r,text:a});else n.push({...r,text:i.replace(/\u0007+$/g,"")})}return n}tryParseFormatsFromTableStream(e,n){let r=e.find(i=>i.name==="1Table"||i.name==="0Table");if(!r)return null;try{let i=this.ole.readStream(r);if(!i.data||i.data.length===0)return null;let o=i.data,a=[],s={};if(o.length>=4){let l=o[0]|o[1]<<8,f=o[2]|o[3]<<8;if(l>0&&l<1e3&&f>0&&f<500){M.log(`尝试从 1Table 解析样式表 (cstd=${l}, cbSTDBase=${f})`);let u=4+l*(f+20);try{let p=Zn(o,0,Math.min(u,o.length));M.log(`parseStylesheet returned ${p.length} styles`),p.length>0&&(M.log(`从 1Table 解析到 ${p.length} 个样式`),a.push(...p))}catch(p){M.warn(`从 1Table 解析样式失败: ${p}`)}}}for(let l=0;l<Math.min(2e3,o.length-10);l++){let f=o[l]|o[l+1]<<8,u=o[l+2]|o[l+3]<<8;if(f>0&&f<500&&u>=30&&u<=64){M.log(`可能找到字体表在偏移 ${l} (cttb=${f}, cbFfn=${u})`);try{let p=ni(o,l,f*u+4);if(Object.keys(p).length>0){M.log(`从 1Table 解析到 ${Object.keys(p).length} 个字体`),Object.assign(s,p);break}}catch{}}}let c=si(e,l=>this.ole.readStream(l));if(a.length>0||Object.keys(s).length>0||c.length>0)return{styles:a,fontTable:s,charts:c.length>0?c:void 0}}catch(i){M.warn(`从 1Table 解析格式失败: ${i}`)}return null}applyParsedStylesToParagraphs(e,n){if(!n.styles.length&&!Object.keys(n.fontTable).length)return;let r=Object.keys(n.fontTable)[0]||"Times New Roman";for(let i of e)i.charFormat?i.charFormat.fontName||(i.charFormat.fontName=r):i.charFormat={fontName:r,fontSize:12}}extractTextFromFullFile(){let e=new Uint8Array(this.buffer);return this.extractTextSimple(e)}};Ae(fe,"JUNK_CHAR_CLASS","伀倀藠俹醫蠀耀頀琀餀栀儀騀甀攀爀愀氀攀漀漀渀"),Ae(fe,"EXTRA_JUNK_CHARS","伇倈俼俿儀儜厬唀唕嘀噀圀堀嬀崀崜帀幀弰彀戀戀"),Ae(fe,"HIGH_BYTE_MAP",(()=>{let e=new Array(128).fill(null);return e[0]="€",e[2]="‚",e[3]="ƒ",e[4]="„",e[5]="…",e[6]="†",e[7]="‡",e[8]="ˆ",e[9]="‰",e[10]="Š",e[11]="‹",e[12]="Œ",e[14]="Ž",e[17]="‘",e[18]="’",e[19]="“",e[20]="”",e[21]="•",e[22]="–",e[23]="—",e[24]="˜",e[25]="™",e[26]="š",e[27]="›",e[28]="œ",e[30]="ž",e[31]="Ÿ",e})()),Ae(fe,"MAX_TOTAL_CHARS",10*1024*1024),Ae(fe,"MAX_IMAGES",50),Ae(fe,"BINARY_SIGNATURES",["JFIF","ICC_PROFILE","Exif","Photoshop","Adobe","sRGB","XYZ","gAMA","PNG","GIF8","BM","RIFF","ID3","ftyp","mov,","MOVI","AVI","WEBP","<?xml","<html","<!DOCTYPE","<!doctype","%PDF",` obj
`,"endobj",`stream
`,"endstream","PNG","ÿØÿ","ÿû","ÿó","ÿò","ID3","PK","PK","PK\x07\b"]),Ae(fe,"SIGNATURE_CHECK_INTERVAL",48);var li=fe;function ja(t,e){if(t.byteLength>52428800)return{success:!1,error:Hn()};try{return new li(t).parseWithFormat()}catch(n){let r=n instanceof Error?n.message:"未知错误";return{success:!1,error:`解析失败${e?`（文件: ${e}）`:""}: ${r}`}}}var Mt=96/72,au=/^(?:#[0-9a-f]{3,8}|rgba?\(\s*[\d.,%\s]+\)|transparent)$/i,su=/^[a-z-]+$/,cu=16;function ui(t){if(typeof t!="string")return"";let e=t.trim();return au.test(e)?e:""}function lu(t){let e=String(t||"").trim().replace(/^["']|["']$/g,"");return!e||e.length>32||/^Font\d+$/i.test(e)||/[\u0000-\u001f\u007f\ue000-\uf8ff]/.test(e)||!/^[\w\u4e00-\u9fff ·_.()（）+\-]+$/.test(e)?"":e}function fu(t){let e=lu(t),n=[];return e&&n.push(`"${e}"`),n.push('"FangSong"','"仿宋"','"FangSong_GB2312"','"仿宋_GB2312"','"STFangsong"','"SimSun"','"宋体"','"Microsoft YaHei"','"PingFang SC"','"Segoe UI"',"Arial","sans-serif"),n.join(", ")}function dn(t){return String(t||"").replace(/\u0007/g,"  ｜  ").replace(/[\u0000-\u0006\u0008\u000e-\u001f]/g,"").replace(/\u000b/g,`
`)}function Ya(t){return String(t||"").replace(/[\u0000-\u0006\u0008\u000e-\u001f]/g,"").replace(/\u000b/g,`
`)}function fi(t,e,n){if(t.textContent=e,!n)return;let r=Number(n.fontSize);Number.isFinite(r)&&r>0&&(t.style.fontSize=`${Math.max(8,Math.min(128,r*Mt)).toFixed(2)}px`),n.fontName&&(t.style.fontFamily=fu(n.fontName)),n.bold&&(t.style.fontWeight="700"),n.italic&&(t.style.fontStyle="italic");let i=[];n.underline&&i.push("underline"),n.strikethrough&&i.push("line-through"),i.length&&(t.style.textDecoration=i.join(" "));let o=ui(n.color);o&&(t.style.color=o);let a=ui(n.highlight);a&&(t.style.backgroundColor=a==="transparent"?"":a,t.style.padding="0 1px"),n.superscript?t.style.verticalAlign="super":n.subscript&&(t.style.verticalAlign="sub")}function qa(t,e,n){let r=Array.isArray(n?.styles)?n.styles.filter(s=>s&&s.style):[];if(!r.length){fi(t,e,n);return}let i=r.map(s=>({start:Math.max(0,Math.min(e.length,Number(s.start)||0)),end:Math.max(0,Math.min(e.length,Number(s.end)||0)),style:s.style})).filter(s=>s.end>s.start).sort((s,c)=>s.start-c.start);if(!i.length){fi(t,e,n);return}let o=(s,c)=>{if(!s)return;let l=document.createElement("span");fi(l,s,{...n,...c}),t.appendChild(l)},a=0;for(let s of i){s.start>a&&o(e.slice(a,s.start),{});let c=Math.max(a,s.start);s.end>c&&o(e.slice(c,s.end),s.style),a=Math.max(a,s.end)}a<e.length&&o(e.slice(a),{})}function pu(t,e){let n=Number(e?.lineSpacing);if(!Number.isFinite(n)||n<=0)return;if((e.lineSpacingUnit||(n>4?"pt":"multiple"))==="pt"){let i=Math.max(10,Math.min(160,n*Mt));t.style.lineHeight=`${i.toFixed(1)}px`}else t.style.lineHeight=String(Math.max(.85,Math.min(3.2,n)))}function di(t,e,n,r={}){if(!e)return;let i=!!r.inTable,o={left:"left",center:"center",right:"right",justify:"justify"};if(e.alignment&&o[e.alignment]&&(t.style.textAlign=o[e.alignment]),!i){let s=Number(e.spaceBefore),c=Number(e.spaceAfter);Number.isFinite(s)&&s>=0&&(t.style.marginTop=`${Math.min(48,s*Mt).toFixed(1)}px`),Number.isFinite(c)&&c>=0&&(t.style.marginBottom=`${Math.min(48,c*Mt).toFixed(1)}px`)}if(pu(t,e),!n&&!i){let s=Number(e.indent);Number.isFinite(s)&&s>0&&(t.style.paddingLeft=`${Math.min(180,s*Mt).toFixed(1)}px`);let c=Number(e.firstLineIndent);Number.isFinite(c)&&Math.abs(c)>.2&&(t.style.textIndent=`${Math.max(-60,Math.min(120,c*Mt)).toFixed(1)}px`)}let a=ui(e.backgroundColor);a&&!i&&(t.style.backgroundColor=a)}function uu(t){let e=t.indexOf(",");if(e===-1)throw new Error("invalid data uri");let n=t.slice(5,e),r=(n.split(";")[0]||"image/png").trim(),i=t.slice(e+1);if(/;base64/i.test(n)){let o=atob(i.replace(/\s+/g,"")),a=new Uint8Array(o.length);for(let s=0;s<o.length;s+=1)a[s]=o.charCodeAt(s);return new Blob([a],{type:r})}return new Blob([decodeURIComponent(i)],{type:r})}function du(t){return/^\s*(?:\d+\s*[.、)）]|[一二三四五六七八九十]+\s*[、.）)]|[•·▪◦●○■□◆◇\-–—*]\s*)/.test(t)}function Rt(t){return String(t?.text||"")}function pi(t){return t?t.paraFormat?.table?.inTable?!0:Rt(t).includes("\x07"):!1}function hu(t){let e=Rt(t).split("\x07").map(n=>Ya(n));for(;e.length>1&&e[e.length-1]==="";)e.pop();return e.length||e.push(""),e}function gu(t,e,n,r){let i=Ya(e);if(!i.trim()){t.textContent=" ";return}i.split(`
`).forEach((s,c)=>{c>0&&t.appendChild(document.createElement("br"));let l=document.createElement("span");qa(l,s,n),t.appendChild(l)});let a=Number(r?.firstLineIndent);Number.isFinite(a)&&a>.2&&(t.style.textIndent=`${Math.min(48,a*Mt).toFixed(1)}px`)}function mu(t){let e=t.map(f=>{let u=f.paraFormat||{},p=hu(f),h=Array.isArray(u.table?.cells)?u.table.cells.length:0;return{paragraph:f,pf:u,cf:f.charFormat||{},cells:p,expected:h}}),n=Math.max(2,...e.map(f=>Math.max(f.expected,f.cells.length))),r=Math.min(cu,n),i=new Array(r).fill(2);for(let f of e)for(let u=0;u<r;u+=1){let p=[...f.cells[u]||""].length;p>i[u]&&(i[u]=p)}let o=i.map(f=>Math.max(3,Math.min(42,f))),a=o.reduce((f,u)=>f+u,0),s=x("table",{class:"ap-legacy-doc-table"}),c=document.createElement("colgroup");for(let f=0;f<r;f+=1){let u=document.createElement("col");u.style.width=`${(o[f]/a*100).toFixed(2)}%`,c.appendChild(u)}s.appendChild(c);let l=document.createElement("tbody");for(let f of e){let u=document.createElement("tr");for(let p=0;p<r;p+=1){let h=document.createElement("td");di(h,f.pf,!1,{inTable:!0}),gu(h,f.cells[p]||"",f.cf,f.pf),u.appendChild(h)}l.appendChild(u)}return s.appendChild(l),s}function xu(t){let e=Rt(t),n=dn(e),r=t.charFormat||{},i=t.paraFormat||{},o=Number(i.headingLevel)||0,a=o>=1&&o<=6,s="p";a&&(s=o<=1?"h1":o===2?"h2":"h3");let c=document.createElement(s);if(di(c,i,a),!a&&i.listType){let f=String(i.listStyle||"").toLowerCase();if(f&&su.test(f)&&f!=="none"&&!du(n)){let u=document.createElement("span");u.className="ap-legacy-bullet",u.textContent="•",c.appendChild(u)}}return n.split(`
`).forEach((f,u)=>{u>0&&c.appendChild(document.createElement("br"));let p=document.createElement("span");qa(p,f,r),c.appendChild(p)}),c}function Au(t){let e=x("p",{class:"ap-legacy-gap","aria-hidden":"true"}," ");return di(e,t?.paraFormat||{},!1),e}async function Xa({bytes:t,format:e,container:n}){let r;try{let A=t.buffer.slice(t.byteOffset,t.byteOffset+t.byteLength);r=ja(A,`legacy.${e.ext||"doc"}`)}catch(A){throw new Error(`无法解析该${e.label||"旧版文档"}，文件可能已损坏、已加密或不是有效的 Word/WPS 二进制文档。`,{cause:A})}if(!r||r.success===!1||!r.document)throw new Error(`无法解析该${e.label||"旧版文档"}，文件可能已损坏、已加密或不是有效的 Word/WPS 二进制文档。`);let i=Array.isArray(r.document.paragraphs)?r.document.paragraphs:[],o=x("article",{class:"ap-paper ap-docx ap-legacy-doc"}),a=!1,s=!1,c=0,l=A=>{for(let y=A;y<i.length;y+=1)if(dn(Rt(i[y])).trim())return pi(i[y]);return!1},f=0;for(;f<i.length;){let A=i[f];if(pi(A)){let C=[];for(;f<i.length;){let w=i[f];if(pi(w)){C.push(w),f+=1;continue}if(!dn(Rt(w)).trim()&&l(f+1)){f+=1;continue}break}if(C.length){o.appendChild(mu(C)),a=!0,s=!0,c=0;continue}}if(!dn(Rt(A)).trim()){f+=1;let C=i.slice(f).some(w=>dn(Rt(w)).trim());if(!a||!C||l(f))continue;c+=1,c<=24&&o.appendChild(Au(A));continue}c=0,a=!0,s=!0,o.appendChild(xu(A)),f+=1}let u=[],h=(Array.isArray(r.document.pictures)&&r.document.pictures.length?r.document.pictures:Array.isArray(r.document.images)?r.document.images.map(A=>({dataUrl:A})):[]).filter(A=>A&&typeof A.dataUrl=="string"&&A.dataUrl.startsWith("data:image/")).slice(0,40);if(h.length){a=!0;let A=x("div",{class:"ap-legacy-images"});for(let y of h){let C=document.createElement("img");C.alt="文档图片",C.loading="lazy",C.referrerPolicy="no-referrer",Number.isFinite(y.widthPx)&&y.widthPx>0&&(C.style.maxWidth=`${Math.min(100,Math.max(20,y.widthPx))}%`);try{let w=URL.createObjectURL(uu(y.dataUrl));u.push(w),C.src=w}catch{C.src=y.dataUrl}A.appendChild(C)}o.appendChild(A)}!s&&!h.length&&o.appendChild(x("div",{class:"ap-empty"},x("div",{class:"ap-empty-title"},"文档中没有可显示的文本内容"),x("div",null,"该文档可能只包含图片、图形或受保护的内容，请下载后查看。")));let m=x("div",{class:"ap-docx-scroll ap-legacy-scroll"},o),d=x("div",{class:"ap-viewer ap-docx-viewer"},m);return n.appendChild(d),{destroy(){for(let A of u)URL.revokeObjectURL(A)}}}function Ka(...t){return Be("office","Office 渲染").readPptContent(...t)}function Ja(...t){return Be("office","Office 渲染").toMarkdown(...t)}var St=96/72,bu={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",bmp:"image/bmp",webp:"image/webp",svg:"image/svg+xml",dib:"image/bmp"};function Je(t){let e=Number(t);return Number.isFinite(e)?e*St:0}function gn(t,e,n){return Math.max(e,Math.min(n,t))}function yu(t){let e=t.find(n=>n&&n.size&&n.size.widthPt>0&&n.size.heightPt>0);return e?e.size:{widthPt:960,heightPt:540}}function wu(t){if(!t||typeof t!="object")return"";let{r:e,g:n,b:r}=t;if(![e,n,r].every(s=>Number.isFinite(Number(s))))return"";let i=gn(Math.round(e),0,255),o=gn(Math.round(n),0,255),a=gn(Math.round(r),0,255);return`rgb(${i}, ${o}, ${a})`}function Va(t,e={}){let n=document.createElement("div");n.className=e.inCell?"ap-lp ap-lp-cell":"ap-lp";let r={left:"left",center:"center",right:"right",justify:"justify",justifyLow:"justify",distributed:"justify"};t.alignment&&r[t.alignment]&&(n.style.textAlign=r[t.alignment]),Number.isFinite(t.indentLeftPt)&&t.indentLeftPt>0&&(n.style.paddingLeft=`${Je(t.indentLeftPt).toFixed(2)}px`),Number.isFinite(t.indentFirstLinePt)&&Math.abs(t.indentFirstLinePt)>.1&&(n.style.textIndent=`${Je(t.indentFirstLinePt).toFixed(2)}px`),Number.isFinite(t.lineSpacing)&&t.lineSpacing>0&&(n.style.lineHeight=String(gn(t.lineSpacing,.8,4))),Number.isFinite(t.spacingBeforePt)&&t.spacingBeforePt>0&&(n.style.marginTop=`${Je(t.spacingBeforePt).toFixed(2)}px`),Number.isFinite(t.spacingAfterPt)&&t.spacingAfterPt>0&&(n.style.marginBottom=`${Je(t.spacingAfterPt).toFixed(2)}px`);let i=Array.isArray(t.runs)?t.runs:[],o=!1;for(let a of i){let s=String(a?.text??"");if(!s)continue;o=!0;let c=document.createElement("span");c.className="ap-lr",c.textContent=s;let l=Number(a.sizePt),f=gn(Number.isFinite(l)&&l>0?l:e.inCell?12:18,4,400);c.style.fontSize=`${(f*St).toFixed(2)}px`;let u=wu(a.color);u&&(c.style.color=u);let p=String(a.fontFamily||"").trim().replace(/^["']|["']$/g,"").replace(/["\\]/g,"");c.style.fontFamily=`${p?`"${p}", `:""}"Microsoft YaHei", "PingFang SC", "SimSun", "Segoe UI", Arial, sans-serif`,a.bold&&(c.style.fontWeight="700"),a.italic&&(c.style.fontStyle="italic");let h=[];a.underline&&h.push("underline"),a.strike&&h.push("line-through"),h.length&&(c.style.textDecoration=h.join(" ")),a.superscript?c.style.verticalAlign="super":a.subscript&&(c.style.verticalAlign="sub"),n.appendChild(c)}return o||(n.appendChild(document.createTextNode(" ")),n.style.minHeight="0.8em"),n}function Cu(t){let e=Array.isArray(t.rows)?t.rows:[];if(!e.length)return null;let n=document.createElement("table");n.className="ap-legacy-table";let r=Array.isArray(t.columns)?t.columns:[];if(r.length){let a=document.createElement("colgroup"),s=r.reduce((c,l)=>c+(Number(l?.widthPt)||1),0)||1;for(let c of r){let l=document.createElement("col");l.style.width=`${((Number(c?.widthPt)||1)/s*100).toFixed(3)}%`,a.appendChild(l)}n.appendChild(a)}let i=document.createElement("tbody");return e.slice(0,200).forEach(a=>{let s=document.createElement("tr");(Array.isArray(a?.cells)?a.cells:[]).forEach(l=>{let f=document.createElement("td");Number(l?.colSpan)>1&&(f.colSpan=Math.min(50,Math.round(l.colSpan))),Number(l?.rowSpan)>1&&(f.rowSpan=Math.min(50,Math.round(l.rowSpan)));let u=Array.isArray(l?.blocks)?l.blocks:[],p=!1;for(let h of u)h?.kind==="paragraph"&&(f.appendChild(Va(h,{inCell:!0})),p=!0);p||(f.textContent=""),s.appendChild(f)}),i.appendChild(s)}),n.appendChild(i),n}function Eu(t,e,n={}){let r=!1;for(let i of Array.isArray(e)?e:[])if(!(!i||typeof i!="object")){if(i.kind==="paragraph")t.appendChild(Va(i,n)),r=!0;else if(i.kind==="image"){let o=bu[String(i.format||"").toLowerCase()];if(o&&typeof i.base64=="string"&&i.base64.length){let a=document.createElement("img");a.className="ap-legacy-ppt-img",a.alt="",a.draggable=!1,a.src=`data:${o};base64,${i.base64}`,t.appendChild(a),r=!0}}else if(i.kind==="table"){let o=Cu(i);o&&(o.style.position="absolute",o.style.inset="0",o.style.width="100%",o.style.height="100%",t.appendChild(o),r=!0)}else if(i.kind==="embeddedObject"){let o=document.createElement("div");o.className="ap-ppt-chart-ph",o.textContent="嵌入对象暂不支持在线渲染，下载后可查看",t.appendChild(o),r=!0}}return r}function Su(t,e,n){let r=document.createElement("div");r.className="ap-slide ap-legacy-slide",r.style.width=`${e}px`,r.style.height=`${n}px`,r.style.backgroundColor="#ffffff",r.style.fontFamily='"Microsoft YaHei", "PingFang SC", "SimSun", "Segoe UI", Arial, sans-serif';let i=t?.size&&t.size.widthPt>0?t.size:{widthPt:e/St,heightPt:n/St},o=e/(i.widthPt*St),a=n/(i.heightPt*St),s=Array.isArray(t?.shapes)?t.shapes:[];for(let c of s){let l=c?.frame;if(!l)continue;let f=document.createElement("div");f.className="ap-shape ap-legacy-shape",f.style.left=`${(Je(l.xPt)*o).toFixed(2)}px`,f.style.top=`${(Je(l.yPt)*a).toFixed(2)}px`,f.style.width=`${Math.max(0,Je(l.widthPt)*o).toFixed(2)}px`,f.style.height=`${Math.max(0,Je(l.heightPt)*a).toFixed(2)}px`;let u=Number(c.rotationDeg);Number.isFinite(u)&&Math.abs(u)>.05&&(f.style.transform=`rotate(${u.toFixed(2)}deg)`);let p=Je(c.insetLeftPt),h=Je(c.insetTopPt),m=Je(c.insetRightPt),d=Je(c.insetBottomPt);f.style.padding=`${h.toFixed(2)}px ${m.toFixed(2)}px ${d.toFixed(2)}px ${p.toFixed(2)}px`;let A=document.createElement("div");A.className="ap-legacy-shape-content",Eu(A,c.blocks)&&(f.appendChild(A),r.appendChild(f))}return r}function Iu(t){let e=0,n=0,r=i=>{for(let o of Array.isArray(i)?i:[])if(o){if(o.kind==="paragraph")for(let a of Array.isArray(o.runs)?o.runs:[])e+=String(a?.text||"").trim().length;else if(o.kind==="image")n+=1;else if(o.kind==="table")for(let a of Array.isArray(o.rows)?o.rows:[])for(let s of Array.isArray(a?.cells)?a.cells:[])r(s?.blocks)}};for(let i of t)for(let o of Array.isArray(i?.shapes)?i.shapes:[])r(o?.blocks);return e>0||n>0}function ku(t,e){let n=yu(t),r=Math.max(120,n.widthPt*St),i=Math.max(90,n.heightPt*St),o=t.length,a=t.map(P=>Su(P,r,i)),s=x("button",{type:"button",class:"ap-ppt-nav ap-prev",title:"上一页 (←)","aria-label":"上一张幻灯片",onclick:()=>{A>0&&S(A-1)}},Z("chevron-left",20)),c=x("button",{type:"button",class:"ap-ppt-nav ap-next",title:"下一页 (→)","aria-label":"下一张幻灯片",onclick:()=>{A<o-1&&S(A+1)}},Z("chevron-right",20)),l=x("div",{class:"ap-ppt-canvas"}),f=x("div",{class:"ap-ppt-counter"},`1 / ${o}`),u=x("div",{class:"ap-pptx-stage"},l,x("div",{class:"ap-ppt-arrows"},s,c),f),p=x("div",{class:"ap-pptx-film",role:"tablist","aria-label":"幻灯片缩略图"}),h=x("div",{class:"ap-viewer ap-pptx ap-legacy-ppt"},u,p),m=()=>{let v=window.innerWidth<=760?52:70,D=r/i;return{innerW:Math.max(48,Math.min(168,Math.round(v*D))),innerH:v}},d=[];for(let P=0;P<o;P+=1){let v=m(),D=x("span",{class:"ap-thumb-wrap"});D.style.width=`${v.innerW}px`,D.style.height=`${v.innerH}px`;let T=a[P].cloneNode(!0);T.style.position="absolute",T.style.left="0",T.style.top="0",T.style.transformOrigin="top left",T.style.transform=`scale(${(v.innerH/i).toFixed(6)})`,D.appendChild(T);let R=x("button",{type:"button",class:"ap-thumb",role:"tab","aria-label":`第 ${P+1} 张幻灯片`,title:`第 ${P+1} 张幻灯片`,onclick:()=>S(P)},D,x("span",{class:"ap-thumb-num"},String(P+1)));R.style.width=`${v.innerW+4}px`,R.style.height=`${v.innerH+4}px`,d.push(R),p.appendChild(R)}let A=0,y=null,C=!1,w=null,k=1,F=()=>{if(C)return;let P=getComputedStyle(u),v=(parseFloat(P.paddingLeft)||0)+(parseFloat(P.paddingRight)||0),D=(parseFloat(P.paddingTop)||0)+(parseFloat(P.paddingBottom)||0),T=Math.max(20,u.clientWidth-v),R=Math.max(20,u.clientHeight-D);k=Math.max(.04,Math.min(T/r,R/i)),l.style.width=`${(r*k).toFixed(2)}px`,l.style.height=`${(i*k).toFixed(2)}px`,y&&(y.style.transform=`scale(${k.toFixed(6)})`)},I=()=>{f.textContent=`${A+1} / ${Ee(o)}`,s.disabled=A<=0,c.disabled=A>=o-1,d.forEach((v,D)=>{let T=D===A;v.classList.toggle("ap-active",T),v.setAttribute("aria-selected",T?"true":"false")});let P=d[A];if(P?.scrollIntoView)try{P.scrollIntoView({block:"nearest",inline:"nearest"})}catch{}};function S(P){if(C)return;let v=Math.max(0,Math.min(o-1,Math.round(P)));A=v,y&&y.parentNode===l&&l.removeChild(y),y=a[v],y.style.transform=`scale(${k.toFixed(6)})`,l.appendChild(y),F(),I()}return typeof ResizeObserver=="function"&&(w=new ResizeObserver(()=>F()),w.observe(u)),e.appendChild(h),S(0),{onShow(){F()},handleKeyDown(P){if(C||P.ctrlKey||P.metaKey||P.altKey)return!1;let v=P.key;return v==="ArrowLeft"||v==="PageUp"?(A>0&&S(A-1),!0):v==="ArrowRight"||v==="PageDown"?(A<o-1&&S(A+1),!0):v==="Home"?(S(0),!0):v==="End"?(S(o-1),!0):!1},destroy(){C=!0,w?.disconnect()}}}function hn(t,e){let n=String(e||""),r=0,i=(s,c,l={})=>{if(!s)return;let f=t;c&&(f=document.createElement(c),Object.assign(f.style,l),t.appendChild(f)),f.appendChild(document.createTextNode(s))},o=/\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,a;for(;a=o.exec(n);){if(a.index>r&&i(n.slice(r,a.index)),a[1]!==void 0)i(a[1],"strong");else if(a[2]!==void 0)i(a[2],"code");else if(a[3]!==void 0){let s=document.createElement("a");s.textContent=a[3],s.href=a[4],s.target="_blank",s.rel="noopener noreferrer",t.appendChild(s)}r=o.lastIndex}r<n.length&&i(n.slice(r))}function vu(t){let e=x("article",{class:"ap-paper ap-docx ap-legacy-outline"}),n=String(t).replace(/\r\n?/g,`
`).split(`
`),r=null,i=null,o=null,a=()=>{r=null},s=()=>{i=null},c=()=>{if(o===null)return;let f=document.createElement("p");hn(f,o),e.appendChild(f),o=null},l=()=>{c(),a(),s()};for(let f of n){let p=f.replace(/\s+$/,"").trim();if(!p){c(),s();continue}if(/^-{3,}$/.test(p)||/^\*{3,}$/.test(p)){l(),e.appendChild(document.createElement("hr"));continue}let h=/^(#{1,6})\s+(.*)$/.exec(p);if(h){l();let y=Math.min(3,Math.max(2,h[1].length)),C=document.createElement(`h${y}`);hn(C,h[2].trim()),e.appendChild(C);continue}let m=/^[-*+]\s+(.*)$/.exec(p);if(m){c(),s(),(!r||r.tagName!=="UL")&&(r=document.createElement("ul"),e.appendChild(r));let y=document.createElement("li");hn(y,m[1]),r.appendChild(y);continue}let d=/^(\d+)[.)]\s+(.*)$/.exec(p);if(d){c(),s(),(!r||r.tagName!=="OL")&&(r=document.createElement("ol"),e.appendChild(r));let y=document.createElement("li");hn(y,d[2]),r.appendChild(y);continue}let A=/^>\s?(.*)$/.exec(p);if(A){if(c(),a(),!i){i=document.createElement("blockquote"),e.appendChild(i);let C=document.createElement("p");i.appendChild(C)}let y=i.lastElementChild||i;hn(y,A[1]),y.appendChild(document.createElement("br"));continue}a(),s(),o!==null?o+=` ${p}`:o=p}l();for(let f of e.querySelectorAll("blockquote p"))f.lastChild&&f.lastChild.nodeName==="BR"&&f.removeChild(f.lastChild);return e}function Fu(t,e){let n=x("div",{class:"ap-viewer ap-docx-viewer ap-legacy-ppt-outline"});n.appendChild(x("div",{class:"ap-viewer-notice"},"旧版二进制演示文稿已按“文字大纲”方式预览；图片、图表与精确版式请下载后用 PowerPoint / WPS 查看。"));let r=x("div",{class:"ap-docx-scroll"},vu(t));return n.appendChild(r),e.appendChild(n),{destroy(){},onShow(){},handleKeyDown(){return!1}}}async function Za({bytes:t,format:e,container:n}){let r=t.buffer.slice(t.byteOffset,t.byteOffset+t.byteLength),i=null;try{let a=Ka(new Uint8Array(r.slice(0)));a&&Array.isArray(a.slides)&&a.slides.length&&Iu(a.slides)&&(i=a)}catch{i=null}if(i)try{return ku(i.slides,n)}catch(a){console.warn("[AttachmentPreview] Legacy PPT layout rendering failed, falling back to outline:",a)}let o="";try{o=await Ja(new Uint8Array(r.slice(0)))}catch(a){throw new Error(`无法解析该${e.label||"旧版演示文稿"}，文件可能已损坏、已加密或格式不受支持。`,{cause:a})}if(!o||!o.trim())throw new Error(`无法解析该${e.label||"旧版演示文稿"}，文件可能已损坏、已加密或格式不受支持。`);return Fu(o,n)}var Pu=96/72,ar=96/1440,Bu=new Set(["fonttbl","stylesheet","info","pict","object","objdata","listtable","listoverridetable","rsidtbl","generator","themedata","colorschememapping","latentstyles","datastore","xmlnstbl","mmathPr","fldinst","filetbl","revtbl","pgdsctbl","shppict","nonshppict","bkmkstart","bkmkend","header","headerl","headerr","headerf","footer","footerl","footerr","footerf","footnote","annotation","atnid","atnauthor","background","xe","tc"]),Tu={936:"gb18030",950:"big5",932:"shift_jis",949:"euc-kr",1252:"windows-1252",65001:"utf-8"};function Mu(t){return Tu[t]||"windows-1252"}function Ru(){return{skip:!1,dest:"",hadControl:!1,bold:!1,italic:!1,underline:!1,strike:!1,fontSizeHalfPt:22,colorIndex:0,highlightIndex:0,ucSkip:1,pendingSkip:0,align:"left",indentLeft:0,indentFirst:0,spaceBefore:0,spaceAfter:0,inTableRow:!1,codepage:1252}}function hi(t){return{...t}}function Du(t,e){if(!t.length)return"";let n=new Uint8Array(t);try{return new TextDecoder(Mu(e)).decode(n)}catch{try{return new TextDecoder("windows-1252").decode(n)}catch{return String.fromCharCode(...n)}}}function es({bytes:t,container:e}){let n=new TextDecoder("latin1").decode(t),r=x("article",{class:"ap-paper ap-docx ap-rtf-doc"}),i=null,o=null,a=null,s=[],c=[],l=!1,f=[{r:0,g:0,b:0}],u={r:0,g:0,b:0},p=Ru(),h=[],m=()=>{if(!c.length)return;let v=Du(c,p.codepage);c=[],v&&s.push({text:v,state:hi(p)})},d=()=>{i||(i=document.createElement("p"),i.className="ap-rtf-p",o=document.createElement("span"),o.className="ap-rtf-line",i.appendChild(o),a={align:p.align,indentLeft:p.indentLeft,indentFirst:p.indentFirst,spaceBefore:p.spaceBefore,spaceAfter:p.spaceAfter})},A=()=>{if(m(),!s.length)return;d();let v=[];for(let D of s){if(!D.text)continue;let T=D.state,R=`${T.bold?1:0}${T.italic?1:0}${T.underline?1:0}${T.strike?1:0}|${T.fontSizeHalfPt}|${T.colorIndex}|${T.highlightIndex}`,b=v[v.length-1];b&&b.signature===R?b.text+=D.text:v.push({signature:R,text:D.text,state:T})}for(let D of v){let T=D.state,R=D.text;if(!R)continue;let b=document.createElement("span");b.textContent=R,T.bold&&(b.style.fontWeight="700"),T.italic&&(b.style.fontStyle="italic");let E=[];T.underline&&E.push("underline"),T.strike&&E.push("line-through"),E.length&&(b.style.textDecoration=E.join(" "));let B=Number.isFinite(T.fontSizeHalfPt)?T.fontSizeHalfPt/2:11;b.style.fontSize=`${Math.max(6,Math.min(96,B*Pu)).toFixed(2)}px`;let Q=f[T.colorIndex];Q&&(b.style.color=`rgb(${Q.r}, ${Q.g}, ${Q.b})`);let G=T.highlightIndex>0?f[T.highlightIndex]:null;G&&(b.style.backgroundColor=`rgb(${G.r}, ${G.g}, ${G.b})`),o.appendChild(b),R.trim()&&(l=!0)}s=[]},y=(v,D)=>{let T=D||p;T.align==="center"?v.style.textAlign="center":T.align==="right"?v.style.textAlign="right":T.align==="justify"&&(v.style.textAlign="justify"),T.indentLeft>0&&(v.style.paddingLeft=`${(T.indentLeft*ar).toFixed(2)}px`),Math.abs(T.indentFirst)>.5&&(v.style.textIndent=`${(T.indentFirst*ar).toFixed(2)}px`),T.spaceBefore>0&&(v.style.marginTop=`${(T.spaceBefore*ar).toFixed(2)}px`),T.spaceAfter>0&&(v.style.marginBottom=`${(T.spaceAfter*ar).toFixed(2)}px`)},C=(v=!1)=>{if(A(),!i){if(!v)return;d()}y(i,a),r.appendChild(i),i=null,o=null,a=null},w=v=>{v&&s.push({text:v,state:hi(p)})},k=v=>{if(!p.skip){if(v==="*"){p.skip=!0,p.dest="*";return}if(p.pendingSkip>0){p.pendingSkip-=1;return}v==="\\"||v==="{"||v==="}"?w(v):v==="~"?w(" "):(v==="_"||v==="-")&&w(v==="_"?"‑":"")}},F=0,I=n.length;for(;F<I;){let v=n[F];if(v==="{"){A(),h.push(hi(p)),p.hadControl=!1,F+=1;continue}if(v==="}"){A(),h.length&&(p=h.pop()),F+=1;continue}if(v==="\r"||v===`
`){F+=1;continue}if(v==="\\"){if(F+=1,F>=I)break;let D=n[F];if(D==="'"){let G=n.slice(F+1,F+3);if(/^[0-9a-fA-F]{2}$/.test(G)){F+=3,p.skip||(p.pendingSkip>0?p.pendingSkip-=1:c.push(parseInt(G,16)));continue}m(),F+=1,w("'");continue}if(m(),!/[a-zA-Z]/.test(D)){F+=1,k(D);continue}let T="";for(;F<I&&/[a-zA-Z]/.test(n[F]);)T+=n[F],F+=1;let R=null,b=1,E=F;n[F]==="-"&&(b=-1,F+=1);let B="";for(;F<I&&n[F]>="0"&&n[F]<="9";)B+=n[F],F+=1;if(B?R=b*Number(B):n[E]==="-"&&(F=E),n[F]===" "&&(F+=1),T==="ansicpg"&&R!==null){p.codepage=R;continue}if(T==="colortbl"){p.skip=!0,p.dest="colortbl",f=[],u={r:0,g:0,b:0};continue}if(p.skip){p.dest==="colortbl"&&(T==="red"?u.r=Math.max(0,Math.min(255,R??0)):T==="green"?u.g=Math.max(0,Math.min(255,R??0)):T==="blue"&&(u.b=Math.max(0,Math.min(255,R??0))));continue}let Q=p.hadControl;if(p.hadControl=!0,!Q&&Bu.has(T)){p.skip=!0,p.dest=T;continue}switch(p.pendingSkip>0,T){case"b":p.bold=R!==0;break;case"i":p.italic=R!==0;break;case"ul":p.underline=R!==0;break;case"strike":p.strike=R!==0;break;case"plain":p.bold=!1,p.italic=!1,p.underline=!1,p.strike=!1,p.fontSizeHalfPt=22,p.colorIndex=0,p.highlightIndex=0;break;case"fs":R&&R>0&&(p.fontSizeHalfPt=Math.max(8,Math.min(400,R)));break;case"cf":R!==null&&R>=0&&(p.colorIndex=R);break;case"highlight":R!==null&&R>=0&&(p.highlightIndex=R);break;case"pard":p.align="left",p.indentLeft=0,p.indentFirst=0,p.spaceBefore=0,p.spaceAfter=0;break;case"ql":p.align="left";break;case"qc":p.align="center";break;case"qr":p.align="right";break;case"qj":p.align="justify";break;case"li":R!==null&&(p.indentLeft=R);break;case"fi":R!==null&&(p.indentFirst=R);break;case"sb":R!==null&&(p.spaceBefore=Math.max(0,R));break;case"sa":R!==null&&(p.spaceAfter=Math.max(0,R));break;case"par":C(!0);break;case"line":A(),d(),o.appendChild(document.createElement("br"));break;case"tab":w("	");break;case"cell":w("  ｜  ");break;case"row":C(!0);break;case"emdash":w("—");break;case"endash":w("–");break;case"bullet":w("•");break;case"lquote":w("‘");break;case"rquote":w("’");break;case"ldblquote":w("“");break;case"rdblquote":w("”");break;case"uc":R!==null&&R>=0&&(p.ucSkip=Math.min(10,R));break;case"u":{if(R!==null){let G=R<0?R+65536:R;w(String.fromCharCode(G&65535)),p.pendingSkip=p.ucSkip}break}default:break}continue}if(p.skip){p.dest==="colortbl"&&v===";"&&(f.push({...u}),u={r:0,g:0,b:0}),F+=1;continue}if(p.pendingSkip>0){p.pendingSkip-=1,F+=1;continue}m(),w(v),F+=1}C(!1),l||r.appendChild(x("div",{class:"ap-empty"},x("div",{class:"ap-empty-title"},"RTF 文档中没有可显示的文本内容"),x("div",null,"该文档可能只包含图片或嵌入对象，请下载后查看。")));let S=x("div",{class:"ap-docx-scroll"},r),P=x("div",{class:"ap-viewer ap-docx-viewer ap-rtf-viewer"},S);return e.appendChild(P),{destroy(){}}}var ts=6e5,_u=18e4,ns=6e3,Lu={html:["HTML","html"],htm:["HTML","html"],vue:["Vue","html"],svelte:["Svelte","html"],css:["CSS","css"],scss:["SCSS","css"],sass:["Sass","css"],less:["Less","css"],js:["JavaScript","js"],mjs:["JavaScript","js"],cjs:["JavaScript","js"],jsx:["React JSX","js"],ts:["TypeScript","js"],tsx:["React TSX","js"],py:["Python","python"],java:["Java","clike"],cpp:["C++","clike"],hpp:["C++ Header","clike"],cs:["C#","clike"],go:["Go","clike"],rs:["Rust","clike"],swift:["Swift","clike"],kt:["Kotlin","clike"],scala:["Scala","clike"],dart:["Dart","clike"],proto:["Protobuf","clike"],php:["PHP","php"],rb:["Ruby","ruby"],sh:["Shell","shell"],bash:["Bash","shell"],zsh:["Zsh","shell"],bat:["Batch","bat"],ps1:["PowerShell","ps1"],sql:["SQL","sql"],lua:["Lua","lua"],graphql:["GraphQL","graphql"],diff:["Diff","diff"],patch:["Patch","diff"],yaml:["YAML","yaml"],yml:["YAML","yaml"],toml:["TOML","yaml"],ini:["INI","ini"],conf:["Config","ini"],env:["Env","ini"],properties:["Properties","ini"]};function It(t){return String(t||"").trim().split(/\s+/).filter(Boolean).map(e=>e.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")}function gi(t){return`(?:${t.split(/\s+/).filter(Boolean).map(e=>[...e].map(n=>{let r=n.toLowerCase(),i=n.toUpperCase();return r!==i?`[${r}${i}]`:n}).join("")).join("|")})`}var Qu="async await break case catch class const continue debugger default delete do else export extends false finally for from function get if import in instanceof let new null of return set static super switch this throw true try typeof undefined var void while with yield interface type enum implements private protected public readonly declare namespace abstract as is keyof infer never unknown any number string boolean object symbol bigint",Nu="auto break case catch char class const continue default do double else enum extern final float for goto if implements import inline int interface long namespace new operator override private protected public register return short signed sizeof static struct super switch template this throw throws try typedef typename union unsigned using virtual void volatile while var let const function func package module go defer chan map range select struct type fn impl trait pub crate mod use where loop match mut ref move self Self val lazy companion object data sealed open suspend fun when record with assert boolean byte uint usize isize i32 i64 u32 u64 f32 f64 String",Ou="and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case self cls",zu="select from where insert into values update set delete create table alter drop index view join left right inner outer full on as and or not null is in like between order by group having limit offset distinct union all case when then else end exists primary key foreign references default unique check constraint begin commit rollback transaction database schema if replace truncate trigger procedure function returns declare",Uu="if then else elif fi for in do done while until case esac function return local export readonly source alias echo exit cd set unset test shift trap select time",$u="and break do else elseif end false for function goto if in local nil not or repeat return then true until while",Hu="BEGIN END alias and begin break case class def defined? do else elsif end ensure false for if in module next nil not or redo rescue retry return self super then true undef unless until when while yield require include attr_accessor attr_reader attr_writer",Wu="abstract and array as break callable case catch class clone const continue declare default die do echo else elseif empty enddeclare endfor endforeach endif endswitch endwhile eval exit extends final finally fn for foreach function global goto if implements include include_once instanceof insteadof interface isset list match namespace new or print private protected public readonly require require_once return static switch throw trait try unset use var while xor yield true false null self parent",Gu="query mutation subscription fragment on type interface union enum input scalar schema directive extend implements repeatable";function ju(){return[{type:"comment",pattern:"\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*"},{type:"string",pattern:"`(?:\\\\[\\s\\S]|[^`\\\\])*`|\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*'"},{type:"keyword",pattern:`\\b(?:${It(Qu)})\\b`},{type:"literal",pattern:"\\b(?:true|false|null|undefined|NaN|Infinity)\\b"},{type:"number",pattern:"\\b(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)\\b"}]}function Yu(){return[{type:"comment",pattern:"\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*"},{type:"string",pattern:'"""[\\s\\S]*?"""|"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'|`(?:\\\\[\\s\\S]|[^`\\\\])*`'},{type:"keyword",pattern:`\\b(?:${It(Nu)})\\b`},{type:"literal",pattern:"\\b(?:true|false|null|nil|None|undefined|NaN|Infinity)\\b"},{type:"number",pattern:"\\b(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?[uUlLfF]*)\\b"}]}function qu(){return[{type:"comment",pattern:"#[^\\n]*"},{type:"tag",pattern:"@[A-Za-z_][\\w.]*"},{type:"string",pattern:`(?:[rRbBuUfF]{1,2})?(?:"""[\\s\\S]*?"""|'''[\\s\\S]*?'''|"(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*')`},{type:"keyword",pattern:`\\b(?:${It(Ou)})\\b`},{type:"literal",pattern:"\\b(?:True|False|None)\\b"},{type:"number",pattern:"\\b(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?j?)\\b"}]}function Xu(){return[{type:"comment",pattern:"<!--[\\s\\S]*?-->"},{type:"meta",pattern:"<!DOCTYPE[^>]*>"},{type:"keyword",pattern:"<\\/?[A-Za-z][\\w:.-]*"},{type:"tag",pattern:"\\/?>"},{type:"string",pattern:`"[^"\\n]*"|'[^'\\n]*'`},{type:"attr",pattern:"[A-Za-z_:@#][\\w:.-]*(?=\\s*=)"},{type:"literal",pattern:"&[a-zA-Z][a-zA-Z0-9#]*;"}]}function Ku(){return[{type:"comment",pattern:"\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*"},{type:"string",pattern:`"(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'`},{type:"keyword",pattern:"@[\\w-]+|!important\\b"},{type:"literal",pattern:"#[0-9a-fA-F]{3,8}\\b"},{type:"number",pattern:"(?:\\b\\d+(?:\\.\\d+)?(?:px|em|rem|%|vh|vw|vmin|vmax|ch|ex|s|ms|deg|turn|fr)?\\b|\\.\\d+(?:px|em|rem|%|s|ms)?)"},{type:"attr",pattern:"[-A-Za-z][\\w-]*(?=\\s*:)"},{type:"tag",pattern:"[.#][A-Za-z_][\\w-]*"}]}function Ju(){return[{type:"comment",pattern:"\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*|#[^\\n]*"},{type:"string",pattern:`"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'`},{type:"keyword",pattern:"<\\?php|<\\?=|\\?>"},{type:"attr",pattern:"\\$[A-Za-z_][\\w]*"},{type:"keyword",pattern:`\\b(?:${It(Wu)})\\b`},{type:"number",pattern:"\\b(?:0[xX][0-9a-fA-F]+|\\d+(?:\\.\\d+)?)\\b"}]}function Vu(){return[{type:"comment",pattern:"#[^\\n]*"},{type:"string",pattern:`"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|%[wWiIqQ]?\\[[^\\]]*\\]`},{type:"attr",pattern:"@{1,2}[A-Za-z_][\\w]*|\\$[A-Za-z_][\\w]*"},{type:"literal",pattern:":[A-Za-z_][\\w]*[!?]?"},{type:"keyword",pattern:`\\b(?:${It(Hu)})\\b`},{type:"number",pattern:"\\b\\d+(?:\\.\\d+)?\\b"}]}function Zu(){return[{type:"comment",pattern:"#[^\\n]*"},{type:"string",pattern:`"(?:\\\\.|[^"\\\\])*"|'[^']*'`},{type:"attr",pattern:"\\$\\{?[A-Za-z_][\\w]*\\}?|\\$[0-9@#?*!$-]"},{type:"keyword",pattern:`\\b(?:${It(Uu)})\\b`},{type:"number",pattern:"\\b\\d+\\b"}]}function ed(){return[{type:"comment",pattern:"(?:^|[ \\t])(?:::)[^\\n]*|^[ \\t]*"+gi("rem")+"\\b[^\\n]*"},{type:"attr",pattern:"%[^%\\n]+%|![^!\\n]+!"},{type:"string",pattern:'"(?:[^"\\n])*"'},{type:"keyword",pattern:gi("echo set if else for in do call goto exit cd dir copy move del rename start pause title cls setlocal endlocal not exist defined errorlevel")},{type:"number",pattern:"\\b\\d+\\b"}]}function td(){return[{type:"comment",pattern:"<#[\\s\\S]*?#>|#[^\\n]*"},{type:"string",pattern:`"(?:\`.|[^"\\n])*"|'[^']*'`},{type:"attr",pattern:"\\$[A-Za-z_][\\w:]*|-[A-Za-z][\\w]*"},{type:"keyword",pattern:"\\b(?:function|param|if|elseif|else|foreach|for|while|do|switch|default|break|continue|return|try|catch|finally|throw|class|enum|begin|process|end|true|false|null)\\b"},{type:"number",pattern:"\\b\\d+(?:\\.\\d+)?\\b"}]}function nd(){return[{type:"comment",pattern:"--[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/"},{type:"string",pattern:`'(?:''|[^'])*'|"(?:""|[^"])*"`},{type:"keyword",pattern:`\\b${gi(zu)}\\b`},{type:"number",pattern:"\\b\\d+(?:\\.\\d+)?\\b"}]}function rd(){return[{type:"comment",pattern:"--\\[[\\s\\S]*?\\]\\]|--[^\\n]*"},{type:"string",pattern:`\\[\\[[\\s\\S]*?\\]\\]|"(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'`},{type:"keyword",pattern:`\\b(?:${It($u)})\\b`},{type:"number",pattern:"\\b(?:0[xX][0-9a-fA-F]+|\\d+(?:\\.\\d+)?)\\b"}]}function id(){return[{type:"comment",pattern:"#[^\\n]*"},{type:"string",pattern:'"""[\\s\\S]*?"""|"(?:\\\\.|[^"\\\\\\n])*"'},{type:"attr",pattern:"\\$[A-Za-z_][\\w]*"},{type:"keyword",pattern:`\\b(?:${It(Gu)})\\b`},{type:"literal",pattern:"\\b(?:true|false|null)\\b"},{type:"number",pattern:"\\b\\d+(?:\\.\\d+)?\\b"}]}function od(){return[{type:"comment",pattern:"#[^\\n]*"},{type:"string",pattern:`"""[\\s\\S]*?"""|'''[\\s\\S]*?'''|"(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'`},{type:"tag",pattern:"^[ \\t]*\\[[^\\]\\n]+\\]"},{type:"attr",pattern:"^[ \\t]*(?:-[ \\t]+)?[A-Za-z0-9_.$/-]+(?=[ \\t]*[:=])"},{type:"keyword",pattern:"^[ \\t]*(?:export\\b|include\\b|import\\b)"},{type:"literal",pattern:"\\b(?:true|false|null|yes|no|on|off|True|False|None)\\b"},{type:"number",pattern:"(?<=[:=\\s])\\d+(?:\\.\\d+)?(?=\\s|$)"}]}function ad(){return[{type:"comment",pattern:"(?:^|[ \\t])[#;][^\\n]*"},{type:"string",pattern:`"(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'`},{type:"tag",pattern:"^[ \\t]*\\[[^\\]\\n]+\\]"},{type:"attr",pattern:"^[ \\t]*[A-Za-z0-9_.$/-]+(?=[ \\t]*[=:])"},{type:"keyword",pattern:"^[ \\t]*export\\b"},{type:"literal",pattern:"\\b(?:true|false|null|yes|no)\\b"},{type:"number",pattern:"(?<=[=:\\s])\\d+(?:\\.\\d+)?(?=\\s|$)"}]}function sd(t){switch(t){case"js":return ju();case"python":return qu();case"html":return Xu();case"css":return Ku();case"php":return Ju();case"ruby":return Vu();case"shell":return Zu();case"bat":return ed();case"ps1":return td();case"sql":return nd();case"lua":return rd();case"graphql":return id();case"yaml":return od();case"ini":return ad();case"clike":return Yu();default:return[]}}function cd(t,e){if(!e||!e.length)return[{type:"plain",text:t}];let n;try{n=new RegExp(e.map(o=>`(${o.pattern})`).join("|"),"gm")}catch{return[{type:"plain",text:t}]}let r=[],i=0;for(;i<t.length;){n.lastIndex=i;let o=n.exec(t);if(!o)break;o.index>i&&r.push({type:"plain",text:t.slice(i,o.index)});let a=1;for(;a<o.length&&o[a]===void 0;)a+=1;let s=e[a-1]||{type:"plain"};r.push({type:s.type,text:o[0]}),i=o.index+o[0].length,o[0].length===0&&(n.lastIndex+=1)}return i<t.length&&r.push({type:"plain",text:t.slice(i)}),r}function ld(t){let e=[[]];for(let n of t){let r=n.text.split(`
`);for(let i=0;i<r.length;i+=1)i>0&&e.push([]),r[i]&&e[e.length-1].push({type:n.type,text:r[i]})}return e}function fd(t){return t.split(`
`).map(e=>{let n="plain";return/^(?:diff |index |--- |\+\+\+ )/.test(e)?n="meta":/^@@/.test(e)?n="keyword":e.startsWith("+")?n="added":e.startsWith("-")?n="removed":e.startsWith("!")&&(n="literal"),e?[{type:n,text:e}]:[]})}async function pd(t){try{if(navigator.clipboard&&typeof navigator.clipboard.writeText=="function")return await navigator.clipboard.writeText(t),!0}catch{}try{let e=document.createElement("textarea");e.value=t,e.setAttribute("readonly",""),e.style.cssText="position:fixed;left:-9999px;top:0;opacity:0;",document.body.appendChild(e),e.select();let n=typeof document.execCommand=="function"&&document.execCommand("copy");return e.remove(),!!n}catch{return!1}}async function rs({bytes:t,format:e,container:n}){let r=String(e?.ext||"").toLowerCase(),[i,o]=Lu[r]||[r.toUpperCase()||"代码","clike"],a=at(t).replace(/\r\n?/g,`
`),s=a,c=!1;s.length>ts&&(s=s.slice(0,ts),c=!0);let l=s.split(`
`);l.length>ns&&(l=l.slice(0,ns),s=l.join(`
`),c=!0);let f=x("div",{class:"ap-viewer ap-code-viewer"});if(!a.trim())return f.appendChild(x("div",{class:"ap-empty",style:{margin:"auto"}},x("div",{class:"ap-empty-title"},"文件内容为空"),x("div",null,"当前源码文件中没有可显示的文本内容。"))),n.appendChild(f),{destroy(){}};c&&f.appendChild(x("div",{class:"ap-viewer-notice"},`源码内容较长，仅预览前 ${Ee(s.length)} 个字符 / ${Ee(l.length)} 行，完整内容请下载查看。`));let u=l.length,p=x("span",{class:"ap-code-lang"},x("span",{class:"ap-code-lang-dot","aria-hidden":"true"}),i),h=x("span",{class:"ap-code-stats"},`${Ee(u)} 行 · ${$e(t.length)}`),m=x("button",{type:"button",class:"ap-code-tool","aria-pressed":"false",title:"切换自动换行",onclick:()=>{S=!S,f.classList.toggle("ap-code-wrap",S),m.setAttribute("aria-pressed",S?"true":"false")}});m.append(Z("wrap",14),x("span",null,"自动换行"));let d=x("span",null,"复制代码"),A=null,y=x("button",{type:"button",class:"ap-code-tool",title:"复制全部代码到剪贴板",onclick:async()=>{let v=await pd(a);P||(Fe(y),y.append(Z(v?"check":"alert",14),x("span",null,v?"已复制":"复制失败")),y.classList.toggle("is-ok",v),A&&clearTimeout(A),A=setTimeout(()=>{A=null,!P&&(Fe(y),y.append(Z("copy",14),d),y.classList.remove("is-ok"))},1800))}});y.append(Z("copy",14),d);let C=x("div",{class:"ap-toolbar ap-code-toolbar"},x("div",{class:"ap-tb-group"},p,h),x("div",{class:"ap-tb-group ap-code-actions"},m,y));f.appendChild(C);let w;o==="diff"?w=fd(s):s.length>_u?w=s.split(`
`).map(v=>v?[{type:"plain",text:v}]:[]):w=ld(cd(s,sd(o)));let k=x("div",{class:"ap-code-lines",role:"presentation"}),F=document.createDocumentFragment();for(let v=0;v<w.length;v+=1){let D=w[v],T=x("div",{class:"ap-code-line"}),R=x("span",{class:"ap-code-no","aria-hidden":"true"},String(v+1)),b=x("span",{class:"ap-code-text"});if(!D.length)b.appendChild(document.createTextNode(" "));else for(let E of D)E.type==="plain"?b.appendChild(document.createTextNode(E.text)):b.appendChild(x("span",{class:`ap-tok ap-tok-${E.type}`},E.text));T.append(R,b),F.appendChild(T)}k.appendChild(F);let I=x("div",{class:"ap-code-scroll",tabindex:"0","aria-label":`${i} 源码`},k);f.appendChild(I),n.appendChild(f);let S=!1,P=!1;return{destroy(){P=!0,A&&clearTimeout(A)}}}var is={0:"位图",1:"灰度",2:"索引色",3:"RGB",4:"CMYK",7:"多通道",8:"双色调",9:"Lab"};function ud(t,e){let n=t.getUint32(e,!1),r=t.getUint32(e+4,!1);if(n>2097151)throw new Error("PSD 长度字段异常，文件可能已损坏。");return n*4294967296+r}function Ve(t,e,n,r="PSD 文件结构不完整，文件可能已损坏。"){if(e<0||n<0||e+n>t.byteLength)throw new Error(r)}function dd(t,e,n,r,i,o){let a=e,s=0;for(;a<n&&s<r;){let c=t.getInt8(a);if(a+=1,c>=0){let l=Math.min(c+1,n-a,r-s);for(let f=0;f<l;f+=1)i[o+s+f]=t.getUint8(a+f);s+=l,a+=c+1}else if(c!==-128){let l=Math.min(1-c,r-s);if(a>=n)throw new Error("PSD RLE 图像数据不完整，文件可能已损坏。");let f=t.getUint8(a);a+=1;for(let u=0;u<l;u+=1)i[o+s+u]=f;s+=l}}}function os(t){if(!t||t.length<26)throw new Error("PSD 文件内容不完整，文件可能已损坏。");let e=new DataView(t.buffer,t.byteOffset,t.byteLength);if(String.fromCharCode(t[0],t[1],t[2],t[3])!=="8BPS")throw new Error("不是有效的 Photoshop PSD / PSB 文件。");let r=e.getUint16(4,!1);if(r!==1&&r!==2)throw new Error(`不支持的 PSD 版本（${r}）。`);let i=e.getUint16(12,!1),o=e.getUint32(14,!1),a=e.getUint32(18,!1),s=e.getUint16(22,!1),c=e.getUint16(24,!1);if(!a||!o)throw new Error("PSD 画布尺寸为 0，无法预览。");if(a*o>36e6)throw new Error(`PSD 画布尺寸过大（${a} × ${o}），已跳过在线预览，请下载后使用 Photoshop 打开。`);if(s!==8)throw new Error(`该 PSD 为 ${s} 位深度，当前仅支持 8 位深度预览，请下载后使用 Photoshop 打开。`);let l=c===3?3:c===4?4:c===1||c===2?1:0;if(!l)throw new Error(`暂不支持 ${is[c]||`模式 ${c}`} PSD 的在线预览，请下载后查看。`);if(i<l)throw new Error("PSD 通道数量不足以还原图像，文件可能已损坏。");let f=26;Ve(e,f,4);let u=e.getUint32(f,!1);f+=4,Ve(e,f,u);let p=c===2?t.subarray(f,f+Math.min(u,768)):null;f+=u,Ve(e,f,4);let h=e.getUint32(f,!1);if(f+=4,Ve(e,f,h),f+=h,r===2){Ve(e,f,8);let I=ud(e,f);f+=8,Ve(e,f,I),f+=I}else{Ve(e,f,4);let I=e.getUint32(f,!1);f+=4,Ve(e,f,I),f+=I}Ve(e,f,2);let m=e.getUint16(f,!1);if(f+=2,m!==0&&m!==1)throw new Error("该 PSD 使用了 ZIP 压缩的图像数据，当前暂不支持在线解码，请下载后使用 Photoshop 打开。");let d=i===l+1?l:-1,A=[];for(let I=0;I<l;I+=1)A.push(I);d>=0&&A.push(d);let y=a*o,C=new Map;for(let I of A)C.set(I,new Uint8Array(y));if(m===0){let I=y;Ve(e,f,I*i,"PSD 未压缩图像数据不完整，文件可能已损坏。");for(let S of A){let P=f+S*I;C.get(S).set(t.subarray(P,P+I))}}else{let I=r===2?4:2,S=i*o*I;Ve(e,f,S,"PSD RLE 行长度表不完整，文件可能已损坏。");let P=f,v=f+S;for(let D=0;D<i;D+=1){let T=C.get(D)||null;for(let R=0;R<o;R+=1){let b=P+(D*o+R)*I,E=I===2?e.getUint16(b,!1):e.getUint32(b,!1);Ve(e,v,E,"PSD RLE 图像数据不完整，文件可能已损坏。"),T&&E>0&&dd(e,v,v+E,a,T,R*a),v+=E}}}let w=I=>C.get(I)||new Uint8Array(y),k=new Uint8ClampedArray(y*4),F=d>=0?w(d):null;if(c===3){let[I,S,P]=[w(0),w(1),w(2)];for(let v=0;v<y;v+=1){let D=v*4;k[D]=I[v],k[D+1]=S[v],k[D+2]=P[v],k[D+3]=F?F[v]:255}}else if(c===1){let I=w(0);for(let S=0;S<y;S+=1){let P=S*4,v=I[S];k[P]=v,k[P+1]=v,k[P+2]=v,k[P+3]=F?F[S]:255}}else if(c===4){let[I,S,P,v]=[w(0),w(1),w(2),w(3)];for(let D=0;D<y;D+=1){let T=D*4,R=255-v[D];k[T]=Math.round((255-I[D])*R/255),k[T+1]=Math.round((255-S[D])*R/255),k[T+2]=Math.round((255-P[D])*R/255),k[T+3]=F?F[D]:255}}else{if(!p||p.length<3)throw new Error("索引色 PSD 缺少调色板，无法预览。");let I=w(0),S=Math.floor(p.length/3);for(let P=0;P<y;P+=1){let v=P*4,D=Math.min(I[P],S-1);k[v]=p[D*3]||0,k[v+1]=p[D*3+1]||0,k[v+2]=p[D*3+2]||0,k[v+3]=F?F[P]:255}}return{width:a,height:o,channels:i,depth:s,colorMode:c,modeName:is[c]||String(c),version:r,hasAlpha:d>=0,rgba:k}}async function as({bytes:t,container:e,fileName:n}){let r=os(t),i=x("div",{class:"ap-viewer ap-psd-viewer"});i.appendChild(x("div",{class:"ap-viewer-notice"},`已读取 ${r.width} × ${r.height} 像素的 ${r.modeName} 合并预览图（${r.version===2?"PSB":"PSD"} · 8 位${r.hasAlpha?" · 含透明通道":""}）。图层、文字与智能对象不会展开，编辑请下载后使用 Photoshop / WPS 打开。`));let o=x("div",{class:"ap-image-scroll ap-psd-scroll"}),a=x("canvas",{class:"ap-image ap-psd-canvas","aria-label":n||"Photoshop 文档预览"});a.width=r.width,a.height=r.height;let s=a.getContext("2d");if(!s)throw new Error("无法创建画布来显示 PSD 图像，请下载后查看。");return s.putImageData(new ImageData(r.rgba,r.width,r.height),0,0),o.appendChild(a),i.appendChild(o),e.appendChild(i),{destroy(){a.width=0,a.height=0}}}function hd(t){let e=Math.min(t.length-5,1048576);for(let n=0;n<=e;n+=1)if(t[n]===37&&t[n+1]===80&&t[n+2]===68&&t[n+3]===70&&t[n+4]===45)return n;return-1}async function ss(t){let{bytes:e,container:n}=t,r=hd(e);if(r<0){let c="";try{c=new TextDecoder("latin1").decode(e.subarray(0,Math.min(e.length,4096)))}catch{c=""}throw/^\s*%!PS-Adobe|^\s*%!PS/i.test(c)||/Adobe Illustrator/i.test(c)?new Error("该 AI 文件是旧版 EPS / PostScript 格式，不包含 PDF 兼容内容，暂无法在线渲染。请下载后使用 Illustrator 打开，或在 Illustrator 中勾选「创建 PDF 兼容文件」后重新另存。"):new Error("无法识别该 AI 文件内容，文件可能已损坏或不是有效的 Illustrator 文件。")}let i=r===0?e:e.subarray(r),o=x("div",{class:"ap-ai-pdf-mount"}),a=await $n({...t,bytes:i,container:o}),s=x("div",{class:"ap-viewer ap-ai-viewer"},x("div",{class:"ap-viewer-notice"},"已读取 Illustrator 文件的 PDF 兼容内容进行预览；画板外的编辑数据、图层与特殊字体不会显示，继续编辑请下载后使用 Illustrator 打开。"));for(let c of Array.from(o.childNodes))s.appendChild(c);return n.appendChild(s),a}var gd=3e4,md=5,xd={1:"#ff6b6b",2:"#facc15",3:"#4ade80",4:"#22d3ee",5:"#60a5fa",6:"#e879f9",7:"#e5edf8",8:"#94a3b8",9:"#cbd5e1"},sr="#dbeafe";function ps(t){return String(t??"").replace(/%%d/gi,"°").replace(/%%p/gi,"±").replace(/%%c/gi,"Ø").replace(/%%%/g,"%").replace(/%%[uo]/gi,"")}function Ad(t){return ps(String(t??"").replace(/\\P/g,`
`).replace(/\\~ /g," ").replace(/\\~(?=[^;]|$)/g," ").replace(/\\[ACFHQTWf][^;]*;/g,"").replace(/\\S([^;]*);/g,"$1").replace(/\\[{}]/g,"").replace(/[{}]/g,""))}function bd(t){let e=t.replace(/\r\n?/g,`
`).split(`
`),n=[];for(let r=0;r+1<e.length;r+=2){let i=parseInt(String(e[r]).trim(),10);Number.isFinite(i)&&n.push({code:i,value:String(e[r+1]??"").trim()})}return n}function cr(t,e,n=""){for(let r of t)if(r.code===e)return r.value;return n}function ce(t,e,n=0){let r=cr(t,e,"");if(r==="")return n;let i=Number(r);return Number.isFinite(i)?i:n}function mi(t,e,n){let r=[],i=null;for(let o of t)o.code===e?(i={x:Number(o.value)||0,y:0},r.push(i)):o.code===n&&i&&(i.y=Number(o.value)||0,i=null);return r}function cs(t,e,n){let r=[],i=e;for(;i<t.length;){let o=t[i];if(o.code===0&&n.includes(o.value.toUpperCase()))return{records:r,next:i};if(o.code!==0){i+=1;continue}let a=o.value.toUpperCase();i+=1;let s=[];for(;i<t.length&&t[i].code!==0;)s.push(t[i]),i+=1;r.push({type:a,group:s})}return{records:r,next:i}}function yd(t){let e=new TextDecoder("latin1").decode(t.subarray(0,Math.min(t.length,64)));if(/^AutoCAD Binary DXF/i.test(e))throw new Error("该 DXF 为二进制 DXF 格式，暂不支持在线解析。请在 CAD 中另存为 ASCII DXF 后预览，或直接下载查看。");let n=at(t);if(!/SECTION/i.test(n))throw new Error("无法识别该 DXF 文件，文件可能已损坏或不是有效的 DXF 图纸。");let r=bd(n),i=[],o=new Map;for(let a=0;a<r.length;a+=1){if(!(r[a].code===0&&r[a].value.toUpperCase()==="SECTION"))continue;let s=String(r[a+1]?.value||"").toUpperCase(),c=a+2;if(s==="ENTITIES"){let l=cs(r,c,["ENDSEC","EOF"]);i.push(...l.records),a=l.next}else if(s==="BLOCKS"){let l=c;for(;l<r.length;){let f=r[l];if(f.code===0&&f.value.toUpperCase()==="ENDSEC")break;if(f.code===0&&f.value.toUpperCase()==="BLOCK"){l+=1;let u=[];for(;l<r.length&&r[l].code!==0;)u.push(r[l]),l+=1;let p=cr(u,2,""),h=ce(u,10,0),m=ce(u,20,0),d=cs(r,l,["ENDBLK","ENDSEC","EOF"]);if(p&&o.set(p,{baseX:h,baseY:m,records:d.records}),l=d.next,r[l]?.code===0&&r[l].value.toUpperCase()==="ENDBLK")for(l+=1;l<r.length&&r[l].code!==0;)l+=1}else l+=1}a=l}}return{entities:i,blocks:o}}function ls(){return{a:1,b:0,c:0,d:1,e:0,f:0}}function wd(t,e){return{a:t.a*e.a+t.c*e.b,b:t.b*e.a+t.d*e.b,c:t.a*e.c+t.c*e.d,d:t.b*e.c+t.d*e.d,e:t.a*e.e+t.c*e.f+t.e,f:t.b*e.e+t.d*e.f+t.f}}function us(t,e,n){return{x:t.a*e+t.c*n+t.e,y:t.b*e+t.d*n+t.f}}function ds(t,e){return e.map(n=>us(t,n.x,n.y))}function fs(t,e,n,r,i,o=7){if(!n||n<=0)return[];let a=r*Math.PI/180,s=i*Math.PI/180;s<=a&&(s+=Math.PI*2);let c=Math.min(s-a,Math.PI*2),l=Math.max(10,Math.min(96,Math.ceil(c*180/Math.PI/o))),f=[];for(let u=0;u<=l;u+=1){let p=a+c*u/l;f.push({x:t+Math.cos(p)*n,y:e+Math.sin(p)*n})}return f}function Cd(t,e,n){if(!t.length)return[];if(t.length<2||e<1||!n.length)return t;let r=Math.min(e,t.length-1),i=t.length-1;if(n.length<t.length+r+1)return t;let o=n[r],a=n[i+1];if(!(a>o))return t;let s=Math.max(32,t.length*12),c=[];for(let l=0;l<=s;l+=1){let f=Math.min(a,o+(a-o)*l/s),u=r;for(let h=r;h<=i;h+=1)if(f>=n[h]&&f<=n[h+1]){u=h;break}let p=[];for(let h=0;h<=r;h+=1)p.push(t[u-r+h]);for(let h=1;h<=r;h+=1)for(let m=r;m>=h;m-=1){let d=n[m+u-r],A=n[m+1+u-h],y=A===d?0:(f-d)/(A-d);p[m]={x:(1-y)*p[m-1].x+y*p[m].x,y:(1-y)*p[m-1].y+y*p[m].y}}c.push(p[r])}return c}function Ed(t,e){switch(t){case"LINE":{let n=ce(e,10,0),r=ce(e,20,0),i=ce(e,11,0),o=ce(e,21,0);return[{x:n,y:r},{x:i,y:o}]}case"LWPOLYLINE":{let n=mi(e,10,20);return(ce(e,70,0)&1)===1&&n.length>2&&n.push(n[0]),n}case"CIRCLE":{let n=ce(e,10,0),r=ce(e,20,0),i=ce(e,40,0);return fs(n,r,i,0,360,7.5)}case"ARC":{let n=ce(e,10,0),r=ce(e,20,0),i=ce(e,40,0);return fs(n,r,i,ce(e,50,0),ce(e,51,360),6)}case"ELLIPSE":{let n=ce(e,10,0),r=ce(e,20,0),i=ce(e,11,0),o=ce(e,21,0),a=ce(e,40,1)||1,s=ce(e,41,0),c=ce(e,42,Math.PI*2),l=Math.hypot(i,o),f=l*a,u=Math.atan2(o,i),p=Math.abs(c-s)<=1e-4?Math.PI*2:c>s?c-s:c-s+Math.PI*2,h=Math.max(24,Math.min(128,Math.ceil(p*180/Math.PI/6))),m=[];for(let d=0;d<=h;d+=1){let A=s+p*d/h,y=Math.cos(A)*l,C=Math.sin(A)*f;m.push({x:n+y*Math.cos(u)-C*Math.sin(u),y:r+y*Math.sin(u)+C*Math.cos(u)})}return m}case"SPLINE":{let n=mi(e,10,20),r=mi(e,11,21),i=ce(e,71,3),o=e.filter(a=>a.code===40).map(a=>Number(a.value)||0);return r.length>=2?r:n.length>=2?Cd(n,i,o):[]}case"POINT":{let n=ce(e,10,0),r=ce(e,20,0);return[{x:n,y:r}]}default:return[]}}function hs(t){let e=Math.abs(ce(t,62,0));return xd[e]||sr}function gs(t,e,n,r,i,o){if(i>md)return;let a=null;for(let s of t){if(r.length>=gd){o.truncated=!0;return}let{type:c,group:l}=s;if(c==="POLYLINE"){a={type:"POLYLINE",group:l,points:[],matrix:n,closed:(ce(l,70,0)&1)===1},r.push({kind:"pending-polyline",polyline:a});continue}if(c==="VERTEX"){a&&a.points.push({x:ce(l,10,0),y:ce(l,20,0)});continue}if(c==="SEQEND"){a=null;continue}if(c==="ATTRIB"||c==="ATTDEF")continue;if(c==="INSERT"){let m=cr(l,2,""),d=e.get(m);if(!d)continue;let A=ce(l,10,0),y=ce(l,20,0),C=ce(l,41,1)||1,w=ce(l,42,1)||1,k=ce(l,50,0)*Math.PI/180,F=Math.cos(k),I=Math.sin(k),S={a:C*F,b:C*I,c:-w*I,d:w*F,e:A-C*F*d.baseX- -w*I*d.baseY,f:y-C*I*d.baseX-w*F*d.baseY};gs(d.records,e,wd(n,S),r,i+1,o);continue}let f=c==="TEXT"||c==="MTEXT",u=hs(l);if(f){let m="";if(c==="TEXT")m=ps(cr(l,1,""));else{let I=l.filter(S=>S.code===3||S.code===1).map(S=>S.value);m=Ad(I.join(""))}if(!m)continue;let d=Math.max(.1,ce(l,40,2.5)),A=ce(l,50,0),y=c==="MTEXT"?A:A*Math.PI/180,C={x:ce(l,10,0),y:ce(l,20,0)},w=us(n,C.x,C.y),k=Math.sqrt(Math.abs(n.a*n.d-n.b*n.c))||1,F=Math.atan2(n.b,n.a);r.push({kind:"text",x:w.x,y:w.y,height:d*k,rotation:y+F,color:u,text:m});continue}let p=Ed(c,l);if(!p||!p.length)continue;let h=ds(n,p);h.length===1?r.push({kind:"polyline",points:[h[0],h[0]],color:u,point:!0}):r.push({kind:"polyline",points:h,color:u})}}async function ms({bytes:t,container:e,fileName:n}){let r=yd(t),i=[],o={truncated:!1};gs(r.entities,r.blocks,ls(),i,0,o);let a=[];for(let X of i)if(X.kind==="pending-polyline"){let W=X.polyline;if(W.points.length){let ne=ds(W.matrix||ls(),W.points),pe=W.closed&&ne.length>2?[...ne,ne[0]]:ne;a.push({kind:"polyline",points:pe,color:hs(W.group)})}}else(X.kind==="polyline"||X.kind==="text")&&a.push(X);if(!a.length)throw new Error("该 DXF 文件中未找到可显示的二维图元（支持 LINE / LWPOLYLINE / POLYLINE / CIRCLE / ARC / ELLIPSE / SPLINE / TEXT / MTEXT / INSERT）。");let s=1/0,c=-1/0,l=1/0,f=-1/0,u=(X,W)=>{!Number.isFinite(X)||!Number.isFinite(W)||(X<s&&(s=X),X>c&&(c=X),W<l&&(l=W),W>f&&(f=W))};for(let X of a)if(X.kind==="polyline")for(let W of X.points)u(W.x,W.y);else if(X.kind==="text"){u(X.x,X.y);let W=X.text.split(`
`),ne=Math.max(...W.map(pe=>pe.length))*X.height*.62;u(X.x+ne,X.y+X.height*Math.max(1,W.length))}if(!Number.isFinite(s)||!Number.isFinite(l))throw new Error("该 DXF 图纸没有有效的坐标范围，无法生成预览。");let p=c-s,h=f-l;p<=0&&(p=Math.max(1,h*.01)),h<=0&&(h=Math.max(1,p*.01));let m=p*.06,d=h*.06;s-=m,c+=m,l-=d,f+=d;let A=x("span",{class:"ap-zoom-label ap-dxf-zoom"},"100%"),y=x("span",{class:"ap-dxf-info","data-dxf-info":""},`${Ee(r.entities.length)} 个图元 · ${Math.round(c-s)} × ${Math.round(f-l)}`),C=x("button",{type:"button",class:"ap-icon-btn",title:"缩小 (-)","aria-label":"缩小图纸",onclick:()=>oe(.8)},Z("zoom-out",17)),w=x("button",{type:"button",class:"ap-icon-btn",title:"放大 (+)","aria-label":"放大图纸",onclick:()=>oe(1.25)},Z("zoom-in",17)),k=x("button",{type:"button",class:"ap-icon-btn",title:"适应窗口 (0)","aria-label":"适应窗口",onclick:()=>{L(),q()}},Z("fit",17)),F=x("div",{class:"ap-toolbar ap-dxf-toolbar"},x("div",{class:"ap-tb-group"},y,o.truncated?x("span",{class:"ap-dxf-warn"},"图元过多，已截断显示"):null),x("div",{class:"ap-tb-group ap-dxf-actions"},x("span",{class:"ap-tb-hint"},"滚轮缩放 · 拖拽平移"),C,A,w,k)),I=x("div",{class:"ap-dxf-stage"}),S=x("canvas",{class:"ap-dxf-canvas",tabindex:"0","aria-label":n?`${n} 图纸预览`:"DXF 图纸预览"});I.appendChild(S);let P=x("div",{class:"ap-viewer ap-dxf-viewer"},F,I);e.appendChild(P);let v=!1,D=!1,T=null,R=1,b=1,E=1,B=1,Q={scale:1,tx:0,ty:0},G=0;function L(){let W=Math.max(80,R),ne=Math.max(80,b),pe=c-s,me=f-l,De=Math.min((W-76)/pe,(ne-76)/me);B=Number.isFinite(De)&&De>0?De:1,Q.scale=B,Q.tx=W/2-(s+c)/2*Q.scale,Q.ty=ne/2+(l+f)/2*Q.scale,z()}function z(){let X=B>0?Q.scale/B:1;A.textContent=`${Math.round(X*100)}%`}function H(){let X=I.getBoundingClientRect(),W=Math.max(1,Math.round(X.width)),ne=Math.max(1,Math.round(X.height)),pe=Math.min(Math.max(window.devicePixelRatio||1,1),2);return W===R&&ne===b&&pe===E&&S.width===Math.round(W*pe)?!1:(R=W,b=ne,E=pe,S.width=Math.max(1,Math.round(W*E)),S.height=Math.max(1,Math.round(ne*E)),S.style.width=`${W}px`,S.style.height=`${ne}px`,T=S.getContext("2d"),!0)}function J(X,W){return{x:X*Q.scale+Q.tx,y:-W*Q.scale+Q.ty}}function q(){if(v||!T)return;T.setTransform(E,0,0,E,0,0),T.fillStyle="#0b1220",T.fillRect(0,0,R,b),T.fillStyle="rgba(148, 163, 184, 0.16)";let X=28;for(let W=X/2;W<b;W+=X)for(let ne=X/2;ne<R;ne+=X)T.fillRect(ne,W,1,1);T.lineCap="round",T.lineJoin="round";for(let W of a)if(W.kind==="polyline"){if(T.strokeStyle=W.color||sr,T.fillStyle=W.color||sr,T.lineWidth=1.25,W.points.length===2&&W.points[0].x===W.points[1].x&&W.points[0].y===W.points[1].y){let ne=J(W.points[0].x,W.points[0].y);T.beginPath(),T.arc(ne.x,ne.y,2,0,Math.PI*2),T.fill();continue}T.beginPath();for(let ne=0;ne<W.points.length;ne+=1){let pe=J(W.points[ne].x,W.points[ne].y);ne===0?T.moveTo(pe.x,pe.y):T.lineTo(pe.x,pe.y)}T.stroke()}else if(W.kind==="text"){let ne=J(W.x,W.y),pe=W.height*Q.scale;if(pe<2.2)continue;T.save(),T.translate(ne.x,ne.y),T.rotate(-W.rotation),T.fillStyle=W.color||sr,T.font=`${Math.min(260,pe)}px "Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif`,T.textBaseline="alphabetic";let me=W.text.split(`
`),De=pe*1.35;for(let _e=0;_e<me.length;_e+=1)T.fillText(me[_e],0,_e*De);T.restore()}}function te(){G||(G=requestAnimationFrame(()=>{G=0,q()}))}function oe(X){let W=R/2,ne=b/2,pe=(W-Q.tx)/Q.scale,me=(Q.ty-ne)/Q.scale,De=B*.05,_e=B*200,We=Math.max(De,Math.min(_e,Q.scale*X));Q.scale=We,Q.tx=W-pe*We,Q.ty=ne+me*We,z(),te()}function K(X){X.preventDefault();let W=S.getBoundingClientRect(),ne=X.clientX-W.left,pe=X.clientY-W.top,me=(ne-Q.tx)/Q.scale,De=(Q.ty-pe)/Q.scale,_e=Math.exp(-X.deltaY*.0012),We=B*.05,Le=B*200,pt=Math.max(We,Math.min(Le,Q.scale*_e));Q.scale=pt,Q.tx=ne-me*pt,Q.ty=pe+De*pt,z(),te()}let re=!1,he=0,ae=0;function xe(X){if(X.button===0){re=!0,he=X.clientX,ae=X.clientY,S.classList.add("is-dragging");try{S.setPointerCapture(X.pointerId)}catch{}}}function ke(X){if(!re)return;let W=X.clientX-he,ne=X.clientY-ae;he=X.clientX,ae=X.clientY,Q.tx+=W,Q.ty+=ne,te()}function ve(X){if(re){re=!1,S.classList.remove("is-dragging");try{S.releasePointerCapture(X.pointerId)}catch{}}}S.addEventListener("wheel",K,{passive:!1}),S.addEventListener("pointerdown",xe),S.addEventListener("pointermove",ke),S.addEventListener("pointerup",ve),S.addEventListener("pointercancel",ve),S.addEventListener("dblclick",()=>{L(),q()});let se=null;typeof ResizeObserver=="function"&&(se=new ResizeObserver(()=>{v||!D||(H(),q())}),se.observe(I));function le(){if(v)return;D=!0,(H()||!B)&&L(),q()}return{onShow:le,destroy(){v||(v=!0,G&&cancelAnimationFrame(G),se?.disconnect(),S.removeEventListener("wheel",K),S.removeEventListener("pointerdown",xe),S.removeEventListener("pointermove",ke),S.removeEventListener("pointerup",ve),S.removeEventListener("pointercancel",ve))}}}var yn=Ir(Ms(),1),Di=Ir(Rs(),1),_i=Ir(ec(),1);function Bi(t,e){return t.getUint16(e,!0)}function mt(t,e){return t.getUint32(e,!0)}function xt(t){return String(t).padStart(2,"0")}function tc(t,e){if(!e){try{return new TextDecoder("utf-8",{fatal:!0}).decode(t)}catch{}try{return new TextDecoder("gb18030").decode(t)}catch{return new TextDecoder("latin1").decode(t)}}try{return new TextDecoder("utf-8",{fatal:!0}).decode(t)}catch{try{return new TextDecoder("gb18030").decode(t)}catch{return new TextDecoder("latin1").decode(t)}}}function nc(t){return String(t||"").replace(/\\/g,"/").replace(/^\.\//,"").replace(/^\/+/,"").replace(/[\u0000-\u001f]/g,"").replace(/\/+$/,"")}function fh(t,e){let n=1980+(t>>9&127),r=t>>5&15||1,i=t&31||1,o=e>>11&31,a=e>>5&63,s=(e&31)*2;return`${n}-${xt(r)}-${xt(i)} ${xt(o)}:${xt(a)}${s?`:${xt(s)}`:""}`}function ph(t){return!(t instanceof Date)||Number.isNaN(t.getTime())?"":`${t.getFullYear()}-${xt(t.getMonth()+1)}-${xt(t.getDate())} ${xt(t.getHours())}:${xt(t.getMinutes())}`}function uh(t,e){let n=[],r=7,i=!1;for(;r+7<=t.length;){let o=t[r+2],a=Bi(e,r+3),s=Bi(e,r+5);if(s<7||r+s>t.length){n.length&&(i=!0);break}if(o===123)break;if(o===116){if(r+32>t.length){i=!0;break}let l=r+7,f=mt(e,l),u=mt(e,l+4),p=t[l+8],h=mt(e,l+9),m=mt(e,l+13),d=t[l+17],A=t[l+18],y=Bi(e,l+19),C=mt(e,l+21);l+=25;let w=f,k=u;if(a&256){if(l+8>r+s){i=!0;break}let b=mt(e,l),E=mt(e,l+4);w+=b*4294967296,k+=E*4294967296,l+=8}if(l+y>r+s){i=!0;break}let F=tc(t.subarray(l,l+y),(a&512)!==0),I=nc(F),P=(p===3?(C&61440)===16384:(C&16)!==0)||/[\\/]$/.test(F),v=m>>>16&65535,D=m&65535;I&&n.push({name:I,size:P?0:k,compressedSize:P?0:w,method:A===48?"store":"rar",encrypted:(a&4)!==0,isDir:P,date:fh(v,D)});let R=r+s+w;if(R>t.length){i=!0;break}r=R;continue}if(o===115){r+=s;continue}let c=0;if((a&32768)!==0&&r+11<=t.length&&(c=mt(e,r+7)),r+=s+c,r<=0)break}return{entries:n,truncated:i,hostOs:null,methodInfo:{unpVer:0,fileCrc:0}}}function qe(t,e){let n=0,r=0;for(let i=0;i<10;i+=1){let o=t[e.pos++];if(o===void 0)throw new Error("RAR5 文件头不完整，文件可能已损坏。");if(n+=(o&127)*2**r,(o&128)===0)return n;r+=7}throw new Error("RAR5 可变长整数异常，文件可能已损坏。")}function dh(t,e){let n=[],r=8,i=!1;for(;r+5<=t.length;){let o={pos:r+4},a=qe(t,o),s=o.pos,c=s+a;if(a<3||c>t.length){n.length&&(i=!0);break}let l={pos:s},f=qe(t,l),u=qe(t,l),p=(u&1)!==0?qe(t,l):0,h=(u&2)!==0?qe(t,l):0,m=c+h;if(f===4)throw new Error("该 RAR 压缩包已启用加密，无法读取文件列表，请下载后使用解压软件打开。");if(f===2){let d=qe(t,l),A=qe(t,l);qe(t,l);let y="";if((d&2)!==0){if(l.pos+4>c)throw new Error("RAR5 文件时间字段不完整。");let T=mt(e,l.pos);l.pos+=4,y=ph(new Date(T*1e3))}if((d&4)!==0){if(l.pos+4>c)throw new Error("RAR5 文件校验字段不完整。");l.pos+=4}let C=qe(t,l);qe(t,l);let w=qe(t,l);if(l.pos+w>c)throw new Error("RAR5 文件名长度异常，文件可能已损坏。");let k=tc(t.subarray(l.pos,l.pos+w),!1),F=nc(k),I=(d&1)!==0||/[\\/]$/.test(k),S=!1,P=l.pos+w,v=Math.min(c,P+p),D=0;for(;P<v&&D<64;){D+=1;let T={pos:P},R,b;try{if(R=qe(t,T),R<=0)break;let E=T.pos+R;if(E>v)break;b=qe(t,T),b===1&&(S=!0),P=E}catch{break}}if(F&&n.push({name:F,size:I?0:A,compressedSize:I?0:h,method:C===0?"store":"rar5",encrypted:S,isDir:I,date:y}),m>t.length){i=!0;break}r=m;continue}if(f===5)break;if(m>t.length){i=!0;break}if(m<=r)break;r=m}return{entries:n,truncated:i,hostOs:null,methodInfo:{}}}function rc(t){if(!t||t.length<8)throw new Error("RAR 文件内容不完整，文件可能已损坏。");let e=new DataView(t.buffer,t.byteOffset,t.byteLength);if(!(t[0]===82&&t[1]===97&&t[2]===114&&t[3]===33&&t[4]===26&&t[5]===7))throw new Error("不是有效的 RAR 压缩包，或文件已损坏。");let r=t[6],i,o;if(r===0)i=uh(t,e),o="RAR4";else if(r===1&&t[7]===0)i=dh(t,e),o="RAR5";else throw new Error(`暂不支持该 RAR 版本（签名版本 ${r}）。`);return{kind:"rar",kindLabel:"RAR",versionLabel:o,entries:i.entries,compressedSize:t.length,hasCompressedSizes:!0,truncated:i.truncated,notes:i.truncated?["RAR 文件头存在截断或不完整数据，目录可能不完整。"]:[]}}var ic=(function(){"use strict";function t(g,_){postMessage({action:_e,cbn:_,result:g})}function e(g){var _=[];return _[g-1]=void 0,_}function n(g,_){return i(g[0]+_[0],g[1]+_[1])}function r(g,_){var j,Y;return g[0]==_[0]&&g[1]==_[1]?0:(j=0>g[1],Y=0>_[1],j&&!Y?-1:!j&&Y?1:s(g,_)[1]<0?-1:1)}function i(g,_){var j,Y;for(_%=18446744073709552e3,g%=18446744073709552e3,j=_%Le,Y=Math.floor(g/Le)*Le,_=_-j+Y,g=g-Y+j;0>g;)g+=Le,_-=Le;for(;g>4294967295;)g-=Le,_+=Le;for(_%=18446744073709552e3;_>9223372032559809e3;)_-=18446744073709552e3;for(;-9223372036854776e3>_;)_+=18446744073709552e3;return[g,_]}function o(g){return g>=0?[g,0]:[g+Le,-Le]}function a(g){return g[0]>=2147483648?~~Math.max(Math.min(g[0]-Le,2147483647),-2147483648):~~Math.max(Math.min(g[0],2147483647),-2147483648)}function s(g,_){return i(g[0]-_[0],g[1]-_[1])}function c(g,_){return g.ab=_,g.cb=0,g.O=_.length,g}function l(g){return g.cb>=g.O?-1:255&g.ab[g.cb++]}function f(g){return g.ab=e(32),g.O=0,g}function u(g){var _=g.ab;return _.length=g.O,_}function p(g,_,j,Y){h(_,j,g.ab,g.O,Y),g.O+=Y}function h(g,_,j,Y,ee){for(var V=0;ee>V;++V)j[Y+V]=g[_+V]}function m(g,_,j){var Y,ee,V,ge,Se="",ye=[];for(ee=0;5>ee;++ee){if(V=l(_),V==-1)throw Error("truncated input");ye[ee]=V<<24>>24}if(Y=b({}),!B(Y,ye))throw Error("corrupted input");for(ee=0;64>ee;ee+=8){if(V=l(_),V==-1)throw Error("truncated input");V=V.toString(16),V.length==1&&(V="0"+V),Se=V+""+Se}/^0+$|^f+$/i.test(Se)?g.N=pt:(ge=parseInt(Se,16),g.N=ge>4294967295?pt:o(ge)),g.Q=T(Y,_,j,g.N)}function d(g,_){return g.S=f({}),m(g,c({},_),g.S),g}function A(g,_,j){var Y=g.D-_-1;for(0>Y&&(Y+=g.c);j!=0;--j)Y>=g.c&&(Y=0),g.x[g.D++]=g.x[Y++],g.D>=g.c&&C(g)}function y(g,_){(g.x==null||g.c!=_)&&(g.x=e(_)),g.c=_,g.D=0,g.w=0}function C(g){var _=g.D-g.w;_&&(p(g.V,g.x,g.w,_),g.D>=g.c&&(g.D=0),g.w=g.D)}function w(g,_){var j=g.D-_-1;return 0>j&&(j+=g.c),g.x[j]}function k(g,_){g.x[g.D++]=_,g.D>=g.c&&C(g)}function F(g){C(g),g.V=null}function I(g){return g-=2,4>g?g:3}function S(g){return 4>g?0:10>g?g-3:g-6}function P(g,_){return g.h=_,g.bb=null,g.X=1,g}function v(g){if(!g.X)throw Error("bad state");if(g.bb)throw Error("No encoding");return D(g),g.X}function D(g){var _=R(g.h);if(_==-1)throw Error("corrupted input");g.$=pt,g.Z=g.h.d,(_||r(g.h.U,Ot)>=0&&r(g.h.d,g.h.U)>=0)&&(C(g.h.b),F(g.h.b),g.h.a.K=null,g.X=0)}function T(g,_,j,Y){return g.a.K=_,F(g.b),g.b.V=j,E(g),g.f=0,g.l=0,g.T=0,g.R=0,g._=0,g.U=Y,g.d=Ot,g.I=0,P({},g)}function R(g){var _,j,Y,ee,V,ge;if(ge=a(g.d)&g.P,se(g.a,g.q,(g.f<<4)+ge)){if(se(g.a,g.E,g.f))Y=0,se(g.a,g.s,g.f)?(se(g.a,g.u,g.f)?(se(g.a,g.r,g.f)?(j=g._,g._=g.R):j=g.R,g.R=g.T):j=g.T,g.T=g.l,g.l=j):se(g.a,g.n,(g.f<<4)+ge)||(g.f=7>g.f?9:11,Y=1),Y||(Y=z(g.o,g.a,ge)+2,g.f=7>g.f?8:11);else if(g._=g.R,g.R=g.T,g.T=g.l,Y=2+z(g.C,g.a,ge),g.f=7>g.f?7:10,V=xe(g.j[I(Y)],g.a),V>=4){if(ee=(V>>1)-1,g.l=(2|1&V)<<ee,14>V)g.l+=ve(g.J,g.l-V-1,g.a,ee);else if(g.l+=le(g.a,ee-4)<<4,g.l+=ke(g.t,g.a),0>g.l)return g.l==-1?1:-1}else g.l=V;if(r(o(g.l),g.d)>=0||g.l>=g.m)return-1;A(g.b,g.l,Y),g.d=n(g.d,o(Y)),g.I=w(g.b,0)}else _=te(g.k,a(g.d),g.I),g.I=7>g.f?K(_,g.a):re(_,g.a,w(g.b,g.l)),k(g.b,g.I),g.f=S(g.f),g.d=n(g.d,Cr);return 0}function b(g){g.b={},g.a={},g.q=e(192),g.E=e(12),g.s=e(12),g.u=e(12),g.r=e(12),g.n=e(192),g.j=e(4),g.J=e(114),g.t=ae({},4),g.C=H({}),g.o=H({}),g.k={};for(var _=0;4>_;++_)g.j[_]=ae({},6);return g}function E(g){g.b.w=0,g.b.D=0,W(g.q),W(g.n),W(g.E),W(g.s),W(g.u),W(g.r),W(g.J),oe(g.k);for(var _=0;4>_;++_)W(g.j[_].B);J(g.C),J(g.o),W(g.t.B),X(g.a)}function B(g,_){var j,Y,ee,V,ge,Se,ye;if(5>_.length)return 0;for(ye=255&_[0],ee=ye%9,Se=~~(ye/9),V=Se%5,ge=~~(Se/5),j=0,Y=0;4>Y;++Y)j+=(255&_[1+Y])<<8*Y;return j>99999999||!G(g,ee,V,ge)?0:Q(g,j)}function Q(g,_){return 0>_?0:(g.z!=_&&(g.z=_,g.m=Math.max(g.z,1),y(g.b,Math.max(g.m,4096))),1)}function G(g,_,j,Y){if(_>8||j>4||Y>4)return 0;q(g.k,j,_);var ee=1<<Y;return L(g.C,ee),L(g.o,ee),g.P=ee-1,1}function L(g,_){for(;_>g.e;++g.e)g.G[g.e]=ae({},3),g.H[g.e]=ae({},3)}function z(g,_,j){if(!se(_,g.M,0))return xe(g.G[j],_);var Y=8;return Y+=se(_,g.M,1)?8+xe(g.L,_):xe(g.H[j],_)}function H(g){return g.M=e(2),g.G=e(16),g.H=e(16),g.L=ae({},8),g.e=0,g}function J(g){W(g.M);for(var _=0;g.e>_;++_)W(g.G[_].B),W(g.H[_].B);W(g.L.B)}function q(g,_,j){var Y,ee;if(g.F==null||g.g!=j||g.y!=_)for(g.y=_,g.Y=(1<<_)-1,g.g=j,ee=1<<g.g+g.y,g.F=e(ee),Y=0;ee>Y;++Y)g.F[Y]=he({})}function te(g,_,j){return g.F[((_&g.Y)<<g.g)+((255&j)>>>8-g.g)]}function oe(g){var _,j;for(j=1<<g.g+g.y,_=0;j>_;++_)W(g.F[_].v)}function K(g,_){var j=1;do j=j<<1|se(_,g.v,j);while(256>j);return j<<24>>24}function re(g,_,j){var Y,ee,V=1;do if(ee=j>>7&1,j<<=1,Y=se(_,g.v,(1+ee<<8)+V),V=V<<1|Y,ee!=Y){for(;256>V;)V=V<<1|se(_,g.v,V);break}while(256>V);return V<<24>>24}function he(g){return g.v=e(768),g}function ae(g,_){return g.A=_,g.B=e(1<<_),g}function xe(g,_){var j,Y=1;for(j=g.A;j!=0;--j)Y=(Y<<1)+se(_,g.B,Y);return Y-(1<<g.A)}function ke(g,_){var j,Y,ee=1,V=0;for(Y=0;g.A>Y;++Y)j=se(_,g.B,ee),ee<<=1,ee+=j,V|=j<<Y;return V}function ve(g,_,j,Y){var ee,V,ge=1,Se=0;for(V=0;Y>V;++V)ee=se(j,g,_+ge),ge<<=1,ge+=ee,Se|=ee<<V;return Se}function se(g,_,j){var Y,ee=_[j];return Y=(g.i>>>11)*ee,(-2147483648^Y)>(-2147483648^g.p)?(g.i=Y,_[j]=ee+(2048-ee>>>5)<<16>>16,-16777216&g.i||(g.p=g.p<<8|l(g.K),g.i<<=8),0):(g.i-=Y,g.p-=Y,_[j]=ee-(ee>>>5)<<16>>16,-16777216&g.i||(g.p=g.p<<8|l(g.K),g.i<<=8),1)}function le(g,_){var j,Y,ee=0;for(j=_;j!=0;--j)g.i>>>=1,Y=g.p-g.i>>>31,g.p-=g.i&Y-1,ee=ee<<1|1-Y,-16777216&g.i||(g.p=g.p<<8|l(g.K),g.i<<=8);return ee}function X(g){g.p=0,g.i=-1;for(var _=0;5>_;++_)g.p=g.p<<8|l(g.K)}function W(g){for(var _=g.length-1;_>=0;--_)g[_]=1024}function ne(g){for(var _,j,Y,ee=0,V=0,ge=g.length,Se=[],ye=[];ge>ee;++ee,++V){if(_=255&g[ee],128&_)if((224&_)==192){if(ee+1>=ge||(j=255&g[++ee],(192&j)!=128))return g;ye[V]=(31&_)<<6|63&j}else{if((240&_)!=224||ee+2>=ge||(j=255&g[++ee],(192&j)!=128)||(Y=255&g[++ee],(192&Y)!=128))return g;ye[V]=(15&_)<<12|(63&j)<<6|63&Y}else{if(!_)return g;ye[V]=_}V==16383&&(Se.push(String.fromCharCode.apply(String,ye)),V=-1)}return V>0&&(ye.length=V,Se.push(String.fromCharCode.apply(String,ye))),Se.join("")}function pe(g){return g[1]+g[0]}function me(g,_,j){function Y(){try{for(var O,U=0,ue=new Date().getTime();v(ye.d.Q);)if(++U%1e3==0&&new Date().getTime()-ue>200)return ge&&(ee=pe(ye.d.Q.h.d)/Se,j(ee)),We(Y,0),0;j(1),O=ne(u(ye.d.S)),We(_.bind(null,O),0)}catch(de){_(null,de)}}var ee,V,ge,Se,ye={},Er=_===void 0&&j===void 0;if(typeof _!="function"&&(V=_,_=j=0),j=j||function(O){return V!==void 0?t(ge?O:-1,V):void 0},_=_||function(O,U){return V!==void 0?postMessage({action:De,cbn:V,result:O,error:U}):void 0},Er){for(ye.d=d({},g);v(ye.d.Q););return ne(u(ye.d.S))}try{ye.d=d({},g),Se=pe(ye.d.N),ge=Se>-1,j(0)}catch(O){return _(null,O)}We(Y,0)}var De=2,_e=3,We=typeof setImmediate=="function"?setImmediate:setTimeout,Le=4294967296,pt=[4294967295,-Le],Ot=[0,0],Cr=[1,0];return typeof onmessage>"u"||typeof window<"u"&&window.document!==void 0||(function(){onmessage=function(g){g&&g.W&&g.W.action==De&&ic.decompress(g.W.W,g.W.cbn)}})(),{decompress:me}})(),oc=ic;var sc=32*1024*1024,hh=16*1024*1024,gh=196865,mh=33,ac=0,xh=116459265;function Re(t,e){let n=t[e.pos++];if(n===void 0)throw new Error("7Z 文件头不完整，文件可能已损坏。");let r=128,i=0;for(let o=0;o<8;o+=1){if((n&r)===0)return i+=(n&r-1)*2**(8*o),i;let a=t[e.pos++];if(a===void 0)throw new Error("7Z 文件头不完整，文件可能已损坏。");i+=a*2**(8*o),r>>=1}return i}function dr(t,e,n){if(n<0||e.pos+n>t.length)throw new Error("7Z 文件头数据不完整，文件可能已损坏。");let r=t.subarray(e.pos,e.pos+n);return e.pos+=n,r}function Ri(t,e,n){let r=t[e.pos++];if(r===void 0)throw new Error("7Z 校验信息不完整。");let i=n;if(!r){let o=dr(t,e,Math.ceil(n/8));i=0;for(let a=0;a<n;a+=1)o[a>>3]&128>>(a&7)&&(i+=1)}dr(t,e,i*4)}function Ah(t,e){let n=Re(t,e);if(!Number.isFinite(n)||n<=0||n>64)throw new Error("7Z 压缩算法信息异常。");let r=[],i=0,o=0;for(let l=0;l<n;l+=1){let f=t[e.pos++];if(f===void 0)throw new Error("7Z 编码器信息不完整。");let u=f&15,p=(f&16)!==0,h=(f&32)!==0,m=0;for(let C=0;C<u;C+=1){let w=t[e.pos++];if(w===void 0)throw new Error("7Z 编码器 ID 不完整。");m=m*256+w}let d=p?Re(t,e):1,A=p?Re(t,e):1,y=new Uint8Array(0);if(h){let C=Re(t,e);y=dr(t,e,C)}i+=d,o+=A,r.push({id:m,numIn:d,numOut:A,props:y})}let a=[],s=o-1;for(let l=0;l<s;l+=1)a.push({inIndex:Re(t,e),outIndex:Re(t,e)});let c=i-s;if(c>1)for(let l=0;l<c;l+=1)Re(t,e);return{coders:r,totalIn:i,totalOut:o,packedCount:c}}function bh(t,e){let n=Re(t,e),r=Re(t,e);if(r>1e5)throw new Error("7Z 打包流数量异常。");let i=[];for(;e.pos<t.length;){let o=t[e.pos++];if(o===0)break;if(o===9)for(let a=0;a<r;a+=1)i.push(Re(t,e));else if(o===10)Ri(t,e,r);else throw new Error(`7Z PackInfo 中出现未知字段 0x${o.toString(16)}。`)}return{packPos:n,packSizes:i}}function yh(t,e){let n=[],r=[];for(;e.pos<t.length;){let i=t[e.pos++];if(i===0)break;if(i===11){let o=Re(t,e);if(o>1e5)throw new Error("7Z 文件夹数量异常。");if(t[e.pos++]!==0)throw new Error("7Z 使用了外部文件夹定义，暂不支持。");for(let s=0;s<o;s+=1)n.push(Ah(t,e))}else if(i===12)for(let o=0;o<n.length;o+=1)r.push(Re(t,e));else if(i===10)Ri(t,e,n.length);else throw new Error(`7Z UnpackInfo 中出现未知字段 0x${i.toString(16)}。`)}return{folders:n,unpackSizes:r}}function wh(t,e,n,r){let i=n.map(()=>1),o=[],a=!1,s=null;for(;e.pos<t.length;){let f=t[e.pos++];if(f===0)break;if(f===13)for(let u=0;u<n.length;u+=1)i[u]=Re(t,e);else if(f===9){a=!0;for(let u=0;u<n.length;u+=1){let p=i[u];for(let h=0;h<Math.max(0,p-1);h+=1)o.push(Re(t,e))}}else if(f===10)s===null&&(s=i.reduce((u,p)=>u+p,0)),Ri(t,e,s);else throw new Error(`7Z SubStreamsInfo 中出现未知字段 0x${f.toString(16)}。`)}let c=[],l=0;for(let f=0;f<n.length;f+=1){let u=i[f];if(!u)continue;let p=r[f]||0;if(u===1){c.push(p);continue}let h=0;for(let m=0;m<u-1;m+=1){let d=o[l++]||0;c.push(d),h+=d}c.push(Math.max(0,p-h))}return c}function Mi(t,e){let n=0,r=[],i=[],o=[],a=[],s=!1;for(;e.pos<t.length;){let c=t[e.pos++];if(c===0)break;if(c===6){let l=bh(t,e);n=l.packPos,r=l.packSizes}else if(c===7){let l=yh(t,e);i=l.folders,o=l.unpackSizes}else if(c===8)a=wh(t,e,i,o),s=!0;else throw new Error(`7Z StreamsInfo 中出现未知字段 0x${c.toString(16)}。`)}return s||(a=[...o]),{packPos:n,packSizes:r,folders:i,unpackSizes:o,streamSizes:a}}function Ch(t,e){let n=[],r=0;for(let i=0;i<e;i+=1){let o="";for(;r+1<t.length;){let a=t[r]|t[r+1]<<8;if(r+=2,a===0)break;o+=String.fromCharCode(a)}n.push(o)}return n}function Ti(t,e){let n=new Array(e).fill(!1);for(let r=0;r<e;r+=1){let i=t[r>>3];if(i===void 0)break;n[r]=(i&128>>(r&7))!==0}return n}function Eh(t,e,n){let r=Re(t,e);if(r>2e5)throw new Error("7Z 文件数量过多，无法在线预览目录。");let i=new Array(r).fill(""),o=null,a=null,s=new Array(r).fill(null);for(;e.pos<t.length;){let u=t[e.pos++];if(u===0)break;let p=Re(t,e),h=e.pos,m=h+p;if(m>t.length)throw new Error("7Z FilesInfo 属性数据不完整。");let d=t.subarray(h,m);if(u===14)o=Ti(d,r);else if(u===15&&o){let A=o.filter(Boolean).length;a=Ti(d,A)}else if(u===17)if(d[0]===0){let y=Ch(d.subarray(1),r);for(let C=0;C<r;C+=1)i[C]=y[C]||""}else throw new Error("7Z 文件名存储在外部流中，暂不支持。");else if(u===20){let A=0;if(A<d.length){let y=d[A++],C=new Array(r).fill(!0);if(!y){let k=d.subarray(A,A+Math.ceil(r/8));A+=Math.ceil(r/8),C=Ti(k,r)}if(d[A++]===0){let k=new DataView(d.buffer,d.byteOffset,d.byteLength);for(let F=0;F<r;F+=1){if(!C[F])continue;if(A+8>d.length)break;let I=k.getBigUint64(A,!0);A+=8;let S=Number(I/10000n)-116444736e5;Number.isFinite(S)&&S>0&&S<41024448e5&&(s[F]=new Date(S))}}}}e.pos=m}let c=[],l=0,f=0;for(let u=0;u<r;u+=1){let h=(i[u]||`文件_${u+1}`).replace(/\\/g,"/").replace(/^\/+/,""),m=s[u]?`${s[u].getFullYear()}-${String(s[u].getMonth()+1).padStart(2,"0")}-${String(s[u].getDate()).padStart(2,"0")} ${String(s[u].getHours()).padStart(2,"0")}:${String(s[u].getMinutes()).padStart(2,"0")}`:"";if(o&&o[u]){let d=a?!!a[l]:!1;l+=1,c.push({name:h.replace(/\/+$/,""),size:0,compressedSize:null,method:"7z",encrypted:!1,isDir:!d,date:m})}else{let d=f<n.length?n[f]:null;f+=1,c.push({name:h,size:d,compressedSize:null,method:"7z",encrypted:!1,isDir:!1,date:m})}}return c}function Sh(t,e,n){if(t.length<5)return Promise.reject(new Error("7Z 的 LZMA 属性不完整。"));if(e<=0||e>sc)return Promise.reject(new Error("7Z 文件头解压大小异常。"));let r=new Uint8Array(13+n.length);return r.set(t.subarray(0,5),0),new DataView(r.buffer).setBigUint64(5,BigInt(e),!0),r.set(n,13),new Promise((o,a)=>{let s=!1,c=setTimeout(()=>{s||(s=!0,a(new Error("7Z 文件头 LZMA 解码超时，请下载后查看。")))},12e3);try{oc.decompress(r,(l,f)=>{if(clearTimeout(c),!s){if(s=!0,f){a(new Error("7Z 文件头 LZMA 解码失败，文件可能已损坏。"));return}l instanceof Uint8Array?o(l):Array.isArray(l)?o(Uint8Array.from(l)):o(new Uint8Array(l||[]))}})}catch{clearTimeout(c),s||(s=!0,a(new Error("7Z 文件头 LZMA 解码失败，文件可能已损坏。")))}})}async function Ih(t,e){let r=Mi(e,{pos:1});if(!r.folders.length||!r.packSizes.length)throw new Error("7Z 压缩文件头缺少数据流信息。");if(r.folders.length>1)throw new Error("7Z 压缩文件头包含多个文件夹，暂不支持解析。");let i=r.folders[0];if(i.coders.length!==1)throw new Error("7Z 压缩文件头使用了复合编码链，暂不支持解析。");let o=i.coders[0];if(o.id===xh)throw new Error("该 7Z 压缩包已加密，无法读取文件列表，请下载后使用解压软件打开。");if(o.id!==gh&&o.id!==ac){let u=o.id===mh?"LZMA2":`0x${o.id.toString(16)}`;throw new Error(`7Z 文件头使用了暂不支持的压缩算法（${u}），请下载后查看。`)}let a=r.unpackSizes[0]||kh(r),s=r.packSizes[0];if(s>hh)throw new Error("7Z 压缩文件头过大，已跳过在线解析。");let c=32+r.packPos;if(c<32||c+s>32+Number(t.length))throw new Error("7Z 压缩文件头位置异常，文件可能已损坏。");let l=t.subarray(c,c+s),f;if(o.id===ac?f=new Uint8Array(l):f=await Sh(o.props,a,l),!f.length||f[0]!==1)throw new Error("7Z 文件头解码结果异常，文件可能已损坏。");return f}function kh(t){return t.streamSizes[0]||0}async function vh(t,e){if(!t.length)return[];let n=t,r=0;for(;n[0]===23&&r<2;)r+=1,n=await Ih(e,n);if(n[0]!==1)throw new Error("7Z 文件头标识无效，文件可能已损坏。");let i={pos:1},o=null,a=[];for(;i.pos<n.length;){let s=n[i.pos++];if(s===0)break;if(s===2)for(;i.pos<n.length&&n[i.pos++]!==0;){let l=Re(n,i);dr(n,i,l)}else if(s===3)Mi(n,i);else if(s===4)o=Mi(n,i);else if(s===5)a=Eh(n,i,o?.streamSizes||[]);else throw new Error(`7Z 文件头中出现未知字段 0x${s.toString(16)}。`)}return a}async function cc(t){if(!t||t.length<32)throw new Error("7Z 文件内容不完整，文件可能已损坏。");let e=[55,122,188,175,39,28];for(let c=0;c<e.length;c+=1)if(t[c]!==e[c])throw new Error("不是有效的 7Z 压缩包，或文件已损坏。");let n=new DataView(t.buffer,t.byteOffset,t.byteLength),r=Number(n.getBigUint64(12,!0)),i=Number(n.getBigUint64(20,!0));if(!Number.isFinite(r)||!Number.isFinite(i)||i<0)throw new Error("7Z 起始头信息异常，文件可能已损坏。");if(i===0)return{kind:"7z",kindLabel:"7Z",entries:[],compressedSize:t.length,hasCompressedSizes:!1,truncated:!1,notes:["该 7Z 压缩包为空归档，没有文件条目。"]};if(i>sc)throw new Error("7Z 文件头过大，已跳过在线解析，请下载后查看。");let o=32+r;if(o<32||o+i>t.length)throw new Error("7Z 文件头位置超出文件范围，文件可能已损坏。");let a=t.subarray(o,o+i),s=await vh(a,t);return{kind:"7z",kindLabel:"7Z",entries:s,compressedSize:t.length,hasCompressedSizes:!1,truncated:!1,notes:s.length?[]:["该 7Z 压缩包内没有可列出的文件条目。"]}}var Li=2e4,Fh=128*1024*1024,fc=128*1024*1024;function wn(t,e=!1){if(e)try{return new TextDecoder("utf-8").decode(t)}catch{}try{return new TextDecoder("utf-8",{fatal:!0}).decode(t)}catch{}try{return new TextDecoder("gb18030").decode(t)}catch{return new TextDecoder("latin1").decode(t)}}function Qt(t,e){let n=t.getUint32(e,!0),r=t.getUint32(e+4,!0);return n>2097151?Number.MAX_SAFE_INTEGER:n*4294967296+r}function At(t){return String(t).padStart(2,"0")}function Ph(t){return!(t instanceof Date)||Number.isNaN(t.getTime())?"":`${t.getFullYear()}-${At(t.getMonth()+1)}-${At(t.getDate())} ${At(t.getHours())}:${At(t.getMinutes())}`}function Bh(t,e){let n=1980+(t>>9&127),r=t>>5&15||1,i=t&31||1,o=e>>11&31,a=e>>5&63,s=(e&31)*2;return`${n}-${At(r)}-${At(i)} ${At(o)}:${At(a)}${s?`:${At(s)}`:""}`}function pc(t){return String(t||"").replace(/\\/g,"/").replace(/^\.\//,"").replace(/^\/+/,"").replace(/[\u0000-\u001f]/g,"")}function Th(t,e,n,r){let i=0;for(;i+4<=t.length;){let o=e.getUint16(n+i,!0),a=e.getUint16(n+i+2,!0);if(i+=4,i+a>t.length)break;if(o===1){let s=n+i,c=s+a;r._needUncomp&&s+8<=c&&(r.size=Qt(e,s),s+=8),r._needComp&&s+8<=c&&(r.compressedSize=Qt(e,s),s+=8),r._needOffset&&s+8<=c&&(r._localOffset=Qt(e,s))}i+=a}}function uc(t){if(!t||t.length<22)throw new Error("ZIP 文件内容不完整，文件可能已损坏。");let e=new DataView(t.buffer,t.byteOffset,t.byteLength),n=Math.max(0,t.length-66560),r=-1;for(let h=t.length-22;h>=n;h-=1)if(e.getUint32(h,!0)===101010256){let m=e.getUint16(h+20,!0);if(h+22+m<=t.length){r=h;break}}if(r<0)throw new Error("不是有效的 ZIP 压缩包，或文件已损坏。");let i=e.getUint16(r+10,!0),o=e.getUint32(r+12,!0),a=e.getUint32(r+16,!0);if(i===65535||o===4294967295||a===4294967295){let h=r-20;if(h>=0&&e.getUint32(h,!0)===117853008){let m=Qt(e,h+8);m+56<=t.length&&e.getUint32(m,!0)===101075792&&(i=Qt(e,m+32),o=Qt(e,m+40),a=Qt(e,m+48))}}if(!Number.isFinite(a)||!Number.isFinite(o)||o<0||a<0)throw new Error("ZIP 中央目录损坏，无法读取文件列表。");let s=0;a+o>r&&(s=r-a-o,s<0&&(s=0));let c=a+s;if(c<0||c+o>t.length)throw new Error("ZIP 中央目录位置异常，文件可能已损坏。");let l=[],f=c,u=Math.min(t.length,c+o),p=!1;for(;f+46<=u&&l.length<Li&&e.getUint32(f,!0)===33639248;){let h=e.getUint16(f+8,!0),m=e.getUint16(f+10,!0),d=e.getUint16(f+12,!0),A=e.getUint16(f+14,!0),y=e.getUint32(f+20,!0),C=e.getUint32(f+24,!0),w=e.getUint16(f+28,!0),k=e.getUint16(f+30,!0),F=e.getUint16(f+32,!0),I=e.getUint32(f+38,!0),S=e.getUint32(f+42,!0),P=f+46+w+k+F;if(P>u){p=!0;break}let v=pc(wn(t.subarray(f+46,f+46+w),!!(h&2048))),D={name:v,size:C,compressedSize:y,method:m,encrypted:!!(h&1),isDir:!1,date:Bh(A,d),_needUncomp:C===4294967295,_needComp:y===4294967295,_needOffset:S===4294967295,_localOffset:S};if(k>0)try{Th(t.subarray(f+46+w,f+46+w+k),e,f+46+w,D)}catch{}D.isDir=v.endsWith("/")||(I&16)!==0&&D.size===0,delete D._needUncomp,delete D._needComp,delete D._needOffset,delete D._localOffset,v?l.push(D):p=!0,f=P}if(l.length>=Li&&f<u&&(p=!0),!l.length)throw new Error("ZIP 压缩包内没有可列出的文件条目。");return{kind:"zip",kindLabel:"ZIP",entries:l,compressedSize:t.length,hasCompressedSizes:!0,truncated:p}}function hr(t,e,n){let r=e,i=e+n;for(;r<i&&t[r]!==0;)r+=1;return wn(t.subarray(e,r))}function Qi(t,e,n){if(t[e]&128){let o=0;for(let a=1;a<n;a+=1)o=o*256+t[e+a];return o}let r="";for(let o=0;o<n;o+=1){let a=t[e+o];if(a===0)break;r+=String.fromCharCode(a)}if(r=r.trim(),!r)return 0;let i=parseInt(r,8);return Number.isFinite(i)?i:0}function Ni(t,e){let n=Qi(t,e+148,8);if(!n)return!1;let r=0;for(let i=0;i<512;i+=1){let o=i>=148&&i<156?32:t[e+i];r+=o}return r===n}function mr(t){return!t||t.length<512||!hr(t,0,100).trim()?!1:(hr(t,257,6).startsWith("ustar")||Ni(t,0))&&Ni(t,0)}function gr(t,e="TAR"){if(!t||t.length<512)throw new Error("TAR 归档内容不完整，文件可能已损坏。");if(!mr(t))throw new Error("不是有效的 TAR 归档，或文件已损坏。");let n=[],r=0,i="",o="",a=!1;for(;r+512<=t.length&&n.length<Li;){let s=!0;for(let C=0;C<512;C+=1)if(t[r+C]!==0){s=!1;break}if(s)break;if(!Ni(t,r)){if(n.length){a=!0;break}throw new Error("TAR 归档文件头校验失败，文件可能已损坏。")}let c=hr(t,r,100),l=hr(t,r+345,155);l&&(c=`${l}/${c}`);let f=Qi(t,r+124,12),u=Qi(t,r+136,12),p=String.fromCharCode(t[r+156]||48),h=r+512,m=h+f;if(!Number.isFinite(f)||f<0||m>t.length)throw new Error("TAR 归档数据不完整，文件可能已损坏。");let d=h+Math.ceil(f/512)*512;if(p==="L"||p==="K"){p==="L"&&(i=wn(t.subarray(h,m)).replace(/\0+$/,"")),r=d;continue}if(p==="x"||p==="g"){if(p==="x"){let C=wn(t.subarray(h,m)),w=/(?:^|\n)\d+ path=([^\n]+)\n/.exec(C);w&&(o=w[1])}r=d;continue}i&&(c=i),o&&(c=o),i="",o="";let A=p==="5"||c.endsWith("/"),y=pc(c).replace(/\/+$/,"");y&&n.push({name:y,size:A?0:f,compressedSize:null,method:"tar",encrypted:!1,isDir:A,date:u?Ph(new Date(u*1e3)):""}),r=d}if(!n.length)throw new Error("TAR 归档为空，或其中没有文件条目。");return{kind:"tar",kindLabel:e,entries:n,compressedSize:null,hasCompressedSizes:!1,truncated:a}}function dc(t){if(!t||t.length<18||t[0]!==31||t[1]!==139)throw new Error("不是有效的 GZip 文件，或文件已损坏。");if(t[2]!==8)throw new Error("该 GZip 使用了不支持的压缩算法。");let e=t[3],n=10;if(e&4){if(n+2>t.length)return{name:"",isize:0};let a=t[n]|t[n+1]<<8;n+=2+a}let r="";if(e&8){let a=n;for(;a<t.length&&t[a]!==0;)a+=1;r=wn(t.subarray(n,a)),n=a+1}if(e&16){let a=n;for(;a<t.length&&t[a]!==0;)a+=1;n=a+1}let o=new DataView(t.buffer,t.byteOffset,t.byteLength).getUint32(t.length-4,!0);return{name:r,isize:o}}async function hc(t,e=Fh){if(typeof DecompressionStream!="function")throw new Error("当前浏览器不支持 GZip 在线解压，请下载后查看压缩包内容。");let n;try{let c=new Blob([t]);n=(typeof c.stream=="function"?c.stream():new Response(c).body).pipeThrough(new DecompressionStream("gzip"))}catch{throw new Error("GZip 数据无法解压，文件可能已损坏。")}let r=n.getReader(),i=[],o=0;try{for(;;){let{done:c,value:l}=await r.read();if(c)break;if(o+=l.byteLength,o>e){try{await r.cancel()}catch{}throw new Error(`GZip 解压后内容超过 ${Math.round(e/1024/1024)} MB，已跳过在线展开，请下载后查看。`)}i.push(l)}}catch(c){throw c&&/已跳过在线展开/.test(c.message||"")?c:new Error("GZip 数据解压失败，文件可能已损坏。")}let a=new Uint8Array(o),s=0;for(let c of i)a.set(c,s),s+=c.byteLength;return a}function lc(t){let e=String(t||"").replace(/\\/g,"/");return(e.split("/").pop()||e).replace(/\.(?:tar\.gz|tgz)$/i,".tar").replace(/\.gz$/i,"")||"解压内容"}async function Mh(t,e){let n=dc(t);if(typeof DecompressionStream!="function")return{kind:"gz",kindLabel:"GZ",entries:[{name:n.name||lc(e),size:n.isize||null,compressedSize:t.length,method:"gzip",encrypted:!1,isDir:!1,date:""}],compressedSize:t.length,hasCompressedSizes:!0,truncated:!1,notes:["当前浏览器不支持在线解压 GZip，仅显示压缩包基本信息。"]};let r=await hc(t);if(mr(r)){let o=gr(r,"TAR.GZ");return o.kind="tar.gz",o.compressedSize=t.length,o.notes=[`已在浏览器内解压并读取 TAR.GZ 目录索引（解压后 ${r.length} 字节，仅解析目录，不解压到磁盘）。`],o}return{kind:"gz",kindLabel:"GZ",entries:[{name:n.name||lc(e),size:r.length,compressedSize:t.length,method:"gzip",encrypted:!1,isDir:!1,date:""}],compressedSize:t.length,hasCompressedSizes:!0,truncated:!1,notes:["已读取 GZip 内的单个文件信息；请下载后解压查看完整内容。"]}}function Rh(t,e){let n=String(t||"").replace(/\\/g,"/");return(n.split("/").pop()||n).replace(e,"")||"解压内容"}function gc(t,e,n,r){if(mr(t)){let o=gr(t,r.tarLabel);return o.kind=r.tarKind,o.badge=r.badge,o.compressedSize=e,o.notes=[`已在浏览器内解压并读取 ${r.tarLabel} 目录索引（解压后 ${t.length} 字节，仅解析目录，不解压到磁盘）。`],o}let i=Rh(n,r.suffixPattern);return{kind:r.singleKind,kindLabel:r.singleLabel,badge:r.badge,entries:[{name:i,size:t.length,compressedSize:e,method:r.method,encrypted:!1,isDir:!1,date:""}],compressedSize:e,hasCompressedSizes:!0,truncated:!1,notes:[`已解压 ${r.singleLabel} 单文件（解压后 ${t.length} 字节），仅展示文件信息；请下载后查看完整内容。`]}}function Dh(t){let e=yn.default&&typeof yn.default.decode=="function"?yn.default:yn.default?.default;if(!e||typeof e.decode!="function")throw new Error("当前环境缺少 BZip2 解码器，无法在线解压。");if(t.length>64*1024*1024)throw new Error("BZip2 压缩包过大，已跳过在线解压，请下载后查看。");let n=globalThis.Buffer,r=!1;typeof globalThis.Buffer>"u"&&(globalThis.Buffer=_i.Buffer,r=!0);try{let i=e.decode(_i.Buffer.from(t));if(i.length>fc)throw new Error("BZip2 解压后内容超过 128 MB，已跳过在线展开，请下载后查看。");return i instanceof Uint8Array?i:new Uint8Array(i)}catch(i){throw i&&/超过 128 MB/.test(i.message||"")?i:new Error("BZip2 数据解压失败，文件可能已损坏。")}finally{if(r)try{delete globalThis.Buffer}catch{globalThis.Buffer=n}}}function _h(){return[Di.default?.XzReadableStream,Di.default?.default?.XzReadableStream].find(e=>typeof e=="function")}async function Lh(t){let e=_h();if(!e)throw new Error("当前环境缺少 XZ 解码器，无法在线解压，请下载后查看。");let n;try{let c=new Blob([t]),l=typeof c.stream=="function"?c.stream():new Response(c).body;n=new e(l)}catch(c){throw c&&/WebAssembly|wasm|CompileError/i.test(String(c.message||c))?new Error("当前页面的内容安全策略（CSP）禁止 WebAssembly，无法在线解压 XZ 压缩包，请下载后查看。"):new Error("XZ 数据无法解压，文件可能已损坏。")}let r=n.getReader(),i=[],o=0;try{for(;;){let{done:c,value:l}=await r.read();if(c)break;if(o+=l.byteLength,o>fc){try{await r.cancel()}catch{}throw new Error("XZ 解压后内容超过 128 MB，已跳过在线展开，请下载后查看。")}i.push(l)}}catch(c){throw c&&/超过 128 MB/.test(c.message||"")?c:c&&/WebAssembly|wasm|CompileError|magic word/i.test(String(c.message||c))?new Error("当前页面的内容安全策略（CSP）或环境限制了 WebAssembly，无法在线解压 XZ 压缩包，请下载后查看。"):new Error("XZ 数据解压失败，文件可能已损坏。")}let a=new Uint8Array(o),s=0;for(let c of i)a.set(c,s),s+=c.byteLength;return a}async function Qh(t,e){if(!t||t.length<4||t[0]!==66||t[1]!==90||t[2]!==104)throw new Error("不是有效的 BZip2 压缩包，或文件已损坏。");let n=Dh(t);return gc(n,t.length,e,{singleKind:"bz2",singleLabel:"BZ2",tarKind:"tar.bz2",tarLabel:"TAR.BZ2",badge:"BZ2",method:"bzip2",suffixPattern:/\.(?:tar\.bz2|tbz2?|bz2)$/i})}async function Nh(t,e){if(!t||t.length<12||t[0]!==253||t[1]!==55||t[2]!==122||t[3]!==88||t[4]!==90||t[5]!==0)throw new Error("不是有效的 XZ 压缩包，或文件已损坏。");if(t.length>64*1024*1024)throw new Error("XZ 压缩包过大，已跳过在线解压，请下载后查看。");let n=await Lh(t);return gc(n,t.length,e,{singleKind:"xz",singleLabel:"XZ",tarKind:"tar.xz",tarLabel:"TAR.XZ",badge:"XZ",method:"xz",suffixPattern:/\.(?:tar\.xz|txz|xz)$/i})}function Oh(t){if(!t||t.length<22||t[0]!==80||t[1]!==75)throw new Error("该 DWF 不是受支持的 ZIP / DWFx 图纸包，或文件已损坏。请下载后使用 Autodesk 查看器打开。");return{...uc(t),kind:"dwf",kindLabel:"DWF",badge:"DWF",notes:["DWF / DWFx 为 ZIP 图纸包容器，当前仅展示包内目录结构，不解析内部 W2D / XPS 矢量图纸；请下载后使用 Autodesk 查看器打开完整图纸。"]}}async function mc(t,e,n){let r=String(t||"").toLowerCase();if(r==="zip")return uc(e);if(r==="tar")return gr(e);if(r==="rar")return rc(e);if(r==="7z")return cc(e);if(r==="bz2")return Qh(e,n);if(r==="xz")return Nh(e,n);if(r==="dwf")return Oh(e);if(r==="gz"||r==="tgz"){if(r==="tgz"){dc(e);let i=await hc(e);if(mr(i)){let o=gr(i,"TGZ");return o.kind="tar.gz",o.badge="TGZ",o.compressedSize=e.length,o.notes=["已在浏览器内解压并读取 TGZ 目录索引（仅解析目录，不解压到磁盘）。"],o}}return Mh(e,n)}throw new Error(`暂不支持解析 .${r} 压缩包。`)}var xc=3e3;function zh(t){let e=/\.([A-Za-z0-9]{2,10})$/.exec(t||""),n=e?e[1].toLowerCase():"",r=n?bt(n):null,i=r?.short||(n?n.toUpperCase().slice(0,4):"FILE"),o=r?.tone||"slate";return x("span",{class:`ap-archive-file-badge ap-tone-${o}`,"aria-hidden":"true"},i)}async function Ac(t){let{format:e,container:n}=t,r=String(e?.ext||"").toLowerCase(),i=await mc(r,t.bytes,t.fileName),o=i.entries.filter(v=>!v.isDir),a=i.entries.filter(v=>v.isDir),s=o.reduce((v,D)=>v+(Number(D.size)||0),0),c=o.filter(v=>v.encrypted).length,l=o.slice(0,xc),f=o.length>l.length,u=x("div",{class:"ap-viewer ap-archive-viewer"}),p=[`共 ${Ee(o.length)} 个文件`,a.length?`${Ee(a.length)} 个文件夹`:"",`解压后 ${$e(s)}`,`压缩包 ${$e(t.bytes.length)}`].filter(Boolean).join(" · "),h=x("input",{type:"search",class:"ap-archive-filter","data-archive-filter":"",placeholder:"筛选文件名…","aria-label":"筛选压缩包内文件",autocomplete:"off",spellcheck:"false"}),m=x("span",{class:"ap-archive-filter-count","data-archive-filter-count":""},`${Ee(o.length)} 项`),d=i.badge||(i.kindLabel==="TAR.GZ"?"TGZ":i.kindLabel),A=i.kind==="dwf",y=A?"DWF 图纸包目录":o.length?"压缩包目录":"空压缩包",C=x("div",{class:"ap-archive-head"},x("div",{class:"ap-archive-summary"},x("span",{class:`ap-archive-badge ap-tone-${e?.tone||"green"}`},d),x("div",{class:"ap-archive-summary-copy"},x("div",{class:"ap-archive-title"},y,x("span",{class:"ap-archive-kind"},` · ${i.kindLabel}`)),x("div",{class:"ap-archive-stats","data-archive-stats":""},p))),x("div",{class:"ap-archive-filter-wrap"},h,m));u.appendChild(C);let w=[...i.notes||[]];c&&w.push(`其中 ${Ee(c)} 个文件已加密，仅列出文件名，无法读取其内容。`),i.truncated&&w.push("压缩包条目数量过多，仅读取前 20000 项目录。"),f&&w.push(`文件数量较多，当前仅展示前 ${Ee(xc)} 项，完整目录请下载后查看。`),w.length&&u.appendChild(x("div",{class:"ap-viewer-notice"},w.join(" ")));let k=x("div",{class:"ap-archive-scroll"}),F=x("div",{class:"ap-archive-list",role:"table","aria-label":`${i.kindLabel} 压缩包目录`}),I=x("div",{class:"ap-archive-row ap-archive-header-row",role:"row"},x("span",{class:"ap-archive-cell ap-archive-name-col",role:"columnheader"},"文件名称"),x("span",{class:"ap-archive-cell ap-archive-num-col",role:"columnheader"},"原始大小"),x("span",{class:"ap-archive-cell ap-archive-num-col ap-archive-packed-col",role:"columnheader"},"压缩后"),x("span",{class:"ap-archive-cell ap-archive-date-col",role:"columnheader"},"修改时间"));F.appendChild(I);let S=[];for(let v of l){let D=v.name.lastIndexOf("/"),T=D>=0?v.name.slice(0,D+1):"",R=D>=0?v.name.slice(D+1):v.name,b=x("span",{class:"ap-archive-name",title:v.name},T?x("span",{class:"ap-archive-dir"},T):null,x("span",{class:"ap-archive-base"},R),v.encrypted?x("span",{class:"ap-archive-lock"},"加密"):null),E=x("div",{class:"ap-archive-row",role:"row","data-archive-row":""},x("span",{class:"ap-archive-cell ap-archive-name-col",role:"cell"},zh(v.name),b),x("span",{class:"ap-archive-cell ap-archive-num-col",role:"cell"},v.size===null||v.size===void 0?"—":$e(v.size)),x("span",{class:"ap-archive-cell ap-archive-num-col ap-archive-packed-col",role:"cell"},v.compressedSize===null||v.compressedSize===void 0?"—":$e(v.compressedSize)),x("span",{class:"ap-archive-cell ap-archive-date-col",role:"cell"},v.date||"—"));S.push({el:E,name:v.name.toLowerCase()}),F.appendChild(E)}let P=x("div",{class:"ap-empty ap-archive-no-results","data-archive-no-results":"",hidden:!0},x("div",{class:"ap-empty-title"},"没有匹配的文件"),x("div",null,"换个关键字试试，或清空筛选条件查看全部目录。"));return o.length||F.appendChild(x("div",{class:"ap-empty","data-archive-empty":""},x("div",{class:"ap-empty-title"},"压缩包内没有文件"),x("div",null,"该压缩包仅包含空文件夹或目录条目，没有可列出的文件。"))),F.appendChild(P),k.appendChild(F),u.appendChild(k),u.appendChild(x("div",{class:"ap-archive-foot"},Z("info",14),x("span",null,A?"仅展示 DWF / DWFx 图纸包内目录结构，不解析 W2D / XPS 矢量图纸；请下载后使用 Autodesk 查看器打开。":"仅展示压缩包目录索引，不会解压或执行内部文件；如需查看文件内容请下载到本地解压。"))),o.length?h.addEventListener("input",()=>{let v=h.value.trim().toLowerCase(),D=0;for(let T of S){let R=!v||T.name.includes(v);T.el.hidden=!R,R&&(D+=1)}P.hidden=D>0,m.textContent=v?`${Ee(D)} / ${Ee(l.length)} 项`:`${Ee(l.length)} 项`}):(h.hidden=!0,m.hidden=!0),n.appendChild(u),{destroy(){}}}var Cn=4e5,Oi=3e5,Uh=4e3,$h=32,xr=2e4,bc=new Set([" ","	","\r",`
`,"\f","\0","(",")","<",">","[","]","{","}","/","%"]);function Hh(t){return t===" "||t==="	"||t==="\r"||t===`
`||t==="\f"||t==="\0"}function Wh(t){let e=t.replace(/\s+/g,""),n="";for(let r=0;r<e.length;r+=2){let i=e.slice(r,r+2),o=parseInt(i.length===1?`${i}0`:i,16);Number.isNaN(o)||(n+=String.fromCharCode(o))}return n}function Gh(t){let e=0,n=t.length,r=0;function i(){e+=1;let a=1,s="";for(;e<n;){let c=t[e++];if(c==="\\"){let l=t[e++];if(l==="n")s+=`
`;else if(l==="r")s+="\r";else if(l==="t")s+="	";else if(l==="b")s+="\b";else if(l==="f")s+="\f";else if(l!==`
`)if(l==="\r")t[e]===`
`&&(e+=1);else if(l>="0"&&l<="7"){let f=l;for(let u=0;u<2&&t[e]>="0"&&t[e]<="7";u+=1)f+=t[e++];s+=String.fromCharCode(parseInt(f,8)&255)}else l!==void 0&&(s+=l);continue}if(c==="("){a+=1,s+=c;continue}if(c===")"){if(a-=1,a===0)return s;s+=c;continue}s+=c}return s}function o(a){let s=[];for(;e<n;){let c=t[e];if(Hh(c)){e+=1;continue}if(c==="%"){for(;e<n&&t[e]!==`
`&&t[e]!=="\r";)e+=1;continue}if(c==="("){if(s.push({type:"string",value:i()}),r+=1,r>Cn)throw new Error("EPS 指令数量过多，已停止解析。");continue}if(c==="<"){if(t[e+1]==="<"){e+=2;let u=1;for(;e<n&&u>0;)t[e]==="<"&&t[e+1]==="<"?(u+=1,e+=2):t[e]===">"&&t[e+1]===">"?(u-=1,e+=2):e+=1;s.push({type:"dict"})}else{let u=t.indexOf(">",e+1),p=u<0?t.slice(e+1):t.slice(e+1,u);e=u<0?n:u+1,s.push({type:"string",value:Wh(p)})}if(r+=1,r>Cn)throw new Error("EPS 指令数量过多，已停止解析。");continue}if(c==="{"){e+=1;let u=o(!0);if(s.push({type:"proc",tokens:u}),r+=1,r>Cn)throw new Error("EPS 指令数量过多，已停止解析。");continue}if(c==="}"){if(e+=1,a)return s;continue}if(c==="["){e+=1,s.push({type:"arrayStart"});continue}if(c==="]"){e+=1,s.push({type:"arrayEnd"});continue}if(c==="/"){e+=1;let u=e;for(;e<n&&!bc.has(t[e]);)e+=1;if(s.push({type:"name",value:t.slice(u,e)}),r+=1,r>Cn)throw new Error("EPS 指令数量过多，已停止解析。");continue}if(c===")"){e+=1;continue}let l=e;for(;e<n&&!bc.has(t[e]);)e+=1;let f=t.slice(l,e);if(!f){e+=1;continue}if(/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(f)?s.push({type:"number",value:Number(f)}):s.push({type:"word",value:f}),r+=1,r>Cn)throw new Error("EPS 指令数量过多，已停止解析。")}return s}return o(!1)}function jh(){return{a:1,b:0,c:0,d:1,e:0,f:0}}function Ar(t,e){return{a:t.a*e.a+t.c*e.b,b:t.b*e.a+t.d*e.b,c:t.a*e.c+t.c*e.d,d:t.b*e.c+t.d*e.d,e:t.a*e.e+t.c*e.f+t.e,f:t.b*e.e+t.d*e.f+t.f}}function En(t,e,n){return{x:t.a*e+t.c*n+t.e,y:t.b*e+t.d*n+t.f}}function yc(t){return Math.sqrt(Math.abs(t.a*t.d-t.b*t.c))||1}function Xe(t){return Math.max(0,Math.min(1,Number.isFinite(t)?t:0))}function zi(t){return`rgb(${Math.round(Xe(t[0])*255)}, ${Math.round(Xe(t[1])*255)}, ${Math.round(Xe(t[2])*255)})`}function Yh(t,e,n){let r=(t%1+1)%1,i=Xe(e),o=Xe(n),a=Math.floor(r*6),s=r*6-a,c=o*(1-i),l=o*(1-s*i),f=o*(1-(1-s)*i);switch(a%6){case 0:return[o,f,c];case 1:return[l,o,c];case 2:return[c,o,f];case 3:return[c,l,o];case 4:return[f,c,o];default:return[o,c,l]}}function qh(t){return{ctm:{...t.ctm},stroke:[...t.stroke],fill:[...t.fill],lineWidth:t.lineWidth,lineCap:t.lineCap,lineJoin:t.lineJoin,miterLimit:t.miterLimit,dash:[...t.dash],font:{...t.font},cp:{...t.cp}}}function Xh(t){let e=[/%%HiResBoundingBox:\s*([+-]?[\d.]+)\s+([+-]?[\d.]+)\s+([+-]?[\d.]+)\s+([+-]?[\d.]+)/i,/%%BoundingBox:\s*([+-]?\d+)\s+([+-]?\d+)\s+([+-]?\d+)\s+([+-]?\d+)/i];for(let n of e){let r=n.exec(t);if(r){let i=r.slice(1,5).map(Number);if(i.every(Number.isFinite))return{x1:i[0],y1:i[1],x2:i[2],y2:i[3]}}}return null}function wc(t){if(!t||t.length<16)throw new Error("EPS 文件内容不完整，文件可能已损坏。");let e=t;if(t[0]===197&&t[1]===208&&t[2]===211&&t[3]===198){let b=new DataView(t.buffer,t.byteOffset,t.byteLength),E=b.getUint32(4,!0),B=b.getUint32(8,!0);E>0&&B>0&&E+B<=t.length&&(e=t.subarray(E,E+B))}let n=at(e).replace(/\r\n?/g,`
`);if(!/%!PS|%!PS-Adobe|EPSF/i.test(n.slice(0,512)))throw new Error("无法识别该 EPS 文件，文件可能已损坏或不是有效的 PostScript / EPS 文档。");let r=Xh(n),i=Gh(n),o={ctm:jh(),stroke:[0,0,0],fill:[0,0,0],lineWidth:1,lineCap:0,lineJoin:0,miterLimit:10,dash:[],font:{name:"Helvetica",size:12},cp:{x:0,y:0}},a={stack:[],dict:new Map,gstate:o,gstack:[],subpaths:[],currentSubpath:null,primitives:[],ops:0,warnings:new Set,minX:1/0,maxX:-1/0,minY:1/0,maxY:-1/0},s=b=>{if(a.stack.length>=Uh)throw new Error("EPS 操作数栈溢出，文档可能包含异常循环。");a.stack.push(b)},c=()=>a.stack.length?a.stack.pop():void 0,l=()=>{let b=c();return typeof b=="number"&&Number.isFinite(b)?b:0},f=()=>{let b=c();return typeof b=="string"?b:b&&b.type==="string"?b.value:""},u=()=>{let b=c();return b&&b.type==="array"?b.values:typeof b=="string"?[...b].map(E=>E.charCodeAt(0)):[]},p=b=>{a.currentSubpath||(a.currentSubpath={points:[],closed:!1},a.subpaths.push(a.currentSubpath)),a.currentSubpath.points.push(b),b.x<a.minX&&(a.minX=b.x),b.x>a.maxX&&(a.maxX=b.x),b.y<a.minY&&(a.minY=b.y),b.y>a.maxY&&(a.maxY=b.y)},h=()=>{a.subpaths=[],a.currentSubpath=null},m=(b,E)=>{let B=En(a.gstate.ctm,b,E);a.currentSubpath={points:[B],closed:!1},a.subpaths.push(a.currentSubpath),B.x<a.minX&&(a.minX=B.x),B.x>a.maxX&&(a.maxX=B.x),B.y<a.minY&&(a.minY=B.y),B.y>a.maxY&&(a.maxY=B.y),a.gstate.cp={x:b,y:E}},d=(b,E)=>{if(!a.currentSubpath){m(b,E);return}let B=En(a.gstate.ctm,b,E);a.currentSubpath.points.push(B),B.x<a.minX&&(a.minX=B.x),B.x>a.maxX&&(a.maxX=B.x),B.y<a.minY&&(a.minY=B.y),B.y>a.maxY&&(a.maxY=B.y),a.gstate.cp={x:b,y:E}},A=(b,E,B,Q,G,L)=>{let z={...a.gstate.cp},H=16;for(let J=1;J<=H;J+=1){let q=J/H,te=1-q,oe=te*te*te*z.x+3*te*te*q*b+3*te*q*q*B+q*q*q*G,K=te*te*te*z.y+3*te*te*q*E+3*te*q*q*Q+q*q*q*L;if(J===H)d(G,L);else{let re=En(a.gstate.ctm,oe,K);a.currentSubpath||m(oe,K),a.currentSubpath.points.push(re),re.x<a.minX&&(a.minX=re.x),re.x>a.maxX&&(a.maxX=re.x),re.y<a.minY&&(a.minY=re.y),re.y>a.maxY&&(a.maxY=re.y)}}},y=(b,E,B,Q,G,L)=>{if(!(B>0))return[];let z=Q*Math.PI/180,H=G*Math.PI/180;if(L){for(;H>z;)H-=Math.PI*2;H===z&&(H-=Math.PI*2)}else{for(;H<z;)H+=Math.PI*2;H===z&&(H+=Math.PI*2)}let J=Math.abs(H-z),q=Math.max(12,Math.min(180,Math.ceil(J*180/Math.PI/5))),te=[];for(let oe=0;oe<=q;oe+=1){let K=z+(H-z)*oe/q;te.push({x:b+Math.cos(K)*B,y:E+Math.sin(K)*B})}return te},C=(b,E,B,Q,G,L)=>{let z=y(b,E,B,Q,G,L);if(z.length){a.currentSubpath&&a.currentSubpath.points.length?d(z[0].x,z[0].y):m(z[0].x,z[0].y);for(let H=1;H<z.length;H+=1)d(z[H].x,z[H].y)}},w=()=>{if(a.primitives.length>=xr)return;let b=yc(a.gstate.ctm),E=zi(a.gstate.stroke);for(let B of a.subpaths)B.points.length<2||a.primitives.push({kind:"stroke",points:B.points.slice(),closed:B.closed,color:E,lineWidth:Math.max(.15,a.gstate.lineWidth*b),lineCap:a.gstate.lineCap,lineJoin:a.gstate.lineJoin,dash:a.gstate.dash.map(Q=>Q*b)});h()},k=b=>{if(a.primitives.length>=xr)return;let E=a.subpaths.filter(B=>B.points.length>=2).map(B=>B.points.slice());if(!E.length){h();return}a.primitives.push({kind:"fill",polygons:E,color:zi(a.gstate.fill),rule:b}),h()},F=b=>s({type:"font",name:b.name,size:b.size}),I=b=>{if(!b||a.primitives.length>=xr)return;let E=a.gstate,B=En(E.ctm,E.cp.x,E.cp.y),Q=yc(E.ctm),G=Math.max(.5,E.font.size*Q);a.primitives.push({kind:"text",x:B.x,y:B.y,size:G,rotation:Math.atan2(E.ctm.b,E.ctm.a),color:zi(E.fill),font:E.font.name,text:b}),B.x<a.minX&&(a.minX=B.x),B.x>a.maxX&&(a.maxX=B.x),B.y<a.minY&&(a.minY=B.y),B.y>a.maxY&&(a.maxY=B.y),E.cp.x+=b.length*E.font.size*.55},S=b=>{a.warnings.add(b)},P={newpath:()=>h(),moveto:()=>{let b=l(),E=l();m(E,b)},rmoveto:()=>{let b=l(),E=l();m(a.gstate.cp.x+E,a.gstate.cp.y+b)},lineto:()=>{let b=l(),E=l();d(E,b)},rlineto:()=>{let b=l(),E=l();d(a.gstate.cp.x+E,a.gstate.cp.y+b)},curveto:()=>{let b=l(),E=l(),B=l(),Q=l(),G=l(),L=l();A(L,G,Q,B,E,b)},rcurveto:()=>{let b=l(),E=l(),B=l(),Q=l(),G=l(),L=l(),z=a.gstate.cp;A(z.x+L,z.y+G,z.x+Q,z.y+B,z.x+E,z.y+b)},closepath:()=>{if(a.currentSubpath&&(a.currentSubpath.closed=!0,a.currentSubpath.points.length)){let b=a.currentSubpath.points[0];a.currentSubpath.points.push({x:b.x,y:b.y})}},arc:()=>{let b=l(),E=l(),B=l(),Q=l(),G=l();C(G,Q,B,E,b,!1)},arcn:()=>{let b=l(),E=l(),B=l(),Q=l(),G=l();C(G,Q,B,E,b,!0)},stroke:()=>w(),fill:()=>k("nonzero"),eofill:()=>k("evenodd"),rectfill:()=>{let b=l(),E=l(),B=l(),Q=l();h(),m(Q,B),d(Q+E,B),d(Q+E,B+b),d(Q,B+b),d(Q,B),a.currentSubpath.closed=!0,k("nonzero")},rectstroke:()=>{let b=l(),E=l(),B=l(),Q=l();h(),m(Q,B),d(Q+E,B),d(Q+E,B+b),d(Q,B+b),a.currentSubpath.closed=!0,w()},clip:()=>S("clip"),eoclip:()=>S("clip"),rectclip:()=>{for(let b=0;b<4;b+=1)l();S("clip")},gsave:()=>a.gstack.push(qh(a.gstate)),grestore:()=>{if(a.gstack.length){let b=a.gstack.pop();Object.assign(a.gstate,b)}},grestoreall:()=>{if(a.gstack.length){let b=a.gstack[0];a.gstack.length=0,Object.assign(a.gstate,b)}},translate:()=>{let b=l(),E=l(),B=a.gstate.ctm,Q={a:1,b:0,c:0,d:1,e:E,f:b};a.gstate.ctm=Ar(B,Q)},scale:()=>{let b=l(),E=l(),B=a.gstate.ctm;a.gstate.ctm=Ar(B,{a:E,b:0,c:0,d:b,e:0,f:0})},rotate:()=>{let E=l()*Math.PI/180,B=Math.cos(E),Q=Math.sin(E);a.gstate.ctm=Ar(a.gstate.ctm,{a:B,b:Q,c:-Q,d:B,e:0,f:0})},concat:()=>{let b=u();if(b.length>=6){let[E,B,Q,G,L,z]=b.map(Number);a.gstate.ctm=Ar(a.gstate.ctm,{a:E||0,b:B||0,c:Q||0,d:G||0,e:L||0,f:z||0})}},matrix:()=>s([1,0,0,1,0,0]),currentmatrix:()=>{let b=a.gstate.ctm;s([b.a,b.b,b.c,b.d,b.e,b.f])},setmatrix:()=>{let b=u();if(b.length>=6){let[E,B,Q,G,L,z]=b.map(Number);a.gstate.ctm={a:E||0,b:B||0,c:Q||0,d:G||0,e:L||0,f:z||0}}},transform:()=>{let b=l(),E=l(),B=En(a.gstate.ctm,E,b);s(B.x),s(B.y)},itransform:()=>{let b=l(),E=l(),B=a.gstate.ctm,Q=B.a*B.d-B.b*B.c;if(Q!==0){let G=E-B.e,L=b-B.f;s((B.d*G-B.c*L)/Q),s((-B.b*G+B.a*L)/Q)}else s(E),s(b)},setlinewidth:()=>{a.gstate.lineWidth=Math.max(0,l())},setlinecap:()=>{a.gstate.lineCap=Math.max(0,Math.min(2,Math.round(l())))},setlinejoin:()=>{a.gstate.lineJoin=Math.max(0,Math.min(2,Math.round(l())))},setmiterlimit:()=>{a.gstate.miterLimit=Math.max(1,l())},setdash:()=>{let b=l(),E=u();a.gstate.dash=E.map(Number).filter(B=>Number.isFinite(B)&&B>=0)},setgray:()=>{let b=Xe(l());a.gstate.fill=[b,b,b],a.gstate.stroke=[b,b,b]},setrgbcolor:()=>{let b=Xe(l()),E=Xe(l()),B=Xe(l());a.gstate.fill=[B,E,b],a.gstate.stroke=[B,E,b]},sethsbcolor:()=>{let b=l(),E=l(),B=l(),Q=Yh(B,E,b);a.gstate.fill=Q,a.gstate.stroke=Q},setcmykcolor:()=>{let b=Xe(l()),E=Xe(l()),B=Xe(l()),G=[(1-Xe(l()))*(1-b),(1-B)*(1-b),(1-E)*(1-b)];a.gstate.fill=G,a.gstate.stroke=G},findfont:()=>{let b=c(),E=b&&b.type==="name"?b.value:"Helvetica";F({name:E,size:1})},scalefont:()=>{let b=l(),E=c(),B=E&&E.type==="font"?E.name:"Helvetica",Q=(E&&E.type==="font"?E.size:1)*b;F({name:B,size:Q})},makefont:()=>{let b=u(),E=c(),B=E&&E.type==="font"?E.name:"Helvetica",Q=(E&&E.type==="font"?E.size:1)*(Number(b[0])||1);F({name:B,size:Q})},setfont:()=>{let b=c();b&&b.type==="font"&&(a.gstate.font={name:b.name,size:b.size})},show:()=>I(f()),rshow:()=>{let b=f();a.gstate.cp.x+=l()*(b.length||1),I(b)},ashow:()=>{let b=l(),E=l(),B=f();a.gstate.cp.x+=E,a.gstate.cp.y+=b,I(B)},widthshow:()=>{l(),l(),l(),I(f())},awidthshow:()=>{for(let b=0;b<6;b+=1)l();I(f())},cshow:()=>{c(),I(f())},stringwidth:()=>{let b=f(),E=a.gstate.font.size||12;s(b.length*E*.55),s(0)},def:()=>{let b=c(),E=c();E&&E.type==="name"&&a.dict.set(E.value,b)},bind:()=>{},exec:()=>{let b=c();D(b,1)},if:()=>{let b=c(),E=c();v(E)&&D(b,1)},ifelse:()=>{let b=c(),E=c(),B=c();D(v(B)?E:b,1)},repeat:()=>{let b=c(),E=Math.floor(l());E=Math.min(E,1e4);for(let B=0;B<E;B+=1)if(D(b,1),a.ops>Oi)throw new Error("EPS 循环次数过多，已停止解析。")},for:()=>{let b=c(),E=l(),B=l(),Q=l();if(B===0)return;let G=0;for(;B>0?Q<=E:Q>=E;Q+=B)if(s(Q),D(b,1),G+=1,G>1e4||a.ops>Oi)throw new Error("EPS for 循环次数过多，已停止解析。")},forall:()=>{let b=c(),E=c(),B=E&&E.type==="array"?E.values:typeof E=="string"?[...E]:[],Q=0;for(let G of B)if(s(typeof G=="number"?G:{type:"number",value:Number(G)||0}),D(b,1),Q+=1,Q>1e4)break},exit:()=>{throw{__epsExit:!0}},dup:()=>{let b=c();s(b),s(b)},exch:()=>{let b=c(),E=c();s(b),s(E)},pop:()=>c(),copy:()=>{let b=Math.max(0,Math.min(64,Math.floor(l()))),E=a.stack.slice(-b);for(let B of E)s(B)},index:()=>{let b=Math.max(0,Math.floor(l())),E=a.stack[a.stack.length-1-b];s(E)},roll:()=>{let b=Math.floor(l()),E=Math.floor(l());if(E<=0||E>a.stack.length)return;let B=a.stack.splice(a.stack.length-E,E),Q=(b%E+E)%E,G=B.slice(E-Q).concat(B.slice(0,E-Q));a.stack.push(...G)},clear:()=>{a.stack.length=0},count:()=>s(a.stack.length),add:()=>s(l()+l()),sub:()=>{let b=l(),E=l();s(E-b)},mul:()=>s(l()*l()),div:()=>{let b=l(),E=l();s(b===0?0:E/b)},idiv:()=>{let b=Math.trunc(l()),E=Math.trunc(l());s(b===0?0:Math.trunc(E/b))},mod:()=>{let b=Math.trunc(l()),E=Math.trunc(l());s(b===0?0:E%b)},neg:()=>s(-l()),abs:()=>s(Math.abs(l())),sqrt:()=>s(Math.sqrt(Math.max(0,l()))),sin:()=>s(Math.sin(l()*Math.PI/180)),cos:()=>s(Math.cos(l()*Math.PI/180)),atan:()=>{let b=l(),E=l();s(Math.atan2(E,b)*180/Math.PI)},exp:()=>{let b=l(),E=l();s(E**b)},log:()=>s(Math.log10(Math.max(1e-12,l()))),round:()=>s(Math.round(l())),floor:()=>s(Math.floor(l())),ceiling:()=>s(Math.ceil(l())),eq:()=>{let b=c(),E=c();s(E===b||E&&b&&E.value===b.value?1:0)},ne:()=>{let b=c(),E=c();s(E===b||E&&b&&E.value===b.value?0:1)},gt:()=>{let b=l(),E=l();s(E>b?1:0)},ge:()=>{let b=l(),E=l();s(E>=b?1:0)},lt:()=>{let b=l(),E=l();s(E<b?1:0)},le:()=>{let b=l(),E=l();s(E<=b?1:0)},and:()=>s(c()&&c()?1:0),or:()=>s(c()||c()?1:0),not:()=>s(v(c())?0:1),currentpoint:()=>{s(a.gstate.cp.x),s(a.gstate.cp.y)},showpage:()=>{},save:()=>s({type:"save"}),restore:()=>c(),setpagedevice:()=>c(),setdistillerparams:()=>c(),setcachedevice:()=>{for(let b=0;b<4;b+=1)l()},setcharwidth:()=>{l(),l()}};function v(b){return typeof b=="number"?b!==0:!!b}function D(b,E){if(b&&b.type==="proc")T(b.tokens,E+1);else if(b&&b.type==="array")for(let B of b.values)D(B,E);else typeof b<"u"&&s(b)}function T(b,E){if(E>$h)throw new Error("EPS 过程嵌套过深，已停止解析。");for(let B of b){if(a.ops+=1,a.ops>Oi)throw new Error("EPS 指令数量过多，已停止解析。");if(a.primitives.length>xr){a.warnings.add("图元数量超限截断");break}if(B.type==="number"||B.type==="string"){s(B.value);continue}if(B.type==="name"||B.type==="proc"||B.type==="dict"){s(B);continue}if(B.type==="arrayStart"){s({type:"arrayStart"});continue}if(B.type==="arrayEnd"){let Q=[];for(;a.stack.length;){let G=c();if(G&&G.type==="arrayStart")break;Q.unshift(G)}s({type:"array",values:Q});continue}if(B.type==="word"){let Q=B.value,G=P[Q];if(G){try{G()}catch(L){if(L&&L.__epsExit)return;throw L}continue}if(a.dict.has(Q)){D(a.dict.get(Q),E+1);continue}S(Q)}}}try{T(i,0)}catch(b){if(!(b&&b.__epsExit))throw new Error(`EPS 解析失败：${b?.message||String(b)}`)}if(!a.primitives.length){let b=a.warnings.size?`（跳过指令：${[...a.warnings].slice(0,6).join("、")}）`:"";throw new Error(`未能从该 EPS 中解析出可绘制的矢量内容${b}。文件可能使用了图像、渐变或高级 PostScript 特性，请下载后使用 Illustrator / Ghostscript 打开。`)}let R=r;if(!R||!(R.x2>R.x1)||!(R.y2>R.y1))if(Number.isFinite(a.minX)&&Number.isFinite(a.maxX)&&a.maxX>a.minX&&a.maxY>a.minY){let b=(a.maxX-a.minX)*.04||1,E=(a.maxY-a.minY)*.04||1;R={x1:a.minX-b,y1:a.minY-E,x2:a.maxX+b,y2:a.maxY+E}}else R={x1:0,y1:0,x2:612,y2:792};return{bbox:R,width:R.x2-R.x1,height:R.y2-R.y1,primitives:a.primitives,warnings:[...a.warnings],opCount:a.ops}}function Kh(t){let e=String(t||"").toLowerCase();return e.includes("courier")||e.includes("mono")?'ui-monospace, Consolas, "Courier New", monospace':e.includes("times")||e.includes("serif")?'Georgia, "Times New Roman", "SimSun", serif':e.includes("symbol")?'"Segoe UI Symbol", "Microsoft YaHei", sans-serif':'"Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif'}async function Cc({bytes:t,container:e,fileName:n}){let r=wc(t),{bbox:i}=r,o=Math.max(.001,i.x2-i.x1),a=Math.max(.001,i.y2-i.y1),s=r.primitives,c=x("span",{class:"ap-zoom-label ap-eps-zoom"},"100%"),l=x("span",{class:"ap-eps-info","data-eps-info":""},`EPS · ${Ee(s.length)} 个图元 · ${Math.round(o)} × ${Math.round(a)}`),f=x("button",{type:"button",class:"ap-icon-btn",title:"缩小 (-)","aria-label":"缩小 EPS",onclick:()=>Q(.8)},Z("zoom-out",17)),u=x("button",{type:"button",class:"ap-icon-btn",title:"放大 (+)","aria-label":"放大 EPS",onclick:()=>Q(1.25)},Z("zoom-in",17)),p=x("button",{type:"button",class:"ap-icon-btn",title:"适应窗口 (0)","aria-label":"适应窗口",onclick:()=>{T(),B()}},Z("fit",17)),h=x("div",{class:"ap-toolbar ap-eps-toolbar"},x("div",{class:"ap-tb-group"},l),x("div",{class:"ap-tb-group ap-eps-actions"},x("span",{class:"ap-tb-hint"},"滚轮缩放 · 拖拽平移"),f,c,u,p)),m=x("div",{class:"ap-viewer ap-eps-viewer"});r.warnings.length&&m.appendChild(x("div",{class:"ap-viewer-notice"},`已通过内置 PostScript 子集渲染 EPS；部分高级指令未完全还原（${r.warnings.slice(0,8).join("、")}${r.warnings.length>8?" 等":""}）。复杂透明度、渐变或自定义字体请下载后使用 Illustrator / Ghostscript 打开。`));let d=x("div",{class:"ap-eps-stage"}),A=x("canvas",{class:"ap-eps-canvas",tabindex:"0","aria-label":n?`${n} EPS 预览`:"EPS 预览"});d.appendChild(A),m.appendChild(h),m.appendChild(d),e.appendChild(m);let y=!1,C=!1,w=null,k=1,F=1,I=1,S=1,P=0,v={scale:1,tx:0,ty:0};function D(){let K=S>0?v.scale/S:1;c.textContent=`${Math.round(K*100)}%`}function T(){let re=Math.max(80,k),he=Math.max(80,F),ae=Math.min((re-56)/o,(he-56)/a);S=Number.isFinite(ae)&&ae>0?ae:1,v.scale=S;let xe=(i.x1+i.x2)/2,ke=(i.y1+i.y2)/2;v.tx=re/2-xe*v.scale,v.ty=he/2+ke*v.scale,D()}function R(){let K=d.getBoundingClientRect(),re=Math.max(1,Math.round(K.width)),he=Math.max(1,Math.round(K.height)),ae=Math.min(Math.max(window.devicePixelRatio||1,1),2);return re===k&&he===F&&ae===I&&A.width===Math.round(re*ae)?!1:(k=re,F=he,I=ae,A.width=Math.max(1,Math.round(re*I)),A.height=Math.max(1,Math.round(he*I)),A.style.width=`${re}px`,A.style.height=`${he}px`,w=A.getContext("2d"),!0)}function b(K,re){return{x:K*v.scale+v.tx,y:-re*v.scale+v.ty}}function E(){if(y||!w)return;w.setTransform(I,0,0,I,0,0),w.fillStyle="#e8edf4",w.fillRect(0,0,k,F);let K=b(i.x1,i.y2),re=b(i.x2,i.y1),he=K.x,ae=K.y,xe=Math.max(1,re.x-K.x),ke=Math.max(1,re.y-K.y);w.save(),w.shadowColor="rgba(15, 23, 42, 0.22)",w.shadowBlur=22,w.shadowOffsetY=8,w.fillStyle="#ffffff",w.fillRect(he,ae,xe,ke),w.restore(),w.strokeStyle="#cbd5e1",w.lineWidth=1,w.strokeRect(he+.5,ae+.5,Math.max(0,xe-1),Math.max(0,ke-1)),w.save(),w.beginPath(),w.rect(he,ae,xe,ke),w.clip(),w.lineCap="round",w.lineJoin="round";let ve=["butt","round","square"],se=["miter","round","bevel"];for(let le of s)if(le.kind==="stroke"){w.strokeStyle=le.color||"#000000",w.lineWidth=Math.max(.4,le.lineWidth*v.scale),w.lineCap=ve[le.lineCap]||"butt",w.lineJoin=se[le.lineJoin]||"miter",w.setLineDash((le.dash||[]).map(X=>X*v.scale)),w.beginPath();for(let X=0;X<le.points.length;X+=1){let W=b(le.points[X].x,le.points[X].y);X===0?w.moveTo(W.x,W.y):w.lineTo(W.x,W.y)}le.closed&&w.closePath(),w.stroke(),w.setLineDash([])}else if(le.kind==="fill"){w.fillStyle=le.color||"#000000",w.beginPath();for(let X of le.polygons||[]){for(let W=0;W<X.length;W+=1){let ne=b(X[W].x,X[W].y);W===0?w.moveTo(ne.x,ne.y):w.lineTo(ne.x,ne.y)}w.closePath()}w.fill(le.rule==="evenodd"?"evenodd":"nonzero")}else if(le.kind==="text"){let X=le.size*v.scale;if(X<2)continue;let W=b(le.x,le.y);w.save(),w.translate(W.x,W.y),w.rotate(-le.rotation),w.fillStyle=le.color||"#000000",w.font=`${Math.min(320,X)}px ${Kh(le.font)}`,w.textBaseline="alphabetic";let ne=String(le.text||"").split(`
`),pe=X*1.25;for(let me=0;me<ne.length;me+=1)w.fillText(ne[me],0,-me*pe);w.restore()}w.restore()}function B(){P||(P=requestAnimationFrame(()=>{P=0,E()}))}function Q(K){let re=k/2,he=F/2,ae=(re-v.tx)/v.scale,xe=(v.ty-he)/v.scale,ke=S*.05,ve=S*80,se=Math.max(ke,Math.min(ve,v.scale*K));v.scale=se,v.tx=re-ae*se,v.ty=he+xe*se,D(),B()}function G(K){K.preventDefault();let re=A.getBoundingClientRect(),he=K.clientX-re.left,ae=K.clientY-re.top,xe=(he-v.tx)/v.scale,ke=(v.ty-ae)/v.scale,ve=Math.exp(-K.deltaY*.0012),se=S*.05,le=S*80,X=Math.max(se,Math.min(le,v.scale*ve));v.scale=X,v.tx=he-xe*X,v.ty=ae+ke*X,D(),B()}let L=!1,z=0,H=0;function J(K){if(K.button===0){L=!0,z=K.clientX,H=K.clientY,A.classList.add("is-dragging");try{A.setPointerCapture(K.pointerId)}catch{}}}function q(K){L&&(v.tx+=K.clientX-z,v.ty+=K.clientY-H,z=K.clientX,H=K.clientY,B())}function te(K){if(L){L=!1,A.classList.remove("is-dragging");try{A.releasePointerCapture(K.pointerId)}catch{}}}A.addEventListener("wheel",G,{passive:!1}),A.addEventListener("pointerdown",J),A.addEventListener("pointermove",q),A.addEventListener("pointerup",te),A.addEventListener("pointercancel",te),A.addEventListener("dblclick",()=>{T(),E()});let oe=null;return typeof ResizeObserver=="function"&&(oe=new ResizeObserver(()=>{y||!C||(R(),E())}),oe.observe(d)),{onShow(){y||(C=!0,R(),T(),E())},destroy(){y||(y=!0,P&&cancelAnimationFrame(P),oe?.disconnect(),A.removeEventListener("wheel",G),A.removeEventListener("pointerdown",J),A.removeEventListener("pointermove",q),A.removeEventListener("pointerup",te),A.removeEventListener("pointercancel",te))}}}var Jh=[137,80,78,71,13,10,26,10],Vh=[73,69,78,68,174,66,96,130];function Sn(t,e,n,r){let i=Math.min(t.length-e.length,r);for(let o=Math.max(0,n);o<=i;o+=1){let a=!0;for(let s=0;s<e.length;s+=1)if(t[o+s]!==e[s]){a=!1;break}if(a)return o}return-1}function Zh(t,e){let n=0;for(;n<e;){let r=Sn(t,Jh,n,e);if(r<0)return null;if(n=r+1,r+33>t.length)continue;let i=new DataView(t.buffer,t.byteOffset+r,t.byteLength-r),o=i.getUint32(8,!1);if(String.fromCharCode(t[r+12],t[r+13],t[r+14],t[r+15])!=="IHDR"||o!==13)continue;let s=i.getUint32(16,!1),c=i.getUint32(20,!1);if(!(s>0&&c>0&&s<=2e4&&c<=2e4&&s*c<=1e8))continue;let l=Sn(t,Vh,r+33,t.length);if(l<0)continue;let f=t.subarray(r,l+8);if(!(f.length>16*1024*1024))return{mime:"image/png",bytes:f,width:s,height:c,format:"png"}}return null}function e0(t,e){let n=0;for(;n<e;){let r=Sn(t,[255,216,255],n,e);if(r<0)return null;n=r+1;let i=r+3,o=0,a=0,s=!1;for(;i+4<=t.length;){if(t[i]!==255){i+=1;continue}let c=t[i+1];if(i+=2,c===216||c===1||c>=208&&c<=215)continue;if(c===217||i+2>t.length)break;let l=t[i]<<8|t[i+1];if(l<2||i+l>t.length)break;if(c>=192&&c<=207&&c!==196&&c!==200&&c!==204&&l>=7&&(a=t[i+3]<<8|t[i+4],o=t[i+5]<<8|t[i+6]),c===218){let f=Sn(t,[255,217],i+l,t.length);if(f>0&&o>0&&a>0&&o<=2e4&&a<=2e4){let u=t.subarray(r,f+2);if(u.length>64&&u.length<=16*1024*1024)return{mime:"image/jpeg",bytes:u,width:o,height:a,format:"jpeg"}}s=!1;break}i+=l}if(s)return null}return null}function t0(t,e){let n=0;for(;n<e;){let r=Sn(t,[66,77],n,e);if(r<0)return null;if(n=r+1,r+54>t.length)continue;let i=new DataView(t.buffer,t.byteOffset+r,t.byteLength-r),o=i.getUint32(2,!0),a=i.getUint32(10,!0),s=i.getUint32(14,!0),c=i.getInt32(18,!0),l=Math.abs(i.getInt32(22,!0)),f=i.getUint16(26,!0),u=i.getUint16(28,!0),p=i.getUint32(30,!0);if(s<40||f!==1||![1,4,8,16,24,32].includes(u)||p>3||!(c>0&&c<=2e4&&l>0&&l<=2e4)||o<a||o>t.length-r||o>16*1024*1024||a<54||a>=o)continue;return{mime:"image/bmp",bytes:t.subarray(r,r+o),width:c,height:l,format:"bmp"}}return null}function Ec(t){if(!t||t.length<16)throw new Error("DWG 文件内容不完整，文件可能已损坏。");let e=String.fromCharCode(t[0],t[1],t[2],t[3],t[4],t[5]);if(!/^AC10\d\d$/.test(e))throw new Error("不是有效的 AutoCAD DWG 文件，或文件已损坏。");let n=Math.min(t.length,8*1024*1024),r=Zh(t,n);if(r)return r;let i=e0(t,n);if(i)return i;let o=t0(t,n);if(o)return o;throw new Error("DWG 为 AutoCAD 专有二进制格式，当前未在该文件中检测到内嵌预览图（PNG / JPEG / BMP），无法在线解析矢量图元。请在 CAD 中另存为 DXF 后预览，或下载后使用 CAD 软件打开。")}function n0(t){return new Promise((e,n)=>{let r=new Image;r.onload=()=>e(r),r.onerror=()=>n(new Error("DWG 内嵌预览图无法解码，文件可能已损坏。请下载后使用 CAD 软件打开。")),r.src=t,setTimeout(()=>{!r.complete||!r.naturalWidth||e(r)},0)})}async function Sc({bytes:t,container:e,fileName:n}){let r=Ec(t),i=URL.createObjectURL(new Blob([r.bytes],{type:r.mime})),o;try{o=await n0(i)}catch(l){throw URL.revokeObjectURL(i),l}let a=o.naturalWidth||r.width,s=o.naturalHeight||r.height;o.className="ap-image ap-dwg-preview",o.alt=n?`${n} 内嵌预览图`:"DWG 内嵌预览图";let c=x("div",{class:"ap-viewer ap-dwg-viewer"},x("div",{class:"ap-viewer-notice"},`已提取 DWG 内嵌预览图（${a} × ${s} 像素，${r.format.toUpperCase()}）。DWG 为 AutoCAD 专有二进制格式，当前不解析矢量图元；完整图纸请下载后使用 CAD 软件打开，或另存为 DXF 后预览。`),x("div",{class:"ap-image-scroll ap-dwg-scroll"},o));return e.appendChild(c),{destroy(){URL.revokeObjectURL(i)}}}async function Ic(t){let{format:e}=t;switch(e?.renderer){case"pdf":return $n(t);case"docx":return _o(t);case"sheet":return Oo(t);case"pptx":return Uo(t);case"text":return $o(t);case"image":return Ho(t);case"unsupported":return Wo(t);case"legacy-doc":return Xa(t);case"legacy-ppt":return Za(t);case"rtf":return es(t);case"code":return rs(t);case"psd":return as(t);case"ai":return ss(t);case"dxf":return ms(t);case"archive":return Ac(t);case"eps":return Cc(t);case"dwg":return Sc(t);default:throw new Error("暂不支持预览此格式，请下载后查看。")}}var ze=class extends Error{constructor(e,n={}){super(e),this.name="AttachmentFetchError",n.cause&&(this.cause=n.cause)}},Nt=class extends Error{constructor(e,n=""){super(`HTTP ${e}${n?` ${n}`:""}`),this.name="HttpError",this.status=Number(e)||0,this.statusText=n}};function lt(){let t=new Error("已取消");return t.name="AbortError",t}function Vt(t){return!!t&&(t.name==="AbortError"||t.code===20)}function r0(){try{if(typeof GM_xmlhttpRequest=="function")return GM_xmlhttpRequest}catch{}try{if(typeof GM<"u"&&GM&&typeof GM.xmlHttpRequest=="function")return GM.xmlHttpRequest}catch{}return null}function i0(t){let e={};return t&&String(t).trim().split(/[\r\n]+/).forEach(n=>{let r=n.indexOf(":");if(r<=0)return;let i=n.slice(0,r).trim().toLowerCase(),o=n.slice(r+1).trim();i in e||(e[i]=o)}),e}async function kc(t,{signal:e,onProgress:n}){let r;try{r=await fetch(t,{method:"GET",credentials:t.startsWith("blob:")||t.startsWith("data:")?"omit":"include",redirect:"follow",cache:"no-store",signal:e})}catch(f){throw Vt(f)||e?.aborted?lt():new ze("网络请求失败，可能是附件地址无法访问，或跨域请求被浏览器拦截。",{cause:f})}if(!r.ok)throw new Nt(r.status,r.statusText||"");let i=r.headers.get("content-type")||"",o=r.headers.get("content-disposition")||"",a=(r.headers.get("content-encoding")||"").trim().toLowerCase(),c=!!a&&a!=="identity"?0:Number(r.headers.get("content-length"))||0,l;if(r.body&&typeof r.body.getReader=="function"){let f=r.body.getReader(),u=[],p=0;n?.({loaded:0,total:c,ratio:c?0:null});try{for(;;){let{done:h,value:m}=await f.read();if(h)break;if(e?.aborted){try{await f.cancel()}catch{}throw lt()}m&&(u.push(m),p+=m.byteLength,n?.({loaded:p,total:c,ratio:c?Math.min(1,p/c):null}))}}catch(h){try{await f.cancel()}catch{}throw Vt(h)||e?.aborted?lt():new ze("读取附件内容时网络中断，请重试。",{cause:h})}l=new Blob(u,{type:i||"application/octet-stream"})}else{try{l=await r.blob()}catch(f){throw Vt(f)||e?.aborted?lt():new ze("读取附件内容失败，请重试。",{cause:f})}n?.({loaded:l.size,total:c||l.size,ratio:1})}return{blob:l,contentType:i||l.type||"",contentDisposition:o,contentLength:c||l.size||0,finalUrl:r.url||t,via:"fetch"}}function o0(t,e,{signal:n,onProgress:r}){return new Promise((i,o)=>{let a=!1,s=null,c=()=>{n&&n.removeEventListener("abort",f)},l=(u,p)=>{a||(a=!0,c(),u(p))},f=()=>{try{s?.abort?.()}catch{}l(o,lt())};if(n?.aborted){o(lt());return}n&&n.addEventListener("abort",f,{once:!0});try{s=t({method:"GET",url:e,responseType:"blob",timeout:18e4,anonymous:!1,withCredentials:!0,headers:{Referer:location.href},onprogress(u){if(a)return;let p=Number(u?.loaded)||0,h=Number(u?.total)||0;r?.({loaded:p,total:h,ratio:h>0?Math.min(1,p/h):null})},onload(u){if(a)return;let p=Number(u?.status)||0;if(p<200||p>=300){l(o,new Nt(p,u?.statusText||""));return}let h=i0(u?.responseHeaders),m=h["content-type"]||"",d=(h["content-encoding"]||"").trim().toLowerCase(),A=!!d&&d!=="identity",y=u?.response;try{y instanceof Blob?!y.type&&m&&(y=new Blob([y],{type:m})):y=new Blob([y??new ArrayBuffer(0)],{type:m||"application/octet-stream"})}catch(w){l(o,new ze("附件响应内容无法读取，请重试。",{cause:w}));return}let C=A?y.size:Number(h["content-length"])||y.size||0;l(i,{blob:y,contentType:m||y.type||"",contentDisposition:h["content-disposition"]||"",contentLength:C,finalUrl:u?.finalUrl||e,via:"gm"})},onerror(){l(o,new ze("网络请求失败，可能是附件地址无法访问、需要登录，或跨域请求被拦截。"))},ontimeout(){l(o,new ze("获取附件超时，请重试或在新标签页中打开原链接。"))},onabort(){l(o,lt())}})}catch(u){l(o,new ze(`无法发起附件请求：${u?.message||u}`,{cause:u}))}})}async function vc(t,{signal:e,onProgress:n}={}){if(e?.aborted)throw lt();let r;try{r=new URL(t,location.href)}catch{throw new ze("附件地址无效。")}if(n?.({loaded:0,total:0,ratio:null}),r.protocol==="blob:"||r.protocol==="data:")return kc(r.href,{signal:e,onProgress:n});let i=r0(),o=r.origin===location.origin,a=[],s=o||!i?["native","gm"]:["gm","native"],c=async p=>{if(!p?.blob)return!1;let h=String(p.contentType||p.blob.type||"").split(";")[0].trim().toLowerCase();if(h==="text/html"||h==="application/xhtml+xml")return!0;try{let m=(await p.blob.slice(0,512).text()).replace(/^\uFEFF/,"");return/^\s*<(?:!doctype\s+html|html|head|body)[\s>]/i.test(m)}catch{return!1}},l=null;for(let p of s){if(p==="gm"&&!i)continue;let h=null;try{h=p==="gm"?await o0(i,r.href,{signal:e,onProgress:n}):await kc(r.href,{signal:e,onProgress:n})}catch(m){if(Vt(m)||e?.aborted)throw lt();if(a.push(m),m instanceof Nt&&m.status!==401&&m.status!==403)break;continue}if(h){if(await c(h)){l||(l=h);continue}return h}}if(l)return l;if(e?.aborted)throw lt();let u=a.find(p=>p instanceof Nt)||a[0]||new ze("无法获取附件文件，请重试。");throw a.length>1&&(u.attempts=a.map(br)),u}function br(t){if(!t)return"获取附件失败，请重试。";if(t instanceof Nt||t?.name==="HttpError"){let e=Number(t.status)||0;return e===401||e===403?`服务器拒绝访问（HTTP ${e}），附件需要登录或相应权限。请先在新标签页打开原链接完成登录，再回到这里点击“重试”。`:e===404||e===410?`附件不存在或已被移除（HTTP ${e}），链接可能已经失效。`:e>=500?`附件服务器暂时不可用（HTTP ${e}），请稍后重试。`:e>0?`获取附件失败（HTTP ${e}），链接可能已失效或无权访问。`:"获取附件失败，服务器没有返回有效响应。"}return t instanceof ze||t?.name==="AttachmentFetchError"?t.message:"获取附件失败，可能是网络异常或跨域请求被拦截，请重试。"}var yr={docx:"word",docm:"word",dotx:"word",dotm:"word",xlsx:"sheet",xlsm:"sheet",xlsb:"sheet",xltx:"sheet",xltm:"sheet",pptx:"ppt",pptm:"ppt",ppsx:"ppt",ppsm:"ppt",potx:"ppt",potm:"ppt"},Fc={wps:"docx",wpt:"docx",et:"xlsx",ett:"xlsx",dps:"pptx",dpt:"pptx"},Pc=new Set(["doc","dot","wps","wpt","xls","xlt","et","ett","ppt","pps","pot","dps","dpt"]),a0=new Set(["pdf","xlsb","xlsx","xlsm","xltx","xltm","docx","docm","dotx","dotm","pptx","pptm","ppsx","ppsm","potx","potm","png","jpg","jpeg","gif","webp","bmp","avif","psd","psb","ai","eps","dxf","dwg","dwf","zip","rar","7z","tar","gz","tgz","bz2","xz"]);function Bc(t){return String(t||"").split(";")[0].trim().toLowerCase()}function et(t,e,n=0){if(t.length<n+e.length)return!1;for(let r=0;r<e.length;r+=1)if(t[n+r]!==e[r])return!1;return!0}function s0(t){let e=Math.min(t.length-5,1024);for(let n=0;n<=e;n+=1)if(t[n]===37&&t[n+1]===80&&t[n+2]===68&&t[n+3]===70&&t[n+4]===45)return n;return-1}function c0(t){if(et(t,[137,80,78,71,13,10,26,10]))return"png";if(et(t,[255,216,255]))return"jpg";let e=(n,r)=>{let i="";for(let o=n;o<Math.min(t.length,n+r);o+=1)i+=String.fromCharCode(t[o]);return i};return e(0,6)==="GIF87a"||e(0,6)==="GIF89a"?"gif":e(0,4)==="RIFF"&&e(8,4)==="WEBP"?"webp":et(t,[66,77])?"bmp":e(4,8)==="ftypavif"||e(4,8)==="ftypavis"?"avif":""}function l0(t){let e=Bc(t),n={"application/pdf":"pdf","application/msword":"doc","application/vnd.ms-word":"doc","application/vnd.ms-excel":"xls","application/vnd.ms-powerpoint":"ppt","application/vnd.openxmlformats-officedocument.wordprocessingml.document":"docx","application/vnd.ms-word.document.macroenabled.12":"docm","application/vnd.openxmlformats-officedocument.wordprocessingml.template":"dotx","application/vnd.ms-word.template.macroenabled.12":"dotm","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":"xlsx","application/vnd.ms-excel.sheet.macroenabled.12":"xlsm","application/vnd.ms-excel.sheet.binary.macroenabled.12":"xlsb","application/vnd.openxmlformats-officedocument.spreadsheetml.template":"xltx","application/vnd.ms-excel.template.macroenabled.12":"xltm","application/vnd.openxmlformats-officedocument.presentationml.presentation":"pptx","application/vnd.ms-powerpoint.presentation.macroenabled.12":"pptm","application/vnd.openxmlformats-officedocument.presentationml.slideshow":"ppsx","application/vnd.ms-powerpoint.slideshow.macroenabled.12":"ppsm","application/vnd.openxmlformats-officedocument.presentationml.template":"potx","application/vnd.ms-powerpoint.template.macroenabled.12":"potm","text/csv":"csv","application/csv":"csv","text/tab-separated-values":"tsv","text/markdown":"md","text/x-markdown":"md","application/json":"json","text/json":"json","application/xml":"xml","text/xml":"xml","application/rtf":"rtf","text/rtf":"rtf","image/png":"png","image/jpeg":"jpg","image/jpg":"jpg","image/gif":"gif","image/webp":"webp","image/bmp":"bmp","image/svg+xml":"svg","image/avif":"avif","text/html":"html","application/xhtml+xml":"html","text/css":"css","text/javascript":"js","application/javascript":"js","application/x-javascript":"js","application/ecmascript":"js","text/x-python":"py","application/x-python-code":"py","text/yaml":"yaml","application/yaml":"yaml","application/x-yaml":"yaml","application/toml":"toml","text/x-java-source":"java","text/x-c":"cpp","text/x-c++":"cpp","text/x-go":"go","text/x-rust":"rs","text/x-shellscript":"sh","application/x-sh":"sh","application/sql":"sql","application/graphql":"graphql","image/vnd.adobe.photoshop":"psd","image/x-photoshop":"psd","application/illustrator":"ai","application/postscript":"eps","application/dxf":"dxf","image/vnd.dxf":"dxf","image/x-dxf":"dxf","image/vnd.dwg":"dwg","image/vnd.dwf":"dwf","application/zip":"zip","application/x-zip-compressed":"zip","application/x-rar-compressed":"rar","application/vnd.rar":"rar","application/x-rar":"rar","application/x-7z-compressed":"7z","application/x-tar":"tar","application/gzip":"gz","application/x-gzip":"gz","application/x-gtar":"tgz","application/x-compressed-tar":"tgz","application/x-bzip2":"bz2","application/x-xz":"xz"};return n[e]?n[e]:e.endsWith("+json")?"json":e.endsWith("+xml")?"xml":e.startsWith("text/")?"txt":""}async function f0(t){if(t.size<22)return[];let e=Math.min(t.size,66560),n=new Uint8Array(await t.slice(t.size-e).arrayBuffer()),r=new DataView(n.buffer,n.byteOffset,n.byteLength),i=-1;for(let p=n.length-22;p>=0;p-=1)if(n[p]===80&&n[p+1]===75&&n[p+2]===5&&n[p+3]===6){let h=r.getUint16(p+20,!0);if(p+22+h<=n.length){i=p;break}}if(i<0)return[];let o=r.getUint16(i+10,!0),a=r.getUint32(i+12,!0),s=r.getUint32(i+16,!0);if(o===65535||a===4294967295||s===4294967295)try{let p=i-20;if(p>=0&&r.getUint32(p,!0)===117853008){let h=Number(r.getBigUint64(p+8,!0));if(Number.isSafeInteger(h)&&h>=0&&h+56<=t.size){let m=new Uint8Array(await t.slice(h,h+56).arrayBuffer()),d=new DataView(m.buffer,m.byteOffset,m.byteLength);d.getUint32(0,!0)===101075792&&(o=Number(d.getBigUint64(32,!0)),a=Number(d.getBigUint64(40,!0)),s=Number(d.getBigUint64(48,!0)))}}}catch{return[]}if(!Number.isFinite(s)||!Number.isFinite(a)||a<=0||s<0||s+a>t.size)return[];if(a>16*1024*1024||o>25e4)return[];let c=new Uint8Array(await t.slice(s,s+a).arrayBuffer()),l=new TextDecoder("utf-8"),f=[],u=0;for(;u+46<=c.length&&(c[u]|c[u+1]<<8|c[u+2]<<16|c[u+3]<<24)>>>0===33639248;){let h=c[u+28]|c[u+29]<<8,m=c[u+30]|c[u+31]<<8,d=c[u+32]|c[u+33]<<8;if(u+46+h>c.length)break;let A=l.decode(c.subarray(u+46,u+46+h));A=A.replace(/\\/g,"/").replace(/^\/+/,"").toLowerCase(),f.push(A),u+=46+h+m+d}return f}async function p0(t){let e;try{e=await f0(t)}catch{return""}if(!e||!e.length)return"";let n=new Set(e);if(n.has("word/document.xml"))return"docx";if(n.has("ppt/presentation.xml"))return"pptx";if(n.has("xl/workbook.bin"))return"xlsb";if(n.has("xl/workbook.xml"))return"xlsx";for(let r of n){if(/^word\/[^/]*document\.xml$/.test(r))return"docx";if(/^ppt\/[^/]*presentation\.xml$/.test(r))return"pptx";if(/^xl\/[^/]*workbook\.bin$/.test(r))return"xlsb";if(/^xl\/[^/]*workbook\.xml$/.test(r))return"xlsx"}return""}async function u0(t){try{let e=Math.min(t.size,184320),n=await t.slice(0,e).arrayBuffer(),r=new Uint8Array(n),i=new TextDecoder("latin1").decode(r);if(i.includes("EncryptedPackage")||i.includes("EncryptionInfo"))return"encrypted";let o=new TextDecoder("utf-16le").decode(r);if(o.includes("EncryptedPackage")||o.includes("EncryptionInfo"))return"encrypted";if(o.includes("WordDocument"))return"doc";if(o.includes("PowerPoint Document"))return"ppt";if(o.includes("Workbook")||o.includes("Book"))return"xls"}catch{}return""}function Ui(t){return yr[t]?yr[t]:["doc","dot","wps","wpt"].includes(t)?"word":["xls","xlt","et","ett"].includes(t)?"sheet":["ppt","pps","pot","dps","dpt"].includes(t)?"ppt":""}async function Tc(t,e,n){let r=Bc(n||t.type||""),i=l0(r),o=e&&bt(e)?String(e).toLowerCase():"",a=!!(o||bt(i)),s=o||(bt(i)?i:"txt"),c=ie[s],l=await t.slice(0,Math.min(t.size,4096)).arrayBuffer(),f=new Uint8Array(l),u=new TextDecoder("latin1").decode(f).replace(/^\uFEFF/,""),p=(I,S,P,v={})=>({ext:I,format:S||ie[I]||c,confident:P,htmlError:!1,encrypted:!1,contentType:r,...v}),h=(I,S,P)=>p(I,ie[I]||c,S,P),m=s0(f);if(m>=0&&(m<=32||s==="pdf"||s==="ai"||r==="application/pdf"))return s==="ai"||i==="ai"?p("ai",ie.ai,!0):p("pdf",ie.pdf,!0);let d=c0(f);if(d)return p(d,ie[d],!0);if(/^\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(u.slice(0,2048))&&(s==="svg"||r==="image/svg+xml"||c.image))return p("svg",ie.svg,!0);if(et(f,[56,66,80,83])){let I=f.length>=6?f[4]<<8|f[5]:1,S=s==="psb"||s!=="psd"&&I===2?"psb":"psd";return p(S,ie[S],!0)}if(f.length>=6&&et(f,[82,97,114,33,26,7]))return p("rar",ie.rar,!0);if(et(f,[55,122,188,175,39,28]))return p("7z",ie["7z"],!0);if(f.length>=2&&f[0]===31&&f[1]===139){let I=o==="tgz"?"tgz":"gz";return p(I,ie[I],!0)}if(f.length>=4&&et(f,[66,90,104])&&f[3]>=49&&f[3]<=57)return p("bz2",ie.bz2,!0);if(et(f,[253,55,122,88,90,0]))return p("xz",ie.xz,!0);if(f.length>=263&&u.slice(257,262)==="ustar")return p("tar",ie.tar,!0);if(o==="tar")return p("tar",ie.tar,!1);let A=u.trimStart().slice(0,1024),y=/^<(?:!doctype\s+html|html|head|body)[\s>]/i.test(A)||r==="text/html"||r==="application/xhtml+xml",C=(s==="xls"||s==="xlt")&&/<table[\s>]/i.test(u)&&/urn:schemas-microsoft-com:office/i.test(u);if(y&&!C&&!(o==="html"||o==="htm"))return{ext:s,format:c,confident:!1,htmlError:!0,contentType:r};let k=/^0\s*[\r\n]+SECTION\s*[\r\n]+2\s*[\r\n]+[A-Z0-9_]+/i.test(u.trimStart());if(o==="dxf"||k&&/(?:ACADVER|ENTITIES|HEADER|AC10\d\d)/i.test(u))return p("dxf",ie.dxf,!0);if(o==="ai")return p("ai",ie.ai,!1);if(o==="eps")return p("eps",ie.eps,!1);if(o==="dwg"||o==="dwf")return p(o,ie[o],!1);if(et(f,[208,207,17,224,161,177,26,225])){let I=await u0(t);if(I==="encrypted")return p(s,c,!1,{encrypted:!0});if(Pc.has(s))return h(s,!0);if(I==="doc")return h("doc",!0);if(I==="ppt")return h("ppt",!0);if(I==="xls")return h("xls",!0);if(i&&["doc","xls","ppt"].includes(i))return h(i,!0);let S=Ui(s);return h(S==="word"?"doc":S==="sheet"?"xls":S==="ppt"?"ppt":s,!1)}if(et(f,[80,75,3,4])||et(f,[80,75,5,6])||et(f,[80,75,7,8])){let I=await p0(t);return Fc[s]?I?p(s,ie[I]||c,!0):p(s,c,!1):yr[s]?I==="xlsb"?s==="xlsb"?p("xlsb",ie.xlsb,!0):p("xlsb",ie.xlsb,!0):I&&Ui(I)!==Ui(s)?p(I,ie[I],!0):p(s,c,!0):I?p(I,ie[I],!0):i&&(yr[i]||Fc[i])?p(i,ie[i],!0):s==="ofd"?p("ofd",ie.ofd,!1):c.kind==="archive"||i==="zip"||s==="zip"||!a?p("zip",ie.zip,!0):p(s,c,!1)}return/^\s*\{\\rtf/i.test(u)?p("rtf",ie.rtf,!0):c.kind==="archive"?p(s,c,!1):s==="ofd"?p("ofd",ie.ofd,!1):c.kind==="text"||c.kind==="code"||c.kind==="csv"?p(s,c,i===s):s==="rtf"||s==="svg"||c.kind==="legacy"||s==="pdf"||a0.has(s)||Pc.has(s)?p(s,c,!1):i?p(i,ie[i]||c,!1):p(s,c,!1)}function wr(t,e){let n=URL.createObjectURL(t),r=document.createElement("a");r.href=n,r.download=e,r.rel="noopener",r.setAttribute("data-ap-ignore",""),r.style.display="none",r.addEventListener("click",o=>o.stopPropagation()),(document.body||document.documentElement).appendChild(r),r.click(),setTimeout(()=>{try{r.remove()}catch{}},1500),setTimeout(()=>{try{URL.revokeObjectURL(n)}catch{}},6e4)}var $i=`:host {
  all: initial;
}

.set-root {
  --st-ink: #0f172a;
  --st-ink2: #334155;
  --st-muted: #64748b;
  --st-faint: #94a3b8;
  --st-line: #e2e8f0;
  --st-line-strong: #cbd5e1;
  --st-surface: #ffffff;
  --st-soft: #f8fafc;
  --st-canvas: #f1f5f9;
  --st-accent: #2563eb;
  --st-accent-hover: #1d4ed8;
  --st-accent-soft: #eff6ff;
  --st-danger: #dc2626;
  --st-font: "Inter", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif;
  --st-mono: ui-monospace, "SFMono-Regular", "Cascadia Mono", Consolas, "Liberation Mono", Menlo, monospace;

  position: fixed;
  inset: 0;
  z-index: 2147483647;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--st-font);
  font-size: 14px;
  font-weight: 400;
  line-height: 1.5;
  color: var(--st-ink);
  letter-spacing: normal;
  text-align: left;
  direction: ltr;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  pointer-events: auto;
}

.set-root *,
.set-root *::before,
.set-root *::after {
  box-sizing: border-box;
}

.set-root [hidden] {
  display: none !important;
}

.set-root button,
.set-root input,
.set-root textarea {
  font-family: inherit;
}

.set-root button {
  -webkit-tap-highlight-color: transparent;
}

.set-root button:focus-visible,
.set-root input:focus-visible,
.set-root textarea:focus-visible {
  outline: 2px solid var(--st-accent);
  outline-offset: 2px;
}

/* ---------- Overlay & dialog ---------- */

.set-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(9, 15, 28, 0.56);
  -webkit-backdrop-filter: blur(5px) saturate(115%);
  backdrop-filter: blur(5px) saturate(115%);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.set-root.set-visible .set-backdrop {
  opacity: 1;
}

.set-dialog {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(960px, calc(100vw - 36px));
  height: min(700px, calc(100vh - 36px));
  max-width: 100vw;
  max-height: 100vh;
  background: var(--st-surface);
  border-radius: 20px;
  box-shadow:
    0 34px 96px -18px rgba(8, 15, 32, 0.58),
    0 12px 32px -12px rgba(8, 15, 32, 0.32),
    0 0 0 1px rgba(255, 255, 255, 0.45) inset;
  overflow: hidden;
  opacity: 0;
  transform: translateY(14px) scale(0.985);
  transition:
    opacity 0.2s ease,
    transform 0.26s cubic-bezier(0.22, 0.85, 0.3, 1);
}

.set-root.set-visible .set-dialog {
  opacity: 1;
  transform: none;
}

.set-dialog:focus {
  outline: none;
}

/* ---------- Header ---------- */

.set-header {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 76px;
  padding: 14px 18px 14px 20px;
  background: linear-gradient(180deg, #ffffff, #fbfcff);
  border-bottom: 1px solid var(--st-line);
  position: relative;
  z-index: 3;
}

.set-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.set-brand-mark {
  flex: 0 0 auto;
  width: 42px;
  height: 42px;
  border-radius: 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: linear-gradient(145deg, #3b82f6, #1d4ed8 55%, #4338ca);
  box-shadow:
    0 10px 20px -8px rgba(37, 99, 235, 0.65),
    inset 0 1px 0 rgba(255, 255, 255, 0.35);
}

.set-brand-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.set-brand-eyebrow {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.11em;
  color: var(--st-faint);
  line-height: 1.4;
}

.set-title {
  margin: 1px 0 0;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.35;
  color: var(--st-ink);
}

.set-header-side {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 10px;
}

.set-save-state {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  background: #f1f5f9;
  color: var(--st-muted);
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  transition: background 0.2s ease, color 0.2s ease;
}

.set-save-dot {
  flex: 0 0 auto;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.14);
}

.set-save-state.is-flash {
  background: #ecfdf5;
  color: #15803d;
}

.set-save-state.is-flash .set-save-dot {
  background: #16a34a;
}

.set-icon-close {
  width: 34px;
  height: 34px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--st-line);
  border-radius: 10px;
  background: #fff;
  color: var(--st-muted);
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.1s ease;
}

.set-icon-close:hover {
  background: #fef2f2;
  border-color: #fecaca;
  color: var(--st-danger);
}

.set-icon-close:active {
  transform: scale(0.95);
}

/* ---------- Shell / navigation ---------- */

.set-shell {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
}

.set-nav {
  flex: 0 0 204px;
  width: 204px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 12px 12px;
  background: linear-gradient(180deg, #f8fafc, #f1f5f9);
  border-right: 1px solid var(--st-line);
}

.set-nav-item {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 11px;
  border: 1px solid transparent;
  border-radius: 12px;
  background: transparent;
  color: var(--st-muted);
  text-align: left;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}

.set-nav-item:hover {
  background: rgba(255, 255, 255, 0.85);
  color: var(--st-ink);
}

.set-nav-item.is-active {
  background: #fff;
  border-color: #dbe4f0;
  color: var(--st-accent);
  box-shadow: 0 4px 12px -8px rgba(15, 23, 42, 0.28);
}

.set-nav-icon {
  flex: 0 0 auto;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #e9eef5;
  color: #64748b;
  transition: background 0.15s ease, color 0.15s ease;
}

.set-nav-item.is-active .set-nav-icon {
  background: var(--st-accent-soft);
  color: var(--st-accent);
}

.set-nav-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.set-nav-title {
  font-size: 13.5px;
  font-weight: 650;
  line-height: 1.4;
  color: var(--st-ink2);
}

.set-nav-item.is-active .set-nav-title {
  color: var(--st-accent);
}

.set-nav-desc {
  font-size: 11px;
  line-height: 1.4;
  color: var(--st-faint);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.set-nav-meta {
  margin-top: auto;
  padding: 10px 8px 2px;
  border-top: 1px solid #e5eaf1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 11px;
  line-height: 1.5;
  color: var(--st-faint);
}

.set-nav-meta strong {
  font-weight: 600;
  color: var(--st-muted);
}

/* ---------- Main / panels ---------- */

.set-main {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
  padding: 22px 24px 30px;
  background: #fff;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}

.set-main::-webkit-scrollbar {
  width: 10px;
}

.set-main::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 999px;
  border: 3px solid transparent;
  background-clip: content-box;
}

.set-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  animation: set-fade 0.18s ease;
}

.set-panel[hidden] {
  display: none !important;
}

.set-panel-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.set-panel-title {
  margin: 0;
  font-size: 19px;
  font-weight: 700;
  line-height: 1.35;
  color: var(--st-ink);
}

.set-panel-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--st-muted);
}

/* ---------- Cards & shared text ---------- */

.set-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px 18px;
  border: 1px solid var(--st-line);
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
}

.set-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.set-card-title {
  font-size: 14.5px;
  font-weight: 650;
  line-height: 1.4;
  color: var(--st-ink);
}

.set-card-desc {
  margin: 2px 0 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--st-muted);
}

.set-item-title {
  font-size: 13.5px;
  font-weight: 650;
  line-height: 1.45;
  color: var(--st-ink);
}

.set-item-desc {
  margin-top: 2px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--st-muted);
}

.set-section-label {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  font-weight: 700;
  color: var(--st-muted);
  line-height: 1.4;
}

.set-hint {
  font-size: 11.5px;
  line-height: 1.65;
  color: var(--st-faint);
}

.set-banner {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid #fde68a;
  border-radius: 11px;
  background: #fffbeb;
  color: #92400e;
  font-size: 12px;
  line-height: 1.6;
}

.set-banner.is-info {
  border-color: #bfdbfe;
  background: #eff6ff;
  color: #1d4ed8;
}

.set-banner svg {
  flex: 0 0 auto;
  margin-top: 2px;
}

/* ---------- Toggle switch ---------- */

.set-switch {
  position: relative;
  flex: 0 0 auto;
  width: 44px;
  height: 26px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: #cbd5e1;
  cursor: pointer;
  transition: background 0.18s ease;
}

.set-switch-thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 2px 5px rgba(15, 23, 42, 0.3);
  transition: transform 0.18s ease;
}

.set-switch[aria-checked="true"] {
  background: var(--st-accent);
}

.set-switch[aria-checked="true"] .set-switch-thumb {
  transform: translateX(18px);
}

.set-switch[aria-checked="mixed"] {
  background: #93c5fd;
}

.set-switch[aria-checked="mixed"] .set-switch-thumb {
  transform: translateX(9px);
}

.set-switch.is-compact {
  width: 38px;
  height: 22px;
}

.set-switch.is-compact .set-switch-thumb {
  width: 16px;
  height: 16px;
}

.set-switch.is-compact[aria-checked="true"] .set-switch-thumb {
  transform: translateX(16px);
}

.set-switch.is-compact[aria-checked="mixed"] .set-switch-thumb {
  transform: translateX(8px);
}

.set-switch:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* ---------- Toggle rows ---------- */

.set-toggle-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

.set-toggle-icon {
  flex: 0 0 auto;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #2563eb;
  background: linear-gradient(145deg, #eff6ff, #dbeafe);
  border: 1px solid #bfdbfe;
}

.set-toggle-copy {
  flex: 1 1 auto;
  min-width: 0;
}

.set-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
}

.set-row + .set-row {
  padding-top: 14px;
  border-top: 1px solid #eef2f6;
}

.set-row-copy {
  flex: 1 1 auto;
  min-width: 0;
}

.set-row-control {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 1px;
}

/* ---------- Choice cards ---------- */

.set-choice-grid {
  display: grid;
  gap: 10px;
}

.set-choice-grid.cols-3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.set-choice-grid.cols-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.set-choice {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px;
  border: 1px solid var(--st-line);
  border-radius: 13px;
  background: #fff;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}

.set-choice:hover {
  border-color: #bfcee2;
  background: #fbfdff;
}

.set-choice[aria-checked="true"] {
  border-color: var(--st-accent);
  background: linear-gradient(180deg, #f7faff, #eff6ff);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.11);
}

.set-choice-icon {
  flex: 0 0 auto;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #f1f5f9;
  color: #64748b;
  transition: background 0.15s ease, color 0.15s ease;
}

.set-choice[aria-checked="true"] .set-choice-icon {
  background: #dbeafe;
  color: var(--st-accent);
}

.set-choice-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-right: 18px;
}

.set-choice-title {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 13px;
  font-weight: 650;
  line-height: 1.4;
  color: var(--st-ink);
}

.set-choice-desc {
  font-size: 11.5px;
  line-height: 1.5;
  color: var(--st-muted);
}

.set-badge {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background: #e0e7ff;
  color: #4338ca;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
}

.set-radio-mark {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1.5px solid #cbd5e1;
  background: #fff;
  color: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.set-choice[aria-checked="true"] .set-radio-mark {
  border-color: var(--st-accent);
  background: var(--st-accent);
  color: #fff;
}

/* ---------- Domain controls ---------- */

.set-host-status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  max-width: 100%;
  padding: 5px 10px;
  border: 1px solid #bbf7d0;
  border-radius: 999px;
  background: #ecfdf5;
  color: #15803d;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.4;
}

.set-host-status::before {
  content: "";
  flex: 0 0 auto;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.set-host-status.is-off {
  border-color: #e2e8f0;
  background: #f1f5f9;
  color: #64748b;
}

.set-domain-editor {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px dashed var(--st-line);
}

.set-field-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.set-quick-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.set-quick-label {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--st-faint);
  margin-right: 2px;
}

.set-quick-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  height: 28px;
  padding: 0 9px;
  border: 1px solid #dbe4f0;
  border-radius: 8px;
  background: #f8fafc;
  color: var(--st-accent);
  font-size: 11.5px;
  font-weight: 650;
  line-height: 1;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.set-quick-btn:hover {
  background: var(--st-accent-soft);
  border-color: #bfdbfe;
  color: var(--st-accent-hover);
}

.set-quick-btn span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.set-field-label {
  font-size: 12.5px;
  font-weight: 650;
  color: var(--st-ink2);
}

.set-count {
  font-size: 11.5px;
  color: var(--st-muted);
  font-variant-numeric: tabular-nums;
}

.set-domain-input-row {
  display: flex;
  gap: 8px;
}

.set-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 38px;
  padding: 0 12px;
  border: 1px solid var(--st-line-strong);
  border-radius: 10px;
  background: #fff;
  color: var(--st-ink);
  font-size: 13px;
  line-height: 1;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.set-input::placeholder {
  color: var(--st-faint);
}

.set-input:focus {
  border-color: var(--st-accent);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.set-domain-input {
  height: 38px;
  min-height: 38px;
  max-height: 112px;
  padding: 8px 12px;
  line-height: 1.45;
  resize: none;
  overflow-y: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.set-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.set-domain-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  min-height: 30px;
  padding: 4px 5px 4px 10px;
  border: 1px solid #dbe4f0;
  border-radius: 999px;
  background: #f8fafc;
  color: var(--st-ink2);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.3;
}

.set-domain-text {
  max-width: 250px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.set-domain-remove {
  flex: 0 0 auto;
  width: 20px;
  height: 20px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.set-domain-remove:hover {
  background: #fee2e2;
  color: #dc2626;
}

.set-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 20px 14px;
  border: 1px dashed var(--st-line-strong);
  border-radius: 12px;
  background: var(--st-soft);
  color: var(--st-muted);
  font-size: 12px;
  line-height: 1.6;
  text-align: center;
}

.set-empty svg {
  color: #94a3b8;
}

/* ---------- Buttons ---------- */

.set-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 36px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-radius: 10px;
  font-size: 12.5px;
  font-weight: 650;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease, transform 0.1s ease, filter 0.15s ease;
}

.set-btn:active {
  transform: scale(0.98);
}

.set-btn-primary {
  background: linear-gradient(180deg, #2f6bf6, #1f56e0);
  color: #fff;
  box-shadow: 0 8px 16px -9px rgba(37, 99, 235, 0.65);
}

.set-btn-primary:hover {
  filter: brightness(1.06);
}

.set-btn-secondary {
  background: #fff;
  border-color: var(--st-line-strong);
  color: var(--st-ink2);
}

.set-btn-secondary:hover {
  background: var(--st-soft);
  border-color: #aebdd0;
  color: var(--st-ink);
}

.set-btn-ghost {
  background: transparent;
  color: var(--st-muted);
}

.set-btn-ghost:hover {
  background: #f1f5f9;
  color: var(--st-ink);
}

.set-btn-danger {
  background: #fff;
  border-color: #fecaca;
  color: #b91c1c;
}

.set-btn-danger:hover {
  background: #fef2f2;
  border-color: #fca5a5;
}

.set-btn-danger.is-armed {
  background: #dc2626;
  border-color: #dc2626;
  color: #fff;
  box-shadow: 0 8px 16px -9px rgba(220, 38, 38, 0.6);
}

.set-btn-danger.is-armed:hover {
  background: #b91c1c;
  border-color: #b91c1c;
  color: #fff;
}

.set-btn-sm {
  min-height: 30px;
  padding: 0 10px;
  border-radius: 8px;
  font-size: 11.5px;
}

/* ---------- Formats panel ---------- */

.set-format-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  padding: 14px 16px;
  border: 1px solid #dbeafe;
  border-radius: 14px;
  background: linear-gradient(135deg, #f8fbff, #eff6ff);
}

.set-format-summary-copy {
  flex: 1 1 240px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.set-format-countline {
  display: flex;
  align-items: baseline;
  gap: 5px;
  font-size: 13px;
  font-weight: 600;
  color: var(--st-ink2);
}

.set-format-countline strong {
  font-size: 21px;
  font-weight: 750;
  line-height: 1;
  color: var(--st-accent);
  font-variant-numeric: tabular-nums;
}

.set-format-countline strong.is-zero {
  color: var(--st-danger);
}

.set-format-meter {
  width: 100%;
  max-width: 320px;
  height: 5px;
  border-radius: 999px;
  background: #dbeafe;
  overflow: hidden;
}

.set-format-meter-fill {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #3b82f6, #2563eb);
  transition: width 0.2s ease;
}

.set-format-summary-desc {
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--st-muted);
}

.set-format-summary-actions {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 6px;
}

.set-groups {
  columns: 2;
  column-gap: 12px;
}

.set-group {
  break-inside: avoid;
  -webkit-column-break-inside: avoid;
  page-break-inside: avoid;
  display: flex;
  flex-direction: column;
  gap: 11px;
  margin: 0 0 12px;
  padding: 14px;
  border: 1px solid var(--st-line);
  border-radius: 15px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
}

.set-group-head {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.set-group-badge {
  flex: 0 0 auto;
  width: 38px;
  height: 38px;
  border-radius: 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.02em;
  line-height: 1;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.28),
    0 5px 12px -6px rgba(15, 23, 42, 0.4);
}

.set-tone-red { background: linear-gradient(145deg, #f45b5b, #c81e1e); }
.set-tone-blue { background: linear-gradient(145deg, #4b8df8, #1d4ed8); }
.set-tone-green { background: linear-gradient(145deg, #2fc46a, #15803d); }
.set-tone-orange { background: linear-gradient(145deg, #fb923c, #dc4c0b); }
.set-tone-slate { background: linear-gradient(145deg, #7c8ba1, #3b4a60); }
.set-tone-violet { background: linear-gradient(145deg, #a78bfa, #6d28d9); }

.set-group-copy {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.set-group-title-row {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}

.set-group-title {
  margin: 0;
  font-size: 13.5px;
  font-weight: 650;
  line-height: 1.4;
  color: var(--st-ink);
}

.set-group-count {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 7px;
  border-radius: 999px;
  background: #f1f5f9;
  color: var(--st-muted);
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.set-group-desc {
  margin: 0;
  font-size: 11px;
  line-height: 1.55;
  color: var(--st-muted);
}

.set-group-switch {
  margin-top: 3px;
}

.set-format-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}

.set-format-chip {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  padding: 7px 8px;
  border: 1px solid var(--st-line);
  border-radius: 10px;
  background: #fff;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.14s ease, background 0.14s ease, box-shadow 0.14s ease;
}

.set-format-chip:hover {
  border-color: #b9c7da;
  background: #fbfdff;
}

.set-format-chip[aria-pressed="true"] {
  border-color: #bfdbfe;
  background: #f5f9ff;
}

.set-format-chip[aria-pressed="true"]:hover {
  border-color: #93c5fd;
}

.set-format-chip[aria-pressed="false"] {
  border-color: #e9eef5;
  background: #f8fafc;
}

.set-check {
  flex: 0 0 auto;
  width: 17px;
  height: 17px;
  border: 1.5px solid #cbd5e1;
  border-radius: 6px;
  background: #fff;
  color: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.set-format-chip[aria-pressed="true"] .set-check {
  background: var(--st-accent);
  border-color: var(--st-accent);
  color: #fff;
}

.set-format-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}

.set-format-ext {
  font-size: 11.5px;
  font-weight: 750;
  line-height: 1.35;
  color: var(--st-ink);
  letter-spacing: 0.01em;
}

.set-format-label {
  font-size: 10px;
  line-height: 1.35;
  color: var(--st-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.set-format-chip[aria-pressed="false"] .set-format-ext,
.set-format-chip[aria-pressed="false"] .set-format-label {
  color: #94a3b8;
}

/* ---------- Behavior panel ---------- */

.set-preset-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.set-preset {
  height: 26px;
  padding: 0 9px;
  border: 1px solid var(--st-line);
  border-radius: 999px;
  background: #fff;
  color: var(--st-muted);
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.set-preset:hover {
  border-color: #bfcee2;
  color: var(--st-ink);
}

.set-preset.is-active {
  border-color: #bfdbfe;
  background: var(--st-accent-soft);
  color: var(--st-accent);
}

.set-size-field {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 7px;
}

.set-size-input {
  flex: 0 0 auto;
  width: 92px;
  padding: 0 10px;
  text-align: right;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  -moz-appearance: textfield;
  appearance: textfield;
}

.set-size-input::-webkit-outer-spin-button,
.set-size-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.set-size-unit {
  font-size: 12px;
  font-weight: 650;
  color: var(--st-muted);
}

/* ---------- Config panel ---------- */

.set-summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 9px;
}

.set-summary-item {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px;
  border: 1px solid #edf1f6;
  border-radius: 11px;
  background: var(--st-soft);
}

.set-summary-label {
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--st-faint);
}

.set-summary-value {
  font-size: 12.5px;
  font-weight: 650;
  line-height: 1.45;
  color: var(--st-ink2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.set-action-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.set-divider {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 11px;
  font-weight: 600;
  color: var(--st-faint);
}

.set-divider::before,
.set-divider::after {
  content: "";
  flex: 1 1 auto;
  height: 1px;
  background: var(--st-line);
}

.set-textarea {
  width: 100%;
  min-height: 118px;
  max-height: 220px;
  resize: vertical;
  padding: 10px 12px;
  border: 1px solid var(--st-line-strong);
  border-radius: 11px;
  background: #fbfdff;
  color: var(--st-ink2);
  font-family: var(--st-mono);
  font-size: 11.5px;
  line-height: 1.65;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}

.set-textarea::placeholder {
  color: var(--st-faint);
}

.set-textarea:focus {
  border-color: var(--st-accent);
  background: #fff;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.set-import-error {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  padding: 9px 11px;
  border: 1px solid #fecaca;
  border-radius: 9px;
  background: #fef2f2;
  color: #b91c1c;
  font-size: 12px;
  line-height: 1.55;
}

.set-import-error svg {
  flex: 0 0 auto;
  margin-top: 2px;
}

.set-danger-card {
  border-color: #fee2e2;
  background: linear-gradient(180deg, #fffdfd, #fff8f8);
}

/* ---------- Toast ---------- */

.set-toast {
  position: absolute;
  left: 50%;
  bottom: 20px;
  z-index: 12;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  max-width: min(520px, calc(100% - 40px));
  padding: 9px 14px;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.94);
  color: #fff;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.45;
  box-shadow: 0 16px 36px -12px rgba(8, 15, 32, 0.6);
  opacity: 0;
  transform: translate(-50%, 10px);
  transition: opacity 0.2s ease, transform 0.2s ease;
  pointer-events: none;
}

.set-toast.is-show {
  opacity: 1;
  transform: translate(-50%, 0);
}

.set-toast-icon {
  flex: 0 0 auto;
  width: 18px;
  height: 18px;
  margin-top: 1px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(74, 222, 128, 0.18);
  color: #4ade80;
}

.set-toast.is-error .set-toast-icon {
  background: rgba(248, 113, 113, 0.2);
  color: #fca5a5;
}

.set-toast.is-info .set-toast-icon {
  background: rgba(96, 165, 250, 0.2);
  color: #93c5fd;
}

@keyframes set-fade {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: none; }
}

/* ---------- Responsive ---------- */

@media (max-width: 760px) {
  .set-dialog {
    width: calc(100vw - 20px);
    height: calc(100vh - 20px);
    max-width: calc(100vw - 20px);
    max-height: calc(100vh - 20px);
    border-radius: 16px;
  }

  .set-header {
    min-height: 62px;
    padding: 10px 12px 10px 14px;
    gap: 10px;
  }

  .set-brand {
    gap: 9px;
  }

  .set-brand-mark {
    width: 36px;
    height: 36px;
    border-radius: 11px;
  }

  .set-brand-eyebrow {
    display: none;
  }

  .set-title {
    font-size: 16px;
  }

  .set-header-side {
    gap: 6px;
  }

  .set-shell {
    flex-direction: column;
  }

  .set-nav {
    flex: 0 0 auto;
    width: auto;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 4px;
    padding: 8px;
    overflow: visible;
    border-right: none;
    border-bottom: 1px solid var(--st-line);
  }

  .set-nav-item {
    width: 100%;
    min-width: 0;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    padding: 7px 2px;
    border-radius: 10px;
  }

  .set-nav-icon {
    width: 26px;
    height: 26px;
    border-radius: 8px;
  }

  .set-nav-copy {
    align-items: center;
  }

  .set-nav-title {
    font-size: 11.5px;
    line-height: 1.3;
    white-space: nowrap;
  }

  .set-nav-desc,
  .set-nav-meta {
    display: none;
  }

  .set-main {
    padding: 16px 14px 24px;
  }

  .set-panel-title {
    font-size: 17px;
  }

  .set-choice-grid.cols-2 {
    grid-template-columns: 1fr;
  }

  .set-groups {
    columns: 1;
  }

  .set-summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .set-toast {
    bottom: 14px;
  }
}

@media (max-width: 560px) {
  .set-save-state {
    display: none;
  }

  .set-card {
    padding: 14px;
    border-radius: 14px;
  }

  .set-choice-grid.cols-3 {
    grid-template-columns: 1fr;
  }

  .set-row {
    flex-direction: column;
    gap: 10px;
  }

  .set-row-control {
    padding-top: 0;
  }

  .set-format-chip {
    padding: 7px;
  }
}

@media (max-width: 380px) {
  .set-format-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .set-root *,
  .set-root *::before,
  .set-root *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}
`;var h0="1.0.2",Mc="attachment-preview-settings.json",tt=["general","formats","behavior","config"],g0=ao(),m0=`
<div class="set-root" data-set-root>
  <div class="set-backdrop" data-set-backdrop></div>
  <section class="set-dialog" role="dialog" aria-modal="true" aria-labelledby="set-title" tabindex="-1">
    <header class="set-header">
      <div class="set-brand">
        <span class="set-brand-mark" data-set-brand-mark></span>
        <div class="set-brand-text">
          <span class="set-brand-eyebrow">网页附件弹窗预览</span>
          <h2 class="set-title" id="set-title">脚本设置</h2>
        </div>
      </div>
      <div class="set-header-side">
        <span class="set-save-state" data-set-save-state>
          <span class="set-save-dot"></span>
          <span data-set-save-text>已自动保存</span>
        </span>
        <button type="button" class="set-icon-close" data-set-close aria-label="关闭设置" title="关闭设置 (Esc)"></button>
      </div>
    </header>
    <div class="set-shell">
      <nav class="set-nav" role="tablist" aria-label="设置分类" aria-orientation="vertical">
        <button type="button" class="set-nav-item is-active" role="tab" id="set-tab-general" data-set-tab-btn="general" aria-selected="true" aria-controls="set-panel-general">
          <span class="set-nav-icon" data-set-nav-icon="general"></span>
          <span class="set-nav-copy"><span class="set-nav-title">通用与域名</span><span class="set-nav-desc">启用范围与白黑名单</span></span>
        </button>
        <button type="button" class="set-nav-item" role="tab" id="set-tab-formats" data-set-tab-btn="formats" aria-selected="false" aria-controls="set-panel-formats" tabindex="-1">
          <span class="set-nav-icon" data-set-nav-icon="formats"></span>
          <span class="set-nav-copy"><span class="set-nav-title">文件格式</span><span class="set-nav-desc">按分类开关支持格式</span></span>
        </button>
        <button type="button" class="set-nav-item" role="tab" id="set-tab-behavior" data-set-tab-btn="behavior" aria-selected="false" aria-controls="set-panel-behavior" tabindex="-1">
          <span class="set-nav-icon" data-set-nav-icon="behavior"></span>
          <span class="set-nav-copy"><span class="set-nav-title">预览行为</span><span class="set-nav-desc">窗口、PDF 与上限</span></span>
        </button>
        <button type="button" class="set-nav-item" role="tab" id="set-tab-config" data-set-tab-btn="config" aria-selected="false" aria-controls="set-panel-config" tabindex="-1">
          <span class="set-nav-icon" data-set-nav-icon="config"></span>
          <span class="set-nav-copy"><span class="set-nav-title">配置管理</span><span class="set-nav-desc">JSON 导入导出与重置</span></span>
        </button>
        <div class="set-nav-meta">
          <span>配置存储：<strong data-set-backend>脚本管理器</strong></span>
          <span>版本 v${h0}</span>
        </div>
      </nav>
      <div class="set-main" data-set-main>
        <section class="set-panel" id="set-panel-general" data-set-panel="general" role="tabpanel" aria-labelledby="set-tab-general"></section>
        <section class="set-panel" id="set-panel-formats" data-set-panel="formats" role="tabpanel" aria-labelledby="set-tab-formats" hidden></section>
        <section class="set-panel" id="set-panel-behavior" data-set-panel="behavior" role="tabpanel" aria-labelledby="set-tab-behavior" hidden></section>
        <section class="set-panel" id="set-panel-config" data-set-panel="config" role="tabpanel" aria-labelledby="set-tab-config" hidden></section>
      </div>
    </div>
    <div class="set-toast" data-set-toast role="status" aria-live="polite">
      <span class="set-toast-icon" data-set-toast-icon></span>
      <span data-set-toast-text></span>
    </div>
  </section>
</div>`;function Hi(t,e,n){let r=x("span",{class:t});return r.appendChild(Z(e,n)),r}function x0(){let t=null;try{for(t=document.activeElement;t&&t.shadowRoot&&t.shadowRoot.activeElement;)t=t.shadowRoot.activeElement}catch{return null}return t instanceof HTMLElement?t:null}function Rc(){try{return typeof location<"u"?location.hostname:""}catch{return""}}function A0(){let t=ro();if(t==="local-storage")return"浏览器本地存储";if(t==="memory")return"仅本次会话";let e="";try{e=typeof GM_info<"u"&&GM_info?String(GM_info.scriptHandler||""):""}catch{e=""}return e?`${e} 脚本存储`:"脚本管理器存储"}function b0(t){return!!(t&&typeof t.closest=="function"&&t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'))}var Wi=class{constructor(e={}){this.options=e||{},this.onChange=typeof this.options.onChange=="function"?this.options.onChange:null,this.onClose=typeof this.options.onClose=="function"?this.options.onClose:null,this.state=Ne(),this.initialTab=tt.includes(this.options.tab)?this.options.tab:"general",this.activeTab=this.initialTab,this.destroyed=!1,this.previousFocus=x0(),this.toastTimer=null,this.saveFlashTimer=null,this.resetArmTimer=null,this.resetArmed=!1,this._ownsScrollLock=!1,this._handleWindowKeyDown=this._handleWindowKeyDown.bind(this),this._build(),this._lockScroll(),this._bind(),this._syncAll(),this._showTab(this.initialTab,!1),this._reveal(),this.dialog.focus({preventScroll:!0})}_build(){this.host=document.createElement("div"),this.host.setAttribute("data-web-attachment-settings",""),this.host.setAttribute("data-ap-ignore",""),this.host.style.setProperty("position","fixed"),this.host.style.setProperty("inset","0"),this.host.style.setProperty("z-index","2147483647"),this.host.style.setProperty("display","block"),this.host.style.setProperty("pointer-events","none"),this.shadowRoot=this.host.attachShadow({mode:"open"}),this._sheet=null;try{if(typeof CSSStyleSheet=="function"&&"adoptedStyleSheets"in this.shadowRoot){let n=new CSSStyleSheet;n.replaceSync($i),this.shadowRoot.adoptedStyleSheets=[...this.shadowRoot.adoptedStyleSheets,n],this._sheet=n}}catch{this._sheet=null}if(!this._sheet){let n=document.createElement("style");n.textContent=$i,this.shadowRoot.appendChild(n)}let e=document.createElement("template");e.innerHTML=m0,this.shadowRoot.appendChild(e.content.cloneNode(!0)),this.root=this.shadowRoot.querySelector("[data-set-root]"),this.backdrop=this.shadowRoot.querySelector("[data-set-backdrop]"),this.dialog=this.shadowRoot.querySelector(".set-dialog"),this.mainEl=this.shadowRoot.querySelector("[data-set-main]"),this.closeBtn=this.shadowRoot.querySelector("[data-set-close]"),this.saveStateEl=this.shadowRoot.querySelector("[data-set-save-state]"),this.saveTextEl=this.shadowRoot.querySelector("[data-set-save-text]"),this.backendEl=this.shadowRoot.querySelector("[data-set-backend]"),this.toastEl=this.shadowRoot.querySelector("[data-set-toast]"),this.toastIconEl=this.shadowRoot.querySelector("[data-set-toast-icon]"),this.toastTextEl=this.shadowRoot.querySelector("[data-set-toast-text]"),this.panelEls={};for(let n of tt)this.panelEls[n]=this.shadowRoot.querySelector(`[data-set-panel="${n}"]`);this.navBtns={};for(let n of tt)this.navBtns[n]=this.shadowRoot.querySelector(`[data-set-tab-btn="${n}"]`);this.closeBtn.appendChild(Z("close",17)),this.shadowRoot.querySelector("[data-set-brand-mark]").appendChild(Z("settings",21)),this.shadowRoot.querySelector('[data-set-nav-icon="general"]').appendChild(Z("sliders",16)),this.shadowRoot.querySelector('[data-set-nav-icon="formats"]').appendChild(Z("layers",16)),this.shadowRoot.querySelector('[data-set-nav-icon="behavior"]').appendChild(Z("monitor",16)),this.shadowRoot.querySelector('[data-set-nav-icon="config"]').appendChild(Z("package",16)),this.toastIconEl.appendChild(Z("check",12)),this.backendEl.textContent=A0(),this._buildGeneralPanel(),this._buildFormatsPanel(),this._buildBehaviorPanel(),this._buildConfigPanel(),(document.documentElement||document.body).appendChild(this.host)}_panelHead(e,n){return x("div",{class:"set-panel-head"},x("h3",{class:"set-panel-title"},e),x("p",{class:"set-panel-desc"},n))}_buildGeneralPanel(){let e=this.panelEls.general;e.appendChild(this._panelHead("通用与域名","控制脚本是否启用，以及哪些网站需要拦截附件并弹出预览。默认适配全部域名，也可以按白名单或黑名单精确控制。")),this.elEnabled=x("button",{type:"button",class:"set-switch",role:"switch","data-set-enabled":"","aria-label":"启用附件弹窗预览",onclick:()=>this._toggleEnabled()},x("span",{class:"set-switch-thumb"})),e.appendChild(x("div",{class:"set-card"},x("div",{class:"set-toggle-row"},Hi("set-toggle-icon","power",19),x("div",{class:"set-toggle-copy"},x("div",{class:"set-item-title"},"启用附件弹窗预览"),x("div",{class:"set-item-desc"},"总开关。关闭后不再拦截任何附件链接，完全恢复浏览器原生的打开或下载行为。")),this.elEnabled))),this.elPausedBanner=x("div",{class:"set-banner","data-set-paused":"",hidden:!0},Z("alert",15),x("span",null,"预览已暂停：下方域名、格式与行为设置都会保留，重新开启总开关后立即生效。")),e.appendChild(this.elPausedBanner),this.elHostStatus=x("span",{class:"set-host-status","data-set-host-status":""}),this.elDomainModeBtns={};let n=x("div",{class:"set-choice-grid cols-3",role:"radiogroup","aria-label":"域名适配模式"}),r=[{mode:"all",icon:"globe",title:"全部域名",desc:"所有网站都启用预览",badge:"默认"},{mode:"whitelist",icon:"check-circle",title:"白名单模式",desc:"仅名单内的域名启用预览"},{mode:"blacklist",icon:"ban",title:"黑名单模式",desc:"名单内的域名不启用预览"}];for(let i of r){let o=x("button",{type:"button",class:"set-choice",role:"radio","data-set-domain-mode":i.mode,"aria-checked":"false",onclick:()=>this._setDomainMode(i.mode)},Hi("set-choice-icon",i.icon,17),x("span",{class:"set-choice-copy"},x("span",{class:"set-choice-title"},i.title,i.badge?x("span",{class:"set-badge"},i.badge):null),x("span",{class:"set-choice-desc"},i.desc)),x("span",{class:"set-radio-mark"},Z("check",10)));this.elDomainModeBtns[i.mode]=o,n.appendChild(o)}this.elDomainAllNote=x("div",{class:"set-banner is-info","data-set-domain-all-note":""},Z("info",15),x("span",null,"当前适配全部域名，无需维护域名列表。切换到白名单或黑名单模式后即可添加域名。")),this.elDomainLabel=x("span",{class:"set-field-label","data-set-domain-label":""}),this.elDomainCount=x("span",{class:"set-count","data-set-domain-count":""}),this.elDomainInput=x("textarea",{class:"set-input set-domain-input","data-set-domain-input":"",rows:"1",placeholder:"输入域名或粘贴网址，例如 example.com 或 https://example.com/xxgk",autocomplete:"off",spellcheck:"false","aria-label":"添加域名"}),this.elDomainAdd=x("button",{type:"button",class:"set-btn set-btn-primary","data-set-domain-add":"",onclick:()=>this._addDomains()},Z("plus",15),"添加"),this.elDomainChips=x("div",{class:"set-chips","data-set-domain-chips":""}),this.elQuickWildcardLabel=x("span",null,""),this.elQuickCurrentLabel=x("span",null,""),this.elQuickWildcard=x("button",{type:"button",class:"set-quick-btn","data-set-add-wildcard":"",onclick:()=>this._addQuickDomain("wildcard")},Z("plus",13),this.elQuickWildcardLabel),this.elQuickCurrent=x("button",{type:"button",class:"set-quick-btn","data-set-add-current":"",onclick:()=>this._addQuickDomain("current")},Z("plus",13),this.elQuickCurrentLabel),this.elQuickRow=x("div",{class:"set-quick-row","data-set-quick-row":""},x("span",{class:"set-quick-label"},"快捷添加当前网站"),this.elQuickWildcard,this.elQuickCurrent),this.elDomainEditor=x("div",{class:"set-domain-editor","data-set-domain-editor":""},x("div",{class:"set-field-head"},this.elDomainLabel,this.elDomainCount),this.elQuickRow,x("div",{class:"set-domain-input-row"},this.elDomainInput,this.elDomainAdd),x("div",{class:"set-hint"},"可直接粘贴完整网址或多行域名；example.com 会同时匹配其所有子域名，*.gov.cn 匹配 gov.cn 及任意子域名。"),this.elDomainChips),e.appendChild(x("div",{class:"set-card"},x("div",{class:"set-card-head"},x("div",null,x("div",{class:"set-card-title"},"适配域名"),x("div",{class:"set-card-desc"},"默认适配全部域名；也可以只让白名单网站生效，或排除黑名单网站。修改后会立即作用于之后的附件点击。")),this.elHostStatus),n,this.elDomainAllNote,this.elDomainEditor))}_buildFormatsPanel(){let e=this.panelEls.formats;e.appendChild(this._panelHead("文件格式","按文件类别直观管理哪些附件会弹窗预览。关闭的格式在网页中被点击时将恢复浏览器原生打开或下载。")),this.elEnabledCount=x("strong",{"data-set-enabled-count":""},"0"),this.elTotalCount=x("span",{"data-set-total-count":""},String(yt.length)),this.elMeterFill=x("div",{class:"set-format-meter-fill","data-set-format-meter":""});let n=x("div",{class:"set-format-summary"},x("div",{class:"set-format-summary-copy"},x("div",{class:"set-format-countline"},x("span",null,"已启用"),this.elEnabledCount,x("span",null,"/"),this.elTotalCount,x("span",null,"种格式")),x("div",{class:"set-format-meter"},this.elMeterFill),x("div",{class:"set-format-summary-desc"},"点击分类开关可整组开启或关闭；点击单个格式卡片可精细控制。")),x("div",{class:"set-format-summary-actions"},x("button",{type:"button",class:"set-btn set-btn-sm set-btn-secondary","data-set-all-formats":"on",onclick:()=>this._setAllFormats(!0)},"全部开启"),x("button",{type:"button",class:"set-btn set-btn-sm set-btn-secondary","data-set-all-formats":"off",onclick:()=>this._setAllFormats(!1)},"全部关闭")));e.appendChild(n),this.formatEls=new Map,this.groupEls=new Map;let r=x("div",{class:"set-groups","data-set-format-groups":""});for(let i of g0){let o=x("button",{type:"button",class:"set-switch is-compact set-group-switch",role:"switch","aria-checked":"true","aria-label":`开启或关闭「${i.label}」全部分类格式`,"data-set-format-group":i.id,onclick:()=>this._toggleGroup(i)},x("span",{class:"set-switch-thumb"})),a=x("span",{class:"set-group-count","data-set-group-count":i.id},""),s=x("div",{class:"set-format-grid"});for(let l of i.formats){let f=x("button",{type:"button",class:"set-format-chip","data-set-format":l.ext,"aria-pressed":"true",title:`${l.label}（.${l.ext}）`,onclick:()=>this._toggleFormat(l.ext)},x("span",{class:"set-check"},Z("check",11)),x("span",{class:"set-format-copy"},x("span",{class:"set-format-ext"},l.ext.toUpperCase()),x("span",{class:"set-format-label"},l.label)));this.formatEls.set(l.ext,f),s.appendChild(f)}let c=x("div",{class:"set-group","data-set-format-card":i.id},x("div",{class:"set-group-head"},x("span",{class:`set-group-badge set-tone-${i.tone}`},i.short),x("div",{class:"set-group-copy"},x("div",{class:"set-group-title-row"},x("h4",{class:"set-group-title"},i.label),a),x("p",{class:"set-group-desc"},i.desc)),o),s);this.groupEls.set(i.id,{group:i,switch:o,count:a,card:c}),r.appendChild(c)}e.appendChild(r),e.appendChild(x("div",{class:"set-banner is-info"},Z("info",15),x("span",null,"提示：OFD 版式文档暂不支持在线预览，始终不会拦截；需登录或下载端点的附件在识别出真实格式后，也会遵守这里的格式开关。")))}_buildChoiceButtons(e,n,r){let i=x("div",{class:"set-choice-grid cols-2",role:"radiogroup","aria-label":n.ariaLabel}),o={};for(let a of n){let s=x("button",{type:"button",class:"set-choice",role:"radio",[e]:a.value,"aria-checked":"false",onclick:()=>r(a.value)},Hi("set-choice-icon",a.icon,17),x("span",{class:"set-choice-copy"},x("span",{class:"set-choice-title"},a.title,a.badge?x("span",{class:"set-badge"},a.badge):null),x("span",{class:"set-choice-desc"},a.desc)),x("span",{class:"set-radio-mark"},Z("check",10)));o[a.value]=s,i.appendChild(s)}return{wrap:i,buttons:o}}_buildBehaviorPanel(){let e=this.panelEls.behavior;e.appendChild(this._panelHead("预览行为","设置打开预览时的默认外观与交互限制。这些默认值会应用到之后打开的预览窗口。"));let n=this._buildChoiceButtons("data-set-default-mode",[{value:"fixed",icon:"window",title:"居中弹窗",desc:"固定 1040 × 720 尺寸，在页面中央悬浮显示，适合日常阅读。",badge:"默认"},{value:"fullscreen",icon:"expand",title:"全屏弹窗",desc:"铺满整个浏览器窗口，适合宽表格、演示文稿与大页文档。"}],i=>this._setDefaultMode(i));n.wrap.setAttribute("aria-label","默认弹窗尺寸"),this.elDefaultModeBtns=n.buttons,e.appendChild(x("div",{class:"set-card"},x("div",null,x("div",{class:"set-card-title"},"默认弹窗尺寸"),x("div",{class:"set-card-desc"},"点击附件后首次打开的窗口尺寸；预览过程中仍可随时在右上角切换。")),n.wrap));let r=this._buildChoiceButtons("data-set-pdf-mode",[{value:"continuous",icon:"scroll",title:"连续多页",desc:"像纸质文档一样上下滚动，跨页阅读更连贯。",badge:"默认"},{value:"single",icon:"file",title:"单页模式",desc:"一次只显示一页，使用方向键或按钮逐页切换。"}],i=>this._setPdfMode(i));r.wrap.setAttribute("aria-label","PDF 默认视图"),this.elPdfModeBtns=r.buttons,e.appendChild(x("div",{class:"set-card"},x("div",null,x("div",{class:"set-card-title"},"PDF 默认视图"),x("div",{class:"set-card-desc"},"PDF 首次打开时的显示方式；在 PDF 工具栏中仍可手动切换「连续 / 单页」。")),r.wrap)),this.elCloseBackdrop=x("button",{type:"button",class:"set-switch",role:"switch","data-set-close-backdrop":"","aria-label":"点击遮罩关闭预览",onclick:()=>this._toggleCloseBackdrop()},x("span",{class:"set-switch-thumb"})),this.elMaxSize=x("input",{type:"number",class:"set-input set-size-input","data-set-max-size":"",min:"0",max:"2048",step:"any",inputmode:"decimal",placeholder:"0","aria-label":"大文件预览上限（MB）",value:String(this.state.maxFileSizeMB)}),this.elSizePresets=[0,50,100,200].map(i=>x("button",{type:"button",class:"set-preset","data-set-max-preset":String(i),onclick:()=>this._setMaxSizePreset(i)},i===0?"不限制":`${i} MB`)),e.appendChild(x("div",{class:"set-card"},x("div",null,x("div",{class:"set-card-title"},"交互与限制"),x("div",{class:"set-card-desc"},"控制遮罩点击行为与单个附件的在线预览大小上限。")),x("div",{class:"set-row"},x("div",{class:"set-row-copy"},x("div",{class:"set-item-title"},"点击遮罩关闭预览"),x("div",{class:"set-item-desc"},"开启时，点击居中弹窗外的半透明遮罩即可关闭；关闭后可通过右上角按钮或 Esc 退出。全屏模式下不适用。")),x("div",{class:"set-row-control"},this.elCloseBackdrop)),x("div",{class:"set-row"},x("div",{class:"set-row-copy"},x("div",{class:"set-item-title"},"大文件预览上限"),x("div",{class:"set-item-desc"},"附件超过该大小时将跳过在线解析，直接提示文件过大并保留下载按钮；设为 0 表示不限制。"),x("div",{class:"set-preset-row"},this.elSizePresets)),x("div",{class:"set-row-control"},x("div",{class:"set-size-field"},this.elMaxSize,x("span",{class:"set-size-unit"},"MB")))))),e.appendChild(x("div",{class:"set-banner is-info"},Z("info",15),x("span",null,"已打开的预览窗口不会因设置变化而中断；新的默认外观与限制会在下一次打开预览时生效。")))}_buildConfigPanel(){let e=this.panelEls.config;e.appendChild(this._panelHead("配置管理","所有设置都会自动保存在脚本管理器中。你可以把整套配置导出为 JSON 文件用于备份或迁移，也可以导入之前导出的配置。")),this.elSummary={};let n=x("div",{class:"set-summary-grid","data-set-summary-grid":""}),r=[["enabled","运行状态"],["domain","适配域名"],["formats","可预览格式"],["window","默认窗口"],["pdf","PDF 默认视图"],["maxSize","大文件上限"]];for(let[i,o]of r){let a=x("span",{class:"set-summary-value","data-set-summary":i},"—");this.elSummary[i]=a,n.appendChild(x("div",{class:"set-summary-item"},x("span",{class:"set-summary-label"},o),a))}e.appendChild(x("div",{class:"set-card"},x("div",null,x("div",{class:"set-card-title"},"当前配置概览"),x("div",{class:"set-card-desc"},"实时汇总当前生效的配置，方便确认后再导出或分享。")),n)),e.appendChild(x("div",{class:"set-card"},x("div",null,x("div",{class:"set-card-title"},"导出配置"),x("div",{class:"set-card-desc"},"将域名、格式、预览行为等全部配置导出为 JSON 文件；也可以直接复制 JSON 文本。")),x("div",{class:"set-action-row"},x("button",{type:"button",class:"set-btn set-btn-primary","data-set-export-file":"",onclick:()=>this._exportFile()},Z("download",15),"导出 JSON 文件"),x("button",{type:"button",class:"set-btn set-btn-secondary","data-set-copy-json":"",onclick:()=>this._copyJson()},Z("copy",15),"复制 JSON")))),this.elJson=x("textarea",{class:"set-textarea","data-set-json":"",rows:"6",placeholder:"在此粘贴导出的 JSON 配置内容…",spellcheck:"false","aria-label":"粘贴 JSON 配置"}),this.elImportErrorText=x("span",null,""),this.elImportError=x("div",{class:"set-import-error","data-set-import-error":"",role:"alert",hidden:!0},Z("alert",14),this.elImportErrorText),this.elFile=x("input",{type:"file",accept:".json,application/json","data-set-file":"",hidden:!0}),e.appendChild(x("div",{class:"set-card"},x("div",null,x("div",{class:"set-card-title"},"导入配置"),x("div",{class:"set-card-desc"},"选择导出的 JSON 文件，或粘贴 JSON 内容后点击应用；导入会覆盖当前全部设置并立即生效。")),x("div",{class:"set-action-row"},x("button",{type:"button",class:"set-btn set-btn-secondary","data-set-import-file":"",onclick:()=>this.elFile.click()},Z("upload",15),"选择 JSON 文件"),this.elFile),x("div",{class:"set-divider"},"或者粘贴 JSON 文本"),this.elJson,this.elImportError,x("div",{class:"set-action-row"},x("button",{type:"button",class:"set-btn set-btn-primary","data-set-apply-json":"",onclick:()=>this._applyPastedJson()},Z("check",15),"应用粘贴的配置"),x("button",{type:"button",class:"set-btn set-btn-ghost","data-set-clear-json":"",onclick:()=>this._clearJson(!0)},"清空")))),this.elResetLabel=x("span",null,"恢复默认设置"),this.elReset=x("button",{type:"button",class:"set-btn set-btn-danger","data-set-reset":"",onclick:()=>this._handleReset()},Z("rotate-ccw",15),this.elResetLabel),e.appendChild(x("div",{class:"set-card set-danger-card"},x("div",null,x("div",{class:"set-card-title"},"恢复默认设置"),x("div",{class:"set-card-desc"},"将域名规则、格式开关与预览行为全部恢复为初始默认值（全部域名、全部格式、居中弹窗、PDF 连续多页、不限大小）。此操作不可撤销，需要连续点击两次确认。")),x("div",{class:"set-action-row"},this.elReset)))}_bind(){this._onCloseClick=()=>this.close("button"),this._onBackdropClick=()=>this.close("backdrop"),this._onNavClick=e=>{let n=e.currentTarget;this._showTab(n.dataset.setTabBtn,!0)},this.closeBtn.addEventListener("click",this._onCloseClick),this.backdrop.addEventListener("click",this._onBackdropClick);for(let e of tt)this.navBtns[e].addEventListener("click",this._onNavClick);this.elDomainInput.addEventListener("keydown",e=>{e.key==="Enter"&&!e.isComposing&&e.keyCode!==229&&(e.preventDefault(),e.stopPropagation(),this._addDomains())}),this.elDomainInput.addEventListener("input",()=>this._resizeDomainInput()),this.elMaxSize.addEventListener("change",()=>this._commitMaxSize()),this.elMaxSize.addEventListener("keydown",e=>{e.key==="Enter"&&(e.preventDefault(),e.stopPropagation(),this._commitMaxSize(),this.elMaxSize.blur())}),this.elFile.addEventListener("change",()=>{let e=this.elFile.files&&this.elFile.files[0];e&&this._importFile(e)}),this.elJson.addEventListener("input",()=>{this.elImportError.hidden||this._hideImportError()}),window.addEventListener("keydown",this._handleWindowKeyDown,!0)}_lockScroll(){let e=document.documentElement;if(e.style.overflow==="hidden")return;this._ownsScrollLock=!0,this._prevHtmlOverflow=e.style.overflow,this._prevBodyPaddingRight=document.body?document.body.style.paddingRight:"";let n=Math.max(0,window.innerWidth-e.clientWidth);if(e.style.overflow="hidden",document.body&&n>0){let r=parseFloat(getComputedStyle(document.body).paddingRight)||0;document.body.style.paddingRight=`${r+n}px`}}_unlockScroll(){this._ownsScrollLock&&(this._ownsScrollLock=!1,document.documentElement.style.overflow=this._prevHtmlOverflow||"",document.body&&(document.body.style.paddingRight=this._prevBodyPaddingRight||""))}_reveal(){let e=()=>{this.destroyed||this.root.classList.add("set-visible")};typeof requestAnimationFrame=="function"?requestAnimationFrame(e):setTimeout(e,0)}_handleWindowKeyDown(e){if(this.destroyed||e.isComposing)return;let n=e.key;if(n==="Escape"){e.preventDefault(),e.stopImmediatePropagation(),this.close("escape");return}if(n==="Tab"){e.stopImmediatePropagation(),this._trapFocus(e);return}let r=typeof e.composedPath=="function"?e.composedPath():[],i=r[0]instanceof Element?r[0]:e.target instanceof Element?e.target:null,o=i instanceof Element?i:null,a=b0(o),s=o&&typeof o.closest=="function"?o.closest("[data-set-tab-btn]"):null;if(s&&!a&&(n==="ArrowDown"||n==="ArrowRight"||n==="ArrowUp"||n==="ArrowLeft")){e.preventDefault(),e.stopImmediatePropagation();let c=tt.indexOf(s.dataset.setTabBtn),f=tt[(c+(n==="ArrowDown"||n==="ArrowRight"?1:-1)+tt.length)%tt.length];this._showTab(f,!0),this.navBtns[f].focus();return}!a&&/^(?:f|F|ArrowLeft|ArrowRight|ArrowUp|ArrowDown|PageUp|PageDown|Home|End|\+|=|-|_|0)$/.test(n)&&e.stopImmediatePropagation()}_trapFocus(e){let n=[...this.dialog.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(o=>!o.closest("[hidden]")&&o.getClientRects().length>0);if(!n.length){e.preventDefault(),this.dialog.focus({preventScroll:!0});return}let r=this.shadowRoot.activeElement,i=n.indexOf(r);e.shiftKey?i<=0&&(e.preventDefault(),n[n.length-1].focus()):(i===-1||i===n.length-1)&&(e.preventDefault(),n[0].focus())}_showTab(e,n=!0){tt.includes(e)||(e="general"),this.activeTab=e,this.root.dataset.setTab=e;for(let r of tt){let i=r===e,o=this.navBtns[r];o.classList.toggle("is-active",i),o.setAttribute("aria-selected",i?"true":"false"),o.tabIndex=i?0:-1,this.panelEls[r].hidden=!i}this.mainEl.scrollTop=0,n&&this._disarmReset()}_flashSaved(){this.saveFlashTimer&&clearTimeout(this.saveFlashTimer),this.saveTextEl.textContent="已保存",this.saveStateEl.classList.add("is-flash"),this.saveFlashTimer=setTimeout(()=>{this.saveFlashTimer=null,!this.destroyed&&(this.saveStateEl.classList.remove("is-flash"),this.saveTextEl.textContent="已自动保存")},1600)}_toast(e,n="ok"){!e||this.destroyed||(this.toastTimer&&clearTimeout(this.toastTimer),this.toastEl.className=`set-toast is-show${n==="error"?" is-error":n==="info"?" is-info":""}`,Fe(this.toastIconEl),this.toastIconEl.appendChild(Z(n==="error"?"alert":n==="info"?"info":"check",12)),this.toastTextEl.textContent=e,this.toastTimer=setTimeout(()=>{this.toastTimer=null,this.destroyed||this.toastEl.classList.remove("is-show")},2800))}_commit(e,{flash:n=!0}={}){let r=no(e);if(this.state=r,this._syncAll(),n&&this._flashSaved(),this.onChange)try{this.onChange(r)}catch(i){console.warn("[AttachmentPreview] Settings change listener failed:",i)}return r}_syncAll(){this._syncGeneral(),this._syncFormats(),this._syncBehavior(),this._syncConfig()}_syncGeneral(){let e=this.state;this.elEnabled.setAttribute("aria-checked",e.enabled?"true":"false"),this.elPausedBanner.hidden=e.enabled!==!1;for(let c of Object.keys(this.elDomainModeBtns))this.elDomainModeBtns[c].setAttribute("aria-checked",e.domainMode===c?"true":"false");let n=e.domainMode,r=Rc(),i=r||"当前页面",o="",a=!1;e.enabled?Mr(r,e)?n==="whitelist"?o=`当前页面 ${i} · 已生效（命中白名单）`:n==="blacklist"?o=`当前页面 ${i} · 已生效（黑名单外）`:o=`当前页面 ${i} · 已生效（全部域名）`:(o=n==="whitelist"?`当前页面 ${i} · 未生效（不在白名单）`:`当前页面 ${i} · 未生效（命中黑名单）`,a=!0):(o=`当前页面 ${i} · 未生效（已暂停）`,a=!0),this.elHostStatus.textContent=o,this.elHostStatus.classList.toggle("is-off",a),this.elHostStatus.title=o;let s=n==="all";if(this.elDomainAllNote.hidden=!s,this.elDomainEditor.hidden=s,s)Fe(this.elDomainChips);else{let c=n==="whitelist"?e.whitelist:e.blacklist;this.elDomainLabel.textContent=n==="whitelist"?"白名单域名":"黑名单域名",this.elDomainCount.textContent=`${c.length} 个域名`,this.elDomainInput.placeholder=n==="whitelist"?"输入允许生效的域名或粘贴网址，例如 example.com":"输入需要排除的域名或粘贴网址，例如 example.com";let l=Tr(r),f=l.wildcard;this.elQuickWildcard.hidden=!f,this.elQuickWildcard.dataset.rule=f,this.elQuickWildcardLabel.textContent=f?`泛域名 ${f}`:"",this.elQuickWildcard.title=f?`将 ${f} 添加到${n==="whitelist"?"白名单":"黑名单"}（同时匹配主域名及其所有子域名）`:"当前页面是 IP 地址或 localhost，没有可用的泛域名",this.elQuickCurrent.hidden=!l.current,this.elQuickCurrent.dataset.rule=l.current,this.elQuickCurrentLabel.textContent=l.current?`当前域名 ${l.current}`:"",this.elQuickCurrent.title=l.current?`将 ${l.current} 添加到${n==="whitelist"?"白名单":"黑名单"}`:"",this.elQuickRow.hidden=!f&&!l.current,this._renderDomainChips()}}_renderDomainChips(){Fe(this.elDomainChips);let e=this.state.domainMode;if(e==="all")return;let n=e==="whitelist"?this.state.whitelist:this.state.blacklist;if(!n.length){let r=x("div",{class:"set-empty","data-set-domain-empty":""});r.appendChild(Z(e==="whitelist"?"check-circle":"ban",22)),r.appendChild(x("span",null,e==="whitelist"?"还没有白名单域名，添加后仅这些网站会启用附件预览。":"还没有黑名单域名，添加后这些网站会被排除在附件预览之外。")),this.elDomainChips.appendChild(r);return}for(let r of n){let i=x("span",{class:"set-domain-chip","data-set-domain-chip":r},x("span",{class:"set-domain-text",title:r},r),x("button",{type:"button",class:"set-domain-remove","data-set-domain-remove":r,"aria-label":`移除域名 ${r}`,title:"移除",onclick:()=>this._removeDomain(r)},Z("close",12)));this.elDomainChips.appendChild(i)}}_toggleEnabled(){this._commit({...this.state,enabled:!this.state.enabled})}_setDomainMode(e){!["all","whitelist","blacklist"].includes(e)||e===this.state.domainMode||(this.elDomainInput.value="",this._resizeDomainInput(),this._commit({...this.state,domainMode:e}))}_resizeDomainInput(){this.elDomainInput&&(this.elDomainInput.style.height="auto",this.elDomainInput.style.height=`${Math.min(Math.max(this.elDomainInput.scrollHeight,38),112)}px`)}_addDomains(){if(this.state.domainMode==="all")return;let e=this.elDomainInput.value;if(!e.trim()){this._toast("请输入域名或粘贴网址","error"),this.elDomainInput.focus({preventScroll:!0});return}let n=e.split(/[\s,;，；]+/).filter(Boolean),r=[],i=[];for(let a of n){let s=Pt(a);s?r.push(s):i.push(a)}if(!r.length){this._toast("未识别到有效域名，请输入例如 example.com 或 https://example.com/page","error"),this.elDomainInput.focus({preventScroll:!0});return}this._addDomainRules(r,i)?(this.elDomainInput.value="",this._resizeDomainInput(),this.elDomainInput.focus({preventScroll:!0})):this.elDomainInput.select()}_addDomainRules(e,n=[]){if(this.state.domainMode==="all")return!1;let r=this.state.domainMode==="whitelist"?"whitelist":"blacklist",i=this.state.domainMode==="whitelist"?"白名单":"黑名单",o=new Set(this.state[r]),a=[];for(let s of e){let c=Pt(s);!c||o.has(c)||(o.add(c),a.push(c))}if(!a.length){let s=Pt(e[0]);return this._toast(s?`${s} 已在${i}中`:`这些域名已在${i}中`,"info"),!1}return this._commit({...this.state,[r]:[...this.state[r],...a]}),n.length?this._toast(`已添加到${i}：${a.length} 个域名，忽略 ${n.length} 个无法识别的输入`,"info"):this._toast(`已添加到${i}：${a.join("、")}`,"ok"),!0}_addQuickDomain(e){if(this.state.domainMode==="all")return;let{current:n,wildcard:r}=Tr(Rc()),i=e==="wildcard"?r:n;if(!i){this._toast(e==="wildcard"?"当前页面是 IP 地址或 localhost，没有可用的泛域名，可添加当前域名":"无法识别当前页面域名，请手动输入","info");return}this._addDomainRules([i])}_removeDomain(e){let n=this.state.domainMode==="whitelist"?"whitelist":"blacklist";this.state.domainMode!=="all"&&(this._commit({...this.state,[n]:this.state[n].filter(r=>r!==e)}),this._toast(`已移除域名：${e}`,"info"),this.elDomainInput&&requestAnimationFrame(()=>{this.destroyed||this.elDomainInput.focus({preventScroll:!0})}))}_syncFormats(){let e=Dr(this.state),n=yt.length;this.elEnabledCount.textContent=String(e),this.elEnabledCount.classList.toggle("is-zero",e===0),this.elMeterFill.style.width=`${n?Math.round(e/n*100):0}%`;for(let[r,i]of this.formatEls){let o=this.state.formats[r]!==!1;i.setAttribute("aria-pressed",o?"true":"false")}for(let{group:r,switch:i,count:o}of this.groupEls.values()){let a=r.exts.filter(c=>this.state.formats[c]!==!1).length,s=a===r.exts.length?"true":a===0?"false":"mixed";i.setAttribute("aria-checked",s),o.textContent=`${a}/${r.exts.length}`}}_toggleFormat(e){let n=this.state.formats[e]!==!1;this._commit({...this.state,formats:{...this.state.formats,[e]:!n}})}_toggleGroup(e){let n=e.exts.every(i=>this.state.formats[i]!==!1),r={...this.state.formats};for(let i of e.exts)r[i]=!n;this._commit({...this.state,formats:r})}_setAllFormats(e){let n={...this.state.formats};for(let r of yt)n[r]=!!e;this._commit({...this.state,formats:n}),this._toast(e?"已开启全部格式预览":"已关闭全部格式预览",e?"ok":"info")}_syncBehavior(){let e=this.state;for(let[n,r]of Object.entries(this.elDefaultModeBtns))r.setAttribute("aria-checked",e.defaultMode===n?"true":"false");for(let[n,r]of Object.entries(this.elPdfModeBtns))r.setAttribute("aria-checked",e.pdfMode===n?"true":"false");this.elCloseBackdrop.setAttribute("aria-checked",e.closeOnBackdrop?"true":"false"),this.elMaxSize.value=String(e.maxFileSizeMB);for(let n of this.elSizePresets)n.classList.toggle("is-active",Number(n.dataset.setMaxPreset)===Number(e.maxFileSizeMB))}_setDefaultMode(e){!Pr.includes(e)||e===this.state.defaultMode||this._commit({...this.state,defaultMode:e})}_setPdfMode(e){!Br.includes(e)||e===this.state.pdfMode||this._commit({...this.state,pdfMode:e})}_toggleCloseBackdrop(){this._commit({...this.state,closeOnBackdrop:!this.state.closeOnBackdrop})}_commitMaxSize(){let e=Number(this.elMaxSize.value);if(!Number.isFinite(e)||e<0){this._toast("请输入 0 或正数（单位 MB）","error"),this._syncBehavior();return}e>2048&&this._toast("预览上限最高为 2048 MB","info"),this._commit({...this.state,maxFileSizeMB:e>2048?2048:e})}_setMaxSizePreset(e){let n=Math.max(0,Number(e)||0);this._commit({...this.state,maxFileSizeMB:n}),this._toast(n===0?"已设为不限制文件大小":`大文件预览上限已设为 ${n} MB`,"ok")}_syncConfig(){let e=this.state,n=Dr(e),r=e.domainMode==="all"?"全部域名":e.domainMode==="whitelist"?`白名单（${e.whitelist.length} 个）`:`黑名单（${e.blacklist.length} 个）`;this.elSummary.enabled.textContent=e.enabled?"已启用":"已暂停",this.elSummary.domain.textContent=r,this.elSummary.formats.textContent=`${n} / ${yt.length} 种`,this.elSummary.window.textContent=e.defaultMode==="fullscreen"?"全屏弹窗":"居中弹窗",this.elSummary.pdf.textContent=e.pdfMode==="single"?"单页模式":"连续多页",this.elSummary.maxSize.textContent=e.maxFileSizeMB>0?`${e.maxFileSizeMB} MB`:"不限制"}_exportFile(){let e=Lr(this.state),n=new Blob([e],{type:"application/json;charset=utf-8"});wr(n,Mc),this._toast(`已导出配置文件：${Mc}`,"ok")}async _copyJson(){let e=Lr(this.state);try{if(navigator.clipboard&&typeof navigator.clipboard.writeText=="function"){await navigator.clipboard.writeText(e),this._toast("已复制配置 JSON 到剪贴板","ok");return}}catch{}try{if(this.elJson.value=e,this.elJson.focus({preventScroll:!0}),this.elJson.select(),typeof document.execCommand=="function"&&document.execCommand("copy")){this._toast("已复制配置 JSON 到剪贴板","ok");return}}catch{}this._toast("复制失败，请使用「导出 JSON 文件」或手动复制","error")}_showImportError(e){this.elImportErrorText.textContent=e||"导入失败，请检查 JSON 配置。",this.elImportError.hidden=!1}_hideImportError(){this.elImportError.hidden=!0,this.elImportErrorText.textContent=""}_clearJson(e=!1){this.elJson.value="",this._hideImportError(),e&&!this.destroyed&&this.elJson.focus({preventScroll:!0})}_applyImported(e,n="配置"){let r;try{r=io(e)}catch(i){let o=i?.message||"JSON 配置无法识别，请检查后重试。";return this._showImportError(o),this._toast("导入失败：配置内容有误","error"),!1}return this._hideImportError(),this.elJson.value="",this._commit(r),this._toast(`${n}已应用`,"ok"),!0}_applyPastedJson(){if(!this.elJson.value.trim()){this._showImportError("请先粘贴要导入的 JSON 配置内容。"),this._toast("请先粘贴 JSON 配置","error"),this.elJson.focus({preventScroll:!0});return}this._applyImported(this.elJson.value,"粘贴的配置")}async _importFile(e){if(!e)return;if(e.size>2*1024*1024){this.elFile.value="",this._showImportError("配置文件过大（超过 2 MB），请确认选择的是本脚本导出的 JSON 配置。"),this._toast("导入失败：文件过大","error");return}let n="";try{n=await e.text()}catch{this.elFile.value="",this._showImportError("读取配置文件失败，请重试或确认文件未被占用。"),this._toast("读取配置文件失败","error");return}this.elFile.value="",!this.destroyed&&this._applyImported(n,`文件「${e.name}」`)}_disarmReset(){this.resetArmTimer&&(clearTimeout(this.resetArmTimer),this.resetArmTimer=null),this.resetArmed=!1,this.elReset&&(this.elReset.classList.remove("is-armed"),this.elResetLabel.textContent="恢复默认设置")}_handleReset(){if(!this.resetArmed){this.resetArmed=!0,this.elReset.classList.add("is-armed"),this.elResetLabel.textContent="再次点击确认恢复默认",this.resetArmTimer&&clearTimeout(this.resetArmTimer),this.resetArmTimer=setTimeout(()=>{this.resetArmTimer=null,this.destroyed||this._disarmReset()},5e3);return}this._disarmReset(),this.elJson.value="",this._hideImportError(),this._commit(Tn()),this._toast("已恢复默认设置","ok")}focusDialog(){this.destroyed||this.dialog.focus({preventScroll:!0})}close(e="close"){this.destroyed||this.destroy(e)}destroy(e="close"){if(this.destroyed)return;this.destroyed=!0,this.toastTimer&&clearTimeout(this.toastTimer),this.saveFlashTimer&&clearTimeout(this.saveFlashTimer),this._disarmReset(),window.removeEventListener("keydown",this._handleWindowKeyDown,!0),this.closeBtn.removeEventListener("click",this._onCloseClick),this.backdrop.removeEventListener("click",this._onBackdropClick);for(let r of tt)this.navBtns[r].removeEventListener("click",this._onNavClick);this._unlockScroll(),this.host.parentNode&&this.host.parentNode.removeChild(this.host);let n=this.previousFocus;if(n&&n.isConnected&&typeof n.focus=="function")try{n.focus({preventScroll:!0})}catch{}if(this.onClose)try{this.onClose(e)}catch(r){console.warn("[AttachmentPreview] Settings close listener failed:",r)}}},ft=null;function Zt(t={}){if(ft&&!ft.destroyed)return ft.state=Ne(),ft._syncAll(),t.tab&&tt.includes(t.tab)&&ft._showTab(t.tab,!1),ft.focusDialog(),ft;let e=typeof t.onClose=="function"?t.onClose:null;return ft=new Wi({...t,onClose:n=>{if(ft=null,e)try{e(n)}catch(r){console.warn("[AttachmentPreview] Settings close callback failed:",r)}}}),ft}var en=null;function kn(t){return/^https?:\/\//i.test(String(t||""))}function _c(t){let e=t.renderer;if(t.renderer=null,t.modal&&t.modal.setRendererKeyHandler(null),e&&typeof e.destroy=="function")try{e.destroy()}catch(n){console.warn("[AttachmentPreview] Renderer cleanup failed:",n)}}function vn(t){if(!(t.closed||!t.blob||!t.saveName))try{wr(t.blob,t.saveName),t.modal.showToast(`已开始下载：${t.saveName}`)}catch(e){console.warn("[AttachmentPreview] Download failed:",e),t.modal.showToast("下载启动失败，请重试")}}function tn(t){if(t.closed)return;let e=t.attachment?.url;if(e)try{window.open(e,"_blank","noopener,noreferrer")}catch{t.modal.showToast("无法打开新标签页，请检查浏览器弹窗拦截设置")}}function Dc(t){if(!(!t||t.closed)){t.closed=!0,t.opSeq+=1;try{t.fetchAbort?.abort()}catch{}if(_c(t),t.modal)try{t.modal.destroy()}catch(e){console.warn("[AttachmentPreview] Modal cleanup failed:",e)}en===t&&(en=null)}}function Gi(t,e){let{modal:n}=t;n.setRendererKeyHandler(null),n.setDownloadState(!1,"无法下载");let r=[{label:"重试",kind:"primary",icon:"refresh",onClick:()=>{nn(t).catch(()=>{})}}];kn(t.attachment.url)&&r.push({label:"在新标签页打开原链接",kind:"secondary",icon:"external",onClick:()=>tn(t)});let i=Array.isArray(e?.attempts)&&e.attempts.length>1?e.attempts.filter((o,a,s)=>o&&s.indexOf(o)===a).join(`
`):"";n.setError({title:"无法获取附件",message:br(e),detail:i===br(e)?"":i,actions:r})}function y0(t,e){let{modal:n}=t;n.setRendererKeyHandler(null),n.setDownloadState(!1,"无法下载");let r=kn(t.attachment.url),i={label:r?"登录后重试":"重试",kind:r?"secondary":"primary",icon:"refresh",onClick:()=>{nn(t).catch(()=>{})}},o=r?[{label:"在新标签页打开（登录）",kind:"primary",icon:"external",onClick:()=>tn(t)},i]:[i];n.setError({title:"需要登录后才能获取附件",message:"服务器返回的是登录页或权限提示，而不是附件文件。请先在新标签页打开原链接完成登录，再回到这里点击“登录后重试”。",detail:e?.contentType?`响应类型：${e.contentType}`:"",actions:o})}function w0(t,{sizeBytes:e,maxFileSizeMB:n}){let{modal:r}=t;r.setRendererKeyHandler(null),r.setDownloadState(!0,"下载附件"),r.setError({title:"文件过大，已跳过在线预览",message:`该附件大小为 ${$e(e)}，超过当前设置的在线预览上限 ${n} MB。你仍然可以直接下载，或打开设置调高上限（设为 0 表示不限制）。`,detail:`附件大小：${$e(e)} · 当前上限：${n} MB`,actions:[{label:"下载附件",kind:"primary",icon:"download",onClick:()=>vn(t)},{label:"调整预览上限",kind:"secondary",icon:"settings",onClick:()=>Zt({tab:"behavior"})},{label:"重试",kind:"secondary",icon:"refresh",onClick:()=>{nn(t).catch(()=>{})}}]})}function C0(t,{ext:e,format:n}){let{modal:r}=t;r.setRendererKeyHandler(null),r.setDownloadState(!0,"下载附件");let i=n?.label||(e?e.toUpperCase():"该类型"),o=[{label:"下载附件",kind:"primary",icon:"download",onClick:()=>vn(t)},{label:"打开格式设置",kind:"secondary",icon:"settings",onClick:()=>Zt({tab:"formats"})},{label:"重试",kind:"secondary",icon:"refresh",onClick:()=>{nn(t).catch(()=>{})}}];kn(t.attachment.url)&&o.push({label:"在新标签页打开",kind:"link",icon:"external",onClick:()=>tn(t)}),r.setError({title:"该文件格式的在线预览已关闭",message:`根据当前设置，「${i}」格式（.${e}）不会在线预览。你可以直接下载附件，或到格式设置中重新开启此格式。`,detail:`格式开关：.${e} · 状态：已关闭`,actions:o})}function In(t,e){let{modal:n}=t;n.setRendererKeyHandler(null);let r=[{label:"下载附件",kind:"primary",icon:"download",onClick:()=>vn(t)},{label:"重试",kind:"secondary",icon:"refresh",onClick:()=>{nn(t).catch(()=>{})}}];kn(t.attachment.url)&&r.push({label:"在新标签页打开",kind:"link",icon:"external",onClick:()=>tn(t)});let i=e?.cause?.message?String(e.cause.message):"";n.setError({title:"无法在线预览此附件",message:e?.message||"解析附件时出现问题，文件可能已损坏。",detail:i&&i!==e?.message?i:"",actions:r}),n.setDownloadState(!0,"下载附件")}function E0(t,e){let n=Date.now(),r=typeof e.ratio=="number"?e.ratio:null;if(r!==1&&n-(t.lastProgressAt||0)<70)return;t.lastProgressAt=n;let{modal:i}=t,o=Number(e.total)||0,a=Number(e.loaded)||0;o>0&&r!==null?i.setLoading({title:"正在获取附件…",detail:`${$e(a)} / ${$e(o)} · ${Math.round(r*100)}%`,progress:r,indeterminate:!1,showCancel:!0}):i.setLoading({title:"正在获取附件…",detail:a>0?`已获取 ${$e(a)}`:"正在连接附件地址…",progress:null,indeterminate:!0,showCancel:!0})}async function nn(t){if(t.closed)return;let e=t.opSeq+=1,{modal:n,attachment:r}=t,i=()=>!t.closed&&e===t.opSeq;try{t.fetchAbort?.abort()}catch{}t.fetchAbort=new AbortController;let o=t.fetchAbort.signal;t.lastProgressAt=0,t.blob=null,t.bytes=null,t.rendererInfo=null,_c(t),n.contentEl&&Fe(n.contentEl),n.setHeaderInfo({sizeText:""}),n.setSaveName(r.pageName),n.setDownloadState(!1,"下载附件"),n.setLoading({title:"正在获取附件…",detail:"正在连接附件地址…",indeterminate:!0,showCancel:!0});let a;try{a=await vc(r.url,{signal:o,onProgress:S=>{i()&&E0(t,S)}})}catch(S){if(!i()||Vt(S))return;console.warn("[AttachmentPreview] Fetch failed:",S),Gi(t,S);return}if(!i())return;if(!a.blob||a.blob.size===0){Gi(t,new ze("附件内容为空（0 字节），无法预览。"));return}let s;try{s=await Tc(a.blob,r.extHint,a.contentType)}catch(S){console.warn("[AttachmentPreview] Type inspection failed:",S),s=null}if(!i())return;if(s?.htmlError){y0(t,s);return}let c=s?.format||r.formatHint;if(!c){In(t,new Error("无法识别附件格式，请下载后查看。"));return}let l=s?.ext||r.extHint,f=Ln(r.pageName,l),u=$e(a.blob.size);t.blob=a.blob,t.format=c,t.saveName=f,t.rendererInfo={ext:l,format:c,sizeBytes:a.blob.size,contentType:a.contentType,contentDisposition:a.contentDisposition,finalUrl:a.finalUrl},n.setHeaderInfo({title:f,format:c,sizeText:u}),n.setSaveName(f),n.setDownloadState(!0,"下载附件");let p=Ne(),h=Number(p.maxFileSizeMB)||0;if(h>0&&a.blob.size>h*1024*1024){w0(t,{sizeBytes:a.blob.size,maxFileSizeMB:h});return}if(s?.encrypted){In(t,new Error("该文件已加密或受密码保护，无法在线预览。请下载后使用 Microsoft Office / WPS 输入密码打开。"));return}if(l&&!Rr(l,p)){C0(t,{ext:l,format:c});return}let m;try{m=new Uint8Array(await a.blob.arrayBuffer())}catch(S){if(!i())return;Gi(t,new ze("读取附件内容失败，请重试。",{cause:S}));return}if(!i()||(t.bytes=m,c.renderer&&c.renderer!=="unsupported"&&(n.setLoading({title:"正在解析文档…",detail:`${c.label} · ${u}`,indeterminate:!0,showCancel:!1}),await new Promise(S=>setTimeout(S,16)),!i())))return;let A=n.contentEl;Fe(A);let y,C=!1,w=null,k=Promise.resolve().then(()=>Ic({bytes:m,blob:a.blob,format:c,ext:l,fileName:f,sizeBytes:a.blob.size,sizeText:u,container:A,onDownload:()=>vn(t),onOpenExternal:()=>tn(t),canOpenExternal:kn(r.url),pdfMode:Ne().pdfMode})),F=new Promise((S,P)=>{w=setTimeout(()=>{C=!0,k.then(v=>{try{v?.destroy?.()}catch{}}).catch(()=>{}),P(new Error("解析超时，文件可能过大或格式过于复杂，请下载后查看。"))},22e3)});try{y=await Promise.race([k,F]),clearTimeout(w)}catch(S){if(clearTimeout(w),t.closed||e!==t.opSeq)return;if(C){t.opSeq+=1,Fe(A),In(t,S);return}console.warn("[AttachmentPreview] Render failed:",S),Fe(A),In(t,S);return}if(!i()){try{y?.destroy?.()}catch{}return}let I=A.firstElementChild;if(!I){try{y?.destroy?.()}catch{}In(t,new Error("预览内容生成失败，请下载后查看。"));return}if(t.renderer=y||{destroy(){}},n.setContent(I),n.setRendererKeyHandler(y?.handleKeyDown||null),typeof y?.onShow=="function"){let S=y;requestAnimationFrame(()=>{if(!(t.closed||t.renderer!==S))try{S.onShow()}catch(P){console.warn("[AttachmentPreview] onShow failed:",P)}})}}function Lc(t){if(!t)return;en&&!en.closed&&Dc(en);let e={attachment:t,modal:null,renderer:null,blob:null,bytes:null,format:t.formatHint,saveName:t.pageName,rendererInfo:null,closed:!1,opSeq:0,fetchAbort:null,lastProgressAt:0},n=Ne();return e.modal=new Qn({initialMode:n.defaultMode,closeOnBackdrop:n.closeOnBackdrop,onClose:()=>Dc(e),onDownload:()=>vn(e),onOpenExternal:()=>tn(e),onOpenSettings:()=>{Zt()}}),e.modal.setHeaderInfo({title:t.pageName,format:t.formatHint,sizeText:""}),e.modal.setSaveName(t.pageName),e.modal.setDownloadState(!1,"下载附件"),en=e,nn(e).catch(r=>{console.error("[AttachmentPreview] Unexpected preview failure:",r)}),e}function S0(){try{Zt()}catch(t){console.error("[AttachmentPreview] Failed to open settings:",t)}}function I0(){try{Ne()}catch(t){console.warn("[AttachmentPreview] Failed to load settings:",t)}try{typeof GM_registerMenuCommand=="function"&&GM_registerMenuCommand("附件预览设置",S0)}catch(t){console.warn("[AttachmentPreview] Failed to register menu command:",t)}}(function(){let e="__webAttachmentPreviewInstalled__";try{if(window[e])return;window[e]=!0}catch{}I0(),bo(n=>{try{Lc(n)}catch(r){console.error("[AttachmentPreview] Failed to open preview:",r)}})})();})();
/*! Bundled license information:

xz-decompress/dist/package/xz-decompress.js:
  (*!
   * Based on xzwasm (c) Steve Sanderson. License: MIT - https://github.com/SteveSanderson/xzwasm
   * Contains xz-embedded by Lasse Collin and Igor Pavlov. License: Public domain - https://tukaani.org/xz/embedded.html
   * and walloc (c) 2020 Igalia, S.L. License: MIT - https://github.com/wingo/walloc
   *)

ieee754/index.js:
  (*! ieee754. BSD-3-Clause License. Feross Aboukhadijeh <https://feross.org/opensource> *)

buffer/index.js:
  (*!
   * The buffer module from node.js, for the browser.
   *
   * @author   Feross Aboukhadijeh <https://feross.org>
   * @license  MIT
   *)
*/
