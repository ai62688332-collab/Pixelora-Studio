import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import { Upload, Download, Image as ImageIcon, Type, Maximize2, WandSparkles, RotateCcw, RotateCw, Trash2, Layers, Sparkles, Crop, Palette, FileImage, ChevronDown } from 'lucide-react';
import { removeBackground } from '@imgly/background-removal';
import './style.css';

function App(){
 const canvasRef=useRef(null), imageRef=useRef(null), fileRef=useRef(null);
 const [image,setImage]=useState(null),[fileName,setFileName]=useState('Untitled design');
 const [width,setWidth]=useState(3000),[height,setHeight]=useState(3000),[bg,setBg]=useState('transparent');
 const [text,setText]=useState(''),[fontSize,setFontSize]=useState(150),[fontColor,setFontColor]=useState('#222222'),[fontFamily,setFontFamily]=useState('Georgia');
 const [format,setFormat]=useState('png'),[quality,setQuality]=useState(0.96),[busy,setBusy]=useState(false),[notice,setNotice]=useState('Upload an image to start creating.');
 const [fit,setFit]=useState('contain'),[rotation,setRotation]=useState(0),[brightness,setBrightness]=useState(100),[contrast,setContrast]=useState(100);
 const [history,setHistory]=useState([]);
 const draw=()=>{
  const c=canvasRef.current;if(!c)return;
  c.width=Math.max(1,Math.min(5000,Number(width)||1));c.height=Math.max(1,Math.min(5000,Number(height)||1));
  const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);
  if(bg!=='transparent'){x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);}
  const img=imageRef.current;
  if(img){x.save();x.translate(c.width/2,c.height/2);x.rotate(rotation*Math.PI/180);x.filter=`brightness(${brightness}%) contrast(${contrast}%)`;
   const scale=fit==='cover'?Math.max(c.width/img.width,c.height/img.height):Math.min(c.width/img.width,c.height/img.height);
   const w=img.width*scale,h=img.height*scale;x.drawImage(img,-w/2,-h/2,w,h);x.restore();}
  if(text.trim()){x.save();x.fillStyle=fontColor;x.textAlign='center';x.textBaseline='middle';x.font=`bold ${fontSize}px "${fontFamily}"`;x.shadowColor='transparent';x.fillText(text,c.width/2,c.height*0.82,c.width*0.9);x.restore();}
 };
 useEffect(()=>{draw()},[image,width,height,bg,text,fontSize,fontColor,fontFamily,fit,rotation,brightness,contrast]);
 const loadFile=(f)=>{if(!f)return;if(!f.type.startsWith('image/')){setNotice('Please select an image file.');return;}const url=URL.createObjectURL(f);const im=new Image();im.onload=()=>{imageRef.current=im;setImage(url);setFileName(f.name.replace(/\.[^.]+$/,''));setNotice(`Loaded ${im.width} × ${im.height} px`);setHistory([])};im.src=url;};
 const updateSize=(setter,v)=>setter(Math.max(1,Math.min(5000,Number(v)||1)));
 const removeBg=async()=>{if(!image){setNotice('Upload an image first.');return;}setBusy(true);setNotice('Removing background — first run may download an AI model…');try{const blob=await removeBackground(image,{output:{format:'image/png',quality:1}});const url=URL.createObjectURL(blob);const im=new Image();im.onload=()=>{imageRef.current=im;setImage(url);setBg('transparent');setNotice('Background removed successfully.');setBusy(false)};im.onerror=()=>{setBusy(false);setNotice('Could not load processed image.')};im.src=url;}catch(e){console.error(e);setBusy(false);setNotice('Background removal failed. Check your connection and try again.');}};
 const exportImage=()=>{draw();const c=canvasRef.current;const mime=format==='jpg'?'image/jpeg':'image/png';const a=document.createElement('a');a.download=`${fileName||'pixelora-design'}.${format}`;a.href=c.toDataURL(mime,format==='jpg'?quality:1);a.click();setNotice(`Exported ${format.toUpperCase()} at ${c.width} × ${c.height} px`);};
 const upscale=()=>{if(!image){setNotice('Upload an image first.');return;}const im=imageRef.current;const factor=Math.min(4,5000/Math.max(im.width,im.height));if(factor<=1){setNotice('Image is already at the maximum canvas scale. Increase canvas dimensions if needed.');return;}setWidth(Math.min(5000,Math.round(im.width*factor)));setHeight(Math.min(5000,Math.round(im.height*factor)));setNotice('Canvas enlarged using high-quality browser resampling. This is not AI detail reconstruction.');};
 const reset=()=>{setRotation(0);setBrightness(100);setContrast(100);setFit('contain');setText('');setNotice('Edits reset.')};
 return <div className="app">
  <header className="topbar"><div className="brand"><div className="brand-mark">P</div><div><b>Pixelora Studio</b><small>ETSY CREATIVE WORKSPACE</small></div></div><div className="top-actions"><span className="autosave"><i/> Local editing</span><button className="btn primary" onClick={exportImage}><Download size={16}/> Export design</button></div></header>
  <div className="workspace">
   <aside className="sidebar"><div className="side-title">TOOLS</div>
    <button className="tool active"><ImageIcon/> <span>Image editor</span></button>
    <button className="tool" onClick={()=>fileRef.current?.click()}><Upload/><span>Upload image</span></button>
    <button className="tool" onClick={()=>setText(text?'':'Your text here')}><Type/><span>Add text</span></button>
    <div className="side-divider"/>
    <div className="side-title">QUICK ACTIONS</div>
    <button className="tool" onClick={removeBg} disabled={busy}><WandSparkles/><span>Background remover</span><em>AI</em></button>
    <button className="tool" onClick={upscale}><Maximize2/><span>Upscale / resize</span></button>
    <button className="tool" onClick={()=>setRotation((rotation+90)%360)}><RotateCw/><span>Rotate 90°</span></button>
    <button className="tool" onClick={reset}><RotateCcw/><span>Reset edits</span></button>
    <div className="side-foot"><Sparkles size={15}/><span>Made for Etsy creators</span></div>
   </aside>
   <main className="main">
    <div className="editor-head"><div><h1>Image editor</h1><p>Create clean, high-resolution digital products.</p></div><div className="file-label"><FileImage size={15}/>{fileName}</div></div>
    <div className="stage"><div className="canvas-wrap">
     {!image&&<div className="empty" onClick={()=>fileRef.current?.click()}><div className="upload-icon"><Upload size={26}/></div><h2>Upload your design</h2><p>Drop an image here or browse files</p><span>PNG · JPG · WEBP</span><button className="btn primary">Choose image</button></div>}
     <canvas ref={canvasRef} className={image?'canvas visible':'canvas'} />
    </div></div>
    <div className="status"><span className={busy?'pulse':''}/>{notice}</div>
   </main>
   <aside className="inspector"><div className="panel-head">DESIGN SETTINGS</div>
    <section className="panel"><h3><Crop size={16}/> Canvas size</h3><div className="dimensions"><label>Width (px)<input type="number" min="1" max="5000" value={width} onChange={e=>updateSize(setWidth,e.target.value)}/></label><span>×</span><label>Height (px)<input type="number" min="1" max="5000" value={height} onChange={e=>updateSize(setHeight,e.target.value)}/></label></div><div className="presets"><button onClick={()=>{setWidth(3000);setHeight(3000)}}>Square</button><button onClick={()=>{setWidth(4500);setHeight(5400)}}>T-shirt</button><button onClick={()=>{setWidth(3000);setHeight(2400)}}>Mug</button></div><small className="hint">Maximum canvas: 5000 × 5000 px</small></section>
    <section className="panel"><h3><Palette size={16}/> Background</h3><div className="bg-options"><button className={bg==='transparent'?'selected':''} onClick={()=>setBg('transparent')}><span className="checker"/>Transparent</button><button className={bg==='#ffffff'?'selected':''} onClick={()=>setBg('#ffffff')}><i className="white"/>White</button><button className={bg==='#000000'?'selected':''} onClick={()=>setBg('#000000')}><i className="black"/>Black</button></div><label className="color-row">Custom color <input type="color" value={bg==='transparent'?'#ffffff':bg} onChange={e=>setBg(e.target.value)}/></label></section>
    <section className="panel"><h3><Type size={16}/> Text overlay</h3><input className="full-input" placeholder="Type something…" value={text} onChange={e=>setText(e.target.value)}/><div className="dimensions"><label>Font size<input type="number" min="12" max="1000" value={fontSize} onChange={e=>setFontSize(Number(e.target.value))}/></label><label>Color<input type="color" value={fontColor} onChange={e=>setFontColor(e.target.value)}/></label></div><select className="full-input" value={fontFamily} onChange={e=>setFontFamily(e.target.value)}><option>Georgia</option><option>Arial</option><option>Impact</option><option>Verdana</option><option>Times New Roman</option></select></section>
    <section className="panel"><h3><Sparkles size={16}/> Image adjustments</h3><label className="range-label">Brightness <b>{brightness}%</b></label><input type="range" min="25" max="200" value={brightness} onChange={e=>setBrightness(Number(e.target.value))}/><label className="range-label">Contrast <b>{contrast}%</b></label><input type="range" min="25" max="200" value={contrast} onChange={e=>setContrast(Number(e.target.value))}/><label className="select-label">Image fit<select value={fit} onChange={e=>setFit(e.target.value)}><option value="contain">Fit inside</option><option value="cover">Fill canvas</option></select></label></section>
    <section className="panel"><h3><Download size={16}/> Export</h3><div className="format-toggle"><button className={format==='png'?'chosen':''} onClick={()=>setFormat('png')}>PNG <small>Transparent</small></button><button className={format==='jpg'?'chosen':''} onClick={()=>setFormat('jpg')}>JPG <small>High quality</small></button></div>{format==='jpg'&&<><label className="range-label">JPG quality <b>{Math.round(quality*100)}%</b></label><input type="range" min="70" max="100" value={Math.round(quality*100)} onChange={e=>setQuality(Number(e.target.value)/100)}/></>}<button className="btn primary export-btn" onClick={exportImage}><Download size={16}/> Download {format.toUpperCase()}</button></section>
   </aside>
  </div>
  <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e=>loadFile(e.target.files?.[0])}/>
  <footer>PIXELORA STUDIO <span>•</span> Built for digital product creators <span>•</span> 5000 px canvas</footer>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>);