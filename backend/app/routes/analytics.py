from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..models.file import UploadedFile
from ..models.user import User
from .auth import get_current_user
import pandas as pd
import os
import tempfile
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch, cm
from reportlab.lib.enums import TA_CENTER, TA_LEFT
import json
from datetime import datetime

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/summary")
def get_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    files = db.query(UploadedFile).filter(
        UploadedFile.owner_id == current_user.id
    ).all()

    total_rows = sum(f.row_count or 0 for f in files)
    total_files = len(files)
    total_columns = sum(len(f.columns or []) for f in files)

    return {
        "total_files": total_files,
        "total_rows": total_rows,
        "total_columns": total_columns,
        "recent_files": [
            {
                "id": f.id,
                "filename": f.original_name,
                "rows": f.row_count,
                "created_at": f.created_at
            }
            for f in sorted(files, key=lambda x: x.created_at, reverse=True)[:5]
        ]
    }

@router.get("/file/{file_id}/stats")
def get_file_stats(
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

    analytics = file.analytics or {}

    return {
        "id": file.id,
        "filename": file.original_name,
        "rows": file.row_count,
        "columns": file.columns,
        "created_at": file.created_at,
        "general": analytics.get("general", {}),
        "numeric_stats": analytics.get("numeric_stats", {}),
        "categorical_stats": analytics.get("categorical_stats", {}),
        "chart_data": analytics.get("chart_data", {}),
        "correlations": analytics.get("correlations", {})
    }

@router.get("/file/{file_id}/chart/{chart_type}")
def get_chart_data(
    file_id: int,
    chart_type: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    file = db.query(UploadedFile).filter(
        UploadedFile.id == file_id,
        UploadedFile.owner_id == current_user.id
    ).first()

    if not file:
        raise HTTPException(status_code=404, detail="File not found")

    analytics = file.analytics or {}

    if chart_type == "bar":
        return {
            "type": "bar",
            "data": analytics.get("chart_data", {}).get("sample", [])[:30],
            "columns": analytics.get("chart_data", {}).get("columns", [])
        }

    elif chart_type == "pie":
        categorical = analytics.get("categorical_stats", {})
        if not categorical:
            raise HTTPException(status_code=404, detail="No categorical data")
        first_col = list(categorical.keys())[0]
        return {
            "type": "pie",
            "column": first_col,
            "labels": categorical[first_col]["labels"],
            "values": categorical[first_col]["values"]
        }

    elif chart_type == "line":
        return {
            "type": "line",
            "data": analytics.get("chart_data", {}).get("sample", [])[:50],
            "columns": analytics.get("chart_data", {}).get("columns", [])
        }

    elif chart_type == "correlation":
        return {
            "type": "correlation",
            "data": analytics.get("correlations", {})
        }

    elif chart_type == "stats":
        return {
            "type": "stats",
            "data": analytics.get("numeric_stats", {})
        }

    else:
        raise HTTPException(status_code=400, detail=f"Unknown chart type: {chart_type}")

@router.get("/file/{file_id}/export")
def export_analytics(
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

    analytics = file.analytics or {}

    return {
        "filename": file.original_name,
        "generated_at": file.created_at,
        "owner": current_user.username,
        "summary": {
            "total_rows": file.row_count,
            "total_columns": len(file.columns or []),
            "columns": file.columns,
            "missing_values": analytics.get("general", {}).get("missing_values", 0)
        },
        "numeric_analysis": analytics.get("numeric_stats", {}),
        "categorical_analysis": analytics.get("categorical_stats", {}),
        "correlations": analytics.get("correlations", {})
    }


# ===== NOUVEAU : EXPORT PDF =====
@router.get("/file/{file_id}/export-pdf")
def export_pdf(
    file_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Génère un rapport PDF complet pour le fichier analysé
    """
    file = db.query(UploadedFile).filter(
        UploadedFile.id == file_id,
        UploadedFile.owner_id == current_user.id
    ).first()

    if not file:
        raise HTTPException(status_code=404, detail="File not found")

    analytics = file.analytics or {}
    
    # Créer un fichier temporaire
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp_file:
        pdf_path = tmp_file.name

    # Styles
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#1a4a7a'),
        alignment=TA_CENTER,
        spaceAfter=30
    )
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=16,
        textColor=colors.HexColor('#1a4a7a'),
        spaceAfter=12,
        spaceBefore=20
    )
    subheading_style = ParagraphStyle(
        'CustomSubheading',
        parent=styles['Heading3'],
        fontSize=12,
        textColor=colors.HexColor('#4a6a8a'),
        spaceAfter=8
    )
    normal_style = styles['Normal']
    normal_style.fontSize = 10

    # Création du document
    doc = SimpleDocTemplate(
        pdf_path,
        pagesize=A4,
        rightMargin=72,
        leftMargin=72,
        topMargin=72,
        bottomMargin=72
    )

    story = []

    # ===== TITRE =====
    story.append(Paragraph(f"Rapport d'Analyse de Données", title_style))
    story.append(Paragraph(f"<b>Fichier :</b> {file.original_name}", normal_style))
    story.append(Paragraph(f"<b>Généré le :</b> {datetime.now().strftime('%d/%m/%Y à %H:%M')}", normal_style))
    story.append(Paragraph(f"<b>Analysé par :</b> {current_user.full_name or current_user.username}", normal_style))
    story.append(Spacer(1, 0.3 * inch))

    # ===== RÉSUMÉ GÉNÉRAL =====
    story.append(Paragraph("1. Résumé Général", heading_style))
    
    general = analytics.get("general", {})
    summary_data = [
        ["Métrique", "Valeur"],
        ["Nombre de lignes", str(general.get("total_rows", 0))],
        ["Nombre de colonnes", str(general.get("total_columns", 0))],
        ["Colonnes numériques", str(general.get("numeric_columns", 0))],
        ["Colonnes catégorielles", str(general.get("categorical_columns", 0))],
        ["Valeurs manquantes", str(general.get("missing_values", 0))],
    ]
    
    summary_table = Table(summary_data, colWidths=[3*inch, 2*inch])
    summary_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (1, 0), colors.HexColor('#1a4a7a')),
        ('TEXTCOLOR', (0, 0), (1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (1, 0), 'CENTER'),
        ('FONTNAME', (0, 0), (1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (1, 0), 12),
        ('BOTTOMPADDING', (0, 0), (1, 0), 12),
        ('BACKGROUND', (0, 1), (1, -1), colors.HexColor('#f0f4f8')),
        ('TEXTCOLOR', (0, 1), (1, -1), colors.HexColor('#1a2744')),
        ('ALIGN', (0, 1), (1, -1), 'LEFT'),
        ('FONTNAME', (0, 1), (1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 1), (1, -1), 10),
        ('BOTTOMPADDING', (0, 1), (1, -1), 8),
        ('GRID', (0, 0), (1, -1), 1, colors.HexColor('#d0d8e0')),
        ('ROWBACKGROUNDS', (0, 1), (1, -1), [colors.HexColor('#f8fafc'), colors.HexColor('#eef2f6')]),
    ]))
    story.append(summary_table)
    story.append(Spacer(1, 0.2 * inch))

    # ===== STATISTIQUES NUMÉRIQUES =====
    numeric_stats = analytics.get("numeric_stats", {})
    if numeric_stats:
        story.append(Paragraph("2. Statistiques Numériques", heading_style))
        
        # Créer un tableau des stats
        columns = list(numeric_stats.keys())[:10]  # Limiter à 10 colonnes
        stats_data = [["Colonne", "Moyenne", "Écart-type", "Min", "Max", "25%", "50%", "75%"]]
        
        for col in columns:
            stats = numeric_stats[col]
            stats_data.append([
                col[:20] + "..." if len(col) > 20 else col,
                f"{stats.get('mean', 0):.2f}",
                f"{stats.get('std', 0):.2f}",
                f"{stats.get('min', 0):.2f}",
                f"{stats.get('max', 0):.2f}",
                f"{stats.get('25%', 0):.2f}",
                f"{stats.get('50%', 0):.2f}",
                f"{stats.get('75%', 0):.2f}",
            ])
        
        stats_table = Table(stats_data, colWidths=[1.5*inch, 1*inch, 1*inch, 0.8*inch, 0.8*inch, 0.8*inch, 0.8*inch, 0.8*inch])
        stats_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a4a7a')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 9),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 10),
            ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#f8fafc')),
            ('TEXTCOLOR', (0, 1), (-1, -1), colors.HexColor('#1a2744')),
            ('ALIGN', (0, 1), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 8),
            ('BOTTOMPADDING', (0, 1), (-1, -1), 6),
            ('TOPPADDING', (0, 1), (-1, -1), 6),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#d0d8e0')),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#f8fafc'), colors.HexColor('#eef2f6')]),
        ]))
        story.append(stats_table)
        story.append(Spacer(1, 0.2 * inch))

    # ===== DISTRIBUTIONS CATÉGORIELLES =====
    categorical_stats = analytics.get("categorical_stats", {})
    if categorical_stats:
        story.append(Paragraph("3. Distributions Catégorielles", heading_style))
        
        for col_name, col_data in list(categorical_stats.items())[:3]:  # Limiter à 3 colonnes
            story.append(Paragraph(f"<b>{col_name}</b>", subheading_style))
            
            # Top 10 des catégories
            cat_data = [["Catégorie", "Fréquence"]]
            labels = col_data.get("labels", [])[:10]
            values = col_data.get("values", [])[:10]
            
            for i in range(min(len(labels), len(values))):
                cat_data.append([str(labels[i]), str(values[i])])
            
            cat_table = Table(cat_data, colWidths=[3*inch, 1.5*inch])
            cat_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#4a6a8a')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 10),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
                ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#f8fafc')),
                ('TEXTCOLOR', (0, 1), (-1, -1), colors.HexColor('#1a2744')),
                ('ALIGN', (0, 1), (-1, -1), 'LEFT'),
                ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
                ('FONTSIZE', (0, 1), (-1, -1), 9),
                ('BOTTOMPADDING', (0, 1), (-1, -1), 6),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#d0d8e0')),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#f8fafc'), colors.HexColor('#eef2f6')]),
            ]))
            story.append(cat_table)
            story.append(Spacer(1, 0.1 * inch))

    # ===== CORRÉLATIONS =====
    correlations = analytics.get("correlations", {})
    if correlations:
        story.append(Paragraph("4. Matrice de Corrélation", heading_style))
        story.append(Paragraph(
            "Les corrélations montrent les relations entre les variables numériques. "
            "Une valeur proche de 1 indique une forte corrélation positive, "
            "proche de -1 une forte corrélation négative.",
            normal_style
        ))
        story.append(Spacer(1, 0.1 * inch))
        
        # Limiter la matrice pour éviter les énormes tableaux
        cols = list(correlations.keys())[:8]
        corr_data = [[""] + [c[:10] + "..." if len(c) > 10 else c for c in cols]]
        
        for col1 in cols:
            row = [col1[:10] + "..." if len(col1) > 10 else col1]
            for col2 in cols:
                val = correlations.get(col1, {}).get(col2, 0)
                row.append(f"{val:.2f}" if val else "—")
            corr_data.append(row)
        
        corr_table = Table(corr_data, colWidths=[1*inch] + [0.8*inch] * len(cols))
        corr_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a4a7a')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 8),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
            ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#f8fafc')),
            ('TEXTCOLOR', (0, 1), (-1, -1), colors.HexColor('#1a2744')),
            ('ALIGN', (0, 1), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 7),
            ('BOTTOMPADDING', (0, 1), (-1, -1), 4),
            ('TOPPADDING', (0, 1), (-1, -1), 4),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#d0d8e0')),
        ]))
        story.append(corr_table)

    # ===== PIED DE PAGE =====
    story.append(Spacer(1, 0.5 * inch))
    story.append(Paragraph(
        f"Rapport généré automatiquement par DataMind Analytics - {datetime.now().strftime('%d/%m/%Y')}",
        ParagraphStyle(
            'Footer',
            parent=styles['Normal'],
            fontSize=8,
            textColor=colors.HexColor('#8a9ab0'),
            alignment=TA_CENTER
        )
    ))

    # Générer le PDF
    doc.build(story)

    # Retourner le fichier
    return FileResponse(
        pdf_path,
        media_type="application/pdf",
        filename=f"rapport_{file.original_name.split('.')[0]}_{datetime.now().strftime('%Y%m%d')}.pdf"
    )