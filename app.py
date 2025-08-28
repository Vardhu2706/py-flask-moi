from flask import Flask, render_template, send_from_directory
from pathlib import Path

app = Flask(__name__, static_folder="static", template_folder="templates")

@app.route("/")
def index():
    return render_template("index.html")

# Optional: if you want a clean URL to download the data files
@app.route("/download/<path:filename>")
def download(filename):
    data_dir = Path(app.root_path) / "static" / "data"
    return send_from_directory(data_dir, filename, as_attachment=True)

if __name__ == "__main__":
    app.run(debug=True)