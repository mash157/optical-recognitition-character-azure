import os
import time
import requests
import json
from io import BytesIO
from pathlib import Path
from flask import Flask, render_template, request, redirect, url_for, flash, send_file
from werkzeug.utils import secure_filename
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.units import inch

# ====== CONFIGURATION (SECURE) ======
KEY = os.getenv('AZURE_OCR_KEY')
ENDPOINT = os.getenv('AZURE_OCR_ENDPOINT')

if not KEY:
    raise RuntimeError("AZURE_OCR_KEY environment variable not set.")

if not ENDPOINT:
    raise RuntimeError("AZURE_OCR_ENDPOINT environment variable not set.")

# API endpoint
ANALYZE_URL = ENDPOINT.rstrip('/') + "/vision/v3.2/read/analyze?language=en"

# App setup
BASE_DIR = Path(__file__).resolve().parent
UPLOAD_FOLDER = BASE_DIR / 'static' / 'uploads'
UPLOAD_FOLDER.mkdir(parents=True, exist_ok=True)

ALLOWED_EXT = {'png', 'jpg', 'jpeg', 'tiff', 'bmp'}

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = str(UPLOAD_FOLDER)
app.secret_key = os.environ.get('FLASK_SECRET', 'change-me-to-a-secure-value')

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXT

def analyze_image_bytes(image_bytes):
    headers = {
        'Ocp-Apim-Subscription-Key': KEY,
        'Content-Type': 'application/octet-stream'
    }
    resp = requests.post(ANALYZE_URL, headers=headers, data=image_bytes)
    resp.raise_for_status()
    operation_url = resp.headers.get('Operation-Location')
    if not operation_url:
        raise RuntimeError('No Operation-Location returned from Azure Read API')

    while True:
        r = requests.get(operation_url, headers={'Ocp-Apim-Subscription-Key': KEY})
        r.raise_for_status()
        j = r.json()
        status = j.get('status')
        if status == 'succeeded':
            return j
        if status == 'failed':
            raise RuntimeError('OCR failed')
        time.sleep(1)

def parse_read_result(result_json):
    pages = result_json.get('analyzeResult', {}).get('readResults', [])
    out = []
    for page in pages:
        lines = [ln.get('text', '') for ln in page.get('lines', [])]
        if lines:
            out.append('<p>' + '<br>'.join(lines) + '</p>')
    return '\n'.join(out)

@app.route('/', methods=['GET', 'POST'])
def index():
    image_url = None
    extracted_text = None
    error = None

    if request.method == 'POST':
        file = request.files.get('file')
        if not file or file.filename == '':
            flash('No file selected')
            return redirect(url_for('index'))

        if not allowed_file(file.filename):
            flash('Unsupported file type')
            return redirect(url_for('index'))

        filename = secure_filename(file.filename)
        save_path = UPLOAD_FOLDER / filename

        if save_path.exists():
            stem = save_path.stem
            suffix = save_path.suffix
            filename = f"{stem}-{int(time.time())}{suffix}"
            save_path = UPLOAD_FOLDER / filename

        file.save(save_path)
        image_url = url_for('static', filename=f'uploads/{filename}')

        try:
            with open(save_path, 'rb') as fh:
                result_json = analyze_image_bytes(fh.read())
            extracted_text = parse_read_result(result_json)
            flash('Document analyzed successfully!')
        except Exception as ex:
            error = str(ex)
            flash('OCR error: ' + error)

    return render_template('index.html', image_url=image_url, extracted_text=extracted_text, error=error)

@app.route('/api/download-pdf', methods=['POST'])
def download_pdf():
    data = request.get_json()
    text = data.get('text', '')

    pdf_buffer = BytesIO()
    doc = SimpleDocTemplate(pdf_buffer, pagesize=letter, topMargin=0.5*inch, bottomMargin=0.5*inch)

    styles = getSampleStyleSheet()
    story = []

    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=18,
        textColor='#0f172e',
        spaceAfter=12,
        fontName='Helvetica-Bold'
    )

    story.append(Paragraph('OCR Extracted Document', title_style))
    story.append(Spacer(1, 0.2*inch))

    body_style = ParagraphStyle(
        'CustomBody',
        parent=styles['BodyText'],
        fontSize=11,
        leading=16,
        textColor='#0f172e',
        alignment=4
    )

    for para_text in text.split('\n'):
        if para_text.strip():
            story.append(Paragraph(para_text, body_style))
            story.append(Spacer(1, 0.1*inch))

    doc.build(story)
    pdf_buffer.seek(0)

    return send_file(
        pdf_buffer,
        mimetype='application/pdf',
        as_attachment=True,
        download_name='ocr-document.pdf'
    )

if __name__ == '__main__':
    app.run(debug=True, port=5000)