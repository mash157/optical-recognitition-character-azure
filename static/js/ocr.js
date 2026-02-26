document.addEventListener('DOMContentLoaded',function(){
  // Dark mode toggle
  const themeToggle=document.getElementById('themeToggle');
  const themeIcon=document.getElementById('themeIcon');
  const html=document.documentElement;
  
  // Load saved theme preference
  const savedTheme=localStorage.getItem('theme')||'light';
  if(savedTheme==='dark') html.setAttribute('data-theme','dark');
  updateThemeIcon();

  function updateThemeIcon(){
    const isDark=html.getAttribute('data-theme')==='dark';
    themeIcon.textContent=isDark?'☀️':'🌙';
  }

  if(themeToggle){
    themeToggle.addEventListener('click',()=>{
      const isDark=html.getAttribute('data-theme')==='dark';
      const newTheme=isDark?'light':'dark';
      html.setAttribute('data-theme',newTheme);
      localStorage.setItem('theme',newTheme);
      updateThemeIcon();
    });
  }

  // Original upload and download logic
  const fileInput=document.getElementById('fileInput');
  const uploadArea=document.getElementById('uploadArea');
  const previewImage=document.getElementById('previewImage');
  const docText=document.getElementById('docText');
  const copyBtn=document.getElementById('copyBtn');
  const downloadTxtBtn=document.getElementById('downloadTxtBtn');
  const downloadPdfBtn=document.getElementById('downloadPdfBtn');
  const downloadJsonBtn=document.getElementById('downloadJsonBtn');
  const toggleBoxes=document.getElementById('toggleBoxes');

  if(!uploadArea) return;

  uploadArea.addEventListener('click',()=>fileInput && fileInput.click());
  uploadArea.addEventListener('keydown',(e)=>{ if(e.key==='Enter'||e.key===' ') fileInput && fileInput.click(); });

  // Drag & Drop
  ['dragenter','dragover'].forEach(ev=>uploadArea.addEventListener(ev,(e)=>{ e.preventDefault(); uploadArea.classList.add('dragover'); }));
  ['dragleave','drop'].forEach(ev=>uploadArea.addEventListener(ev,(e)=>{ e.preventDefault(); uploadArea.classList.remove('dragover'); }));
  uploadArea.addEventListener('drop',(e)=>{ const f=e.dataTransfer.files[0]; if(f) attachFilePreview(f); });

  if(fileInput){ fileInput.addEventListener('change',()=>{ const f=fileInput.files[0]; if(f) attachFilePreview(f); }); }

  function attachFilePreview(file){
    const reader=new FileReader();
    reader.onload=function(){
      let img=document.getElementById('previewImage');
      if(!img){
        const c=document.getElementById('previewImageContainer');
        if(c){ img=document.createElement('img'); img.id='previewImage'; c.appendChild(img); }
      }
      if(img){ img.src=reader.result; img.style.opacity=0; setTimeout(()=>img.style.opacity=1,80); }
    };
    reader.readAsDataURL(file);
  }

  // Copy to clipboard
  if(copyBtn && docText){ 
    copyBtn.addEventListener('click',async()=>{ 
      try{ 
        await navigator.clipboard.writeText(docText.innerText||''); 
        const orig=copyBtn.textContent;
        copyBtn.textContent='Copied'; 
        setTimeout(()=>copyBtn.textContent=orig,1600);
      }catch(e){console.warn(e)} 
    }); 
  }

  // Download TXT
  if(downloadTxtBtn && docText){ 
    downloadTxtBtn.addEventListener('click',()=>{ 
      const blob=new Blob([docText.innerText||''],{type:'text/plain'}); 
      const url=URL.createObjectURL(blob); 
      const a=document.createElement('a'); 
      a.href=url; 
      a.download='ocr-document.txt'; 
      document.body.appendChild(a); 
      a.click(); 
      a.remove(); 
      URL.revokeObjectURL(url); 
    }); 
  }

  // Download PDF
  if(downloadPdfBtn && docText){ 
    downloadPdfBtn.addEventListener('click',async()=>{ 
      try {
        const text=docText.innerText||'';
        const response=await fetch('/api/download-pdf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text})});
        if(!response.ok) throw new Error('PDF generation failed');
        const blob=await response.blob();
        const url=URL.createObjectURL(blob);
        const a=document.createElement('a');
        a.href=url;
        a.download='ocr-document.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      }catch(e){console.warn('PDF download error:',e); alert('Could not generate PDF');}
    });
  }

  // Download JSON
  if(downloadJsonBtn && docText){ 
    downloadJsonBtn.addEventListener('click',()=>{ 
      const data={text:docText.innerText||'',timestamp:new Date().toISOString(),format:'ocr-extracted'}; 
      const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}); 
      const url=URL.createObjectURL(blob); 
      const a=document.createElement('a'); 
      a.href=url; 
      a.download='ocr-document.json'; 
      document.body.appendChild(a); 
      a.click(); 
      a.remove(); 
      URL.revokeObjectURL(url); 
    }); 
  }

  // Toggle bounding boxes
  if(toggleBoxes){ toggleBoxes.addEventListener('change',()=>{ const container=document.getElementById('previewImageContainer'); if(container) container.classList.toggle('show-boxes',toggleBoxes.checked); }); }
});
