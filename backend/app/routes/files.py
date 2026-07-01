from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
import pandas as pd
import os
import uuid
from ..core.database import get_db
from ..models.file import UploadedFile
from ..models.user import User
from .auth import get_current_user

router = APIRouter(prefix="/files", tags=["Files"])

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def analyze_dataframe(df: pd.DataFrame) -> dict:
    analytics = {}
    numeric_cols = df.select_dtypes(include=['number']).columns.tolist()
    categorical_cols = df.select_dtypes(include=['object', 'category']).columns.tolist()

    analytics["general"] = {
        "total_rows": len(df),
        "total_columns": len(df.columns),
        "numeric_columns": len(numeric_cols),
        "categorical_columns": len(categorical_cols),
        "missing_values": int(df.isnull().sum().sum())
    }

    if numeric_cols:
        stats = df[numeric_cols].describe().to_dict()
        analytics["numeric_stats"] = {
            col: {k: round(float(v), 2) for k, v in col_stats.items()}
            for col, col_stats in stats.items()
        }

    if categorical_cols:
        analytics["categorical_stats"] = {}
        for col in categorical_cols[:5]:
            value_counts = df[col].value_counts().head(10)
            analytics["categorical_stats"][col] = {
                "labels": [str(x) for x in value_counts.index.tolist()],
                "values": [int(v) for v in value_counts.values.tolist()]
            }

    if numeric_cols:
        sample = df[numeric_cols[:6]].head(50).fillna(0)
        analytics["chart_data"] = {
            "columns": numeric_cols[:6],
            "sample": sample.to_dict('records')
        }

    if len(numeric_cols) >= 2:
        corr = df[numeric_cols].corr().round(2)
        analytics["correlations"] = corr.fillna(0).to_dict()

    return analytics

@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Vérifier le fichier
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")
    
    # Vérifier l'extension
    ext = file.filename.split('.')[-1].lower()
    if ext not in ['csv', 'xlsx', 'xls']:
        raise HTTPException(status_code=400, detail="Only CSV and Excel files allowed")
    
    # Lire le contenu
    content = await file.read()
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="File is empty")
    
    # Sauvegarder
    file_id = str(uuid.uuid4())
    file_path = os.path.join(UPLOAD_DIR, f"{file_id}.{ext}")
    
    with open(file_path, "wb") as f:
        f.write(content)
    
    # Lire avec pandas
    try:
        if ext == 'csv':
            # Essayer plusieurs encodages
            for encoding in ['utf-8', 'latin-1', 'cp1252', 'iso-8859-1']:
                try:
                    df = pd.read_csv(file_path, encoding=encoding)
                    break
                except UnicodeDecodeError:
                    continue
        else:
            df = pd.read_excel(file_path)
    except Exception as e:
        os.remove(file_path)
        raise HTTPException(status_code=400, detail=f"Error reading file: {str(e)}")
    
    if df.empty:
        os.remove(file_path)
        raise HTTPException(status_code=400, detail="File has no data")
    
    # Analyser
    analytics = analyze_dataframe(df)
    
    # Sauvegarder en DB
    db_file = UploadedFile(
        filename=f"{file_id}.{ext}",
        original_name=file.filename,
        file_path=file_path,
        file_size=len(content),
        columns=df.columns.tolist(),
        row_count=len(df),
        analytics=analytics,
        owner_id=current_user.id
    )
    db.add(db_file)
    db.commit()
    db.refresh(db_file)
    
    return {
        "id": db_file.id,
        "filename": file.filename,
        "rows": len(df),
        "columns": df.columns.tolist(),
        "analytics": analytics
    }

@router.get("/")
def get_files(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    files = db.query(UploadedFile).filter(
        UploadedFile.owner_id == current_user.id
    ).order_by(UploadedFile.created_at.desc()).all()
    
    return [
        {
            "id": f.id,
            "filename": f.original_name,
            "rows": f.row_count,
            "columns": f.columns,
            "size": f.file_size,
            "created_at": f.created_at
        }
        for f in files
    ]

@router.get("/{file_id}/analytics")
def get_analytics(
    file_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    file = db.query(UploadedFile).filter(
        UploadedFile.id == file_id,
        UploadedFile.owner_id == current_user.id
    ).first()
    
    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    
    return {
        "id": file.id,
        "filename": file.original_name,
        "rows": file.row_count,
        "columns": file.columns,
        "analytics": file.analytics,
        "created_at": file.created_at
    }

@router.delete("/{file_id}")
def delete_file(
    file_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    file = db.query(UploadedFile).filter(
        UploadedFile.id == file_id,
        UploadedFile.owner_id == current_user.id
    ).first()
    
    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    
    if os.path.exists(file.file_path):
        os.remove(file.file_path)
    
    db.delete(file)
    db.commit()
    return {"message": "File deleted successfully"}