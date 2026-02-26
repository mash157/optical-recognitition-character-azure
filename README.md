# 🔎 Optical Character Recognition (OCR) Studio  
### Azure AI Vision + Flask Web Application

A premium OCR web application built using **Azure Cognitive Services (Vision API)** and **Flask**.

This project extracts text from images, displays structured results beautifully in the UI, and allows exporting the extracted text as a PDF document.

---

## 🚀 Features

- 📤 Upload Image (JPG, PNG, TIFF, BMP)
- 🔍 Extract text using Azure AI Vision Read API
- 🖼 Live uploaded image preview
- 📄 Cleanly formatted OCR output
- 📥 Download extracted text as PDF
- 🌙 Premium dark UI (not default AI blue theme)
- ⚡ Lightweight and modular Flask backend

---

## 🖼 Application Screenshots
## 🌙 Dark Mode UI
![Dark UI](AI-900-AIFundamentals-main/docs/home-dark.png)

---

## 📄 OCR Result View
![OCR Result](AI-900-AIFundamentals-main/docs/results.png)

---

## 📥 Download Options
![Downloads Panel](AI-900-AIFundamentals-main/docs/downloads.png)


## 🏗 Project Structure

```
optical-character-recognition-azure/
│
├── ocr.py
├── templates/
│   ├── base.html
│   └── index.html
│
├── static/
│   ├── css/
│   │   └── ocr.css
│   ├── js/
│   │   └── ocr.js
│   └── uploads/
│
├── docs/
│   ├── home-dark.png
│   ├── results.png
│   └── downloads.png
│
├── requirements.txt
├── .gitignore
└── README.md
```

---

## ⚙️ Setup Instructions

### 1️⃣ Clone Repository

```bash
git clone https://github.com/mash157/optical-character-recognition-azure.git
cd optical-character-recognition-azure
```

---

### 2️⃣ Create Virtual Environment

```bash
python -m venv .venv
```

Activate environment:

**Windows (PowerShell):**
```powershell
.venv\Scripts\activate
```

---

### 3️⃣ Install Dependencies

```bash
pip install -r requirements.txt
```

If requirements file is missing:

```bash
pip install flask requests reportlab
```

---

### 4️⃣ Set Azure Environment Variables

You must configure:

- `AZURE_OCR_KEY`
- `AZURE_OCR_ENDPOINT`

Temporary (PowerShell):

```powershell
$env:AZURE_OCR_KEY="YOUR_AZURE_KEY"
$env:AZURE_OCR_ENDPOINT="https://your-resource-name.cognitiveservices.azure.com/"
```

Permanent:

```powershell
setx AZURE_OCR_KEY "YOUR_AZURE_KEY"
setx AZURE_OCR_ENDPOINT "https://your-resource-name.cognitiveservices.azure.com/"
```

Restart PowerShell after using `setx`.

---

### 5️⃣ Run Flask Application

```bash
python ocr.py
```

Open in browser:

```
http://127.0.0.1:5000
```

---

## 🔐 Security

✔ API Keys stored securely in environment variables  
✔ No secrets committed to GitHub  
✔ Virtual environment excluded via `.gitignore`  

---

## 🧠 Technologies Used

- Python 3.x  
- Flask  
- Azure Cognitive Services (Vision Read API v3.2)  
- ReportLab (PDF generation)  
- HTML5 / CSS3 / JavaScript  

---

## 💎 UI Design Philosophy

Unlike typical AI dashboards that rely heavily on neon blue / purple gradients,  
this project follows a premium dark aesthetic:

- Elegant typography  
- Clean contrast hierarchy  
- Professional layout balance  
- Minimal distraction  

---

## 📌 Future Improvements

- Multi-language OCR support  
- Bounding box visual overlay  
- Confidence score display  
- Drag-and-drop uploads  
- Azure Form Recognizer integration  

---

## 📄 License

MIT License

---

## 👨‍💻 Author

Made with ❤️ by **Mash157**