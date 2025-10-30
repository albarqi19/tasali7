import React, { useState } from 'react';
import type { GeminiAnalysisResult } from '../types/car';
import './AnalysisResult.css';

interface AnalysisResultProps {
  result: GeminiAnalysisResult;
  images: string[];
  onSave: (result: GeminiAnalysisResult) => void;
  onCancel: () => void;
}

const AnalysisResult: React.FC<AnalysisResultProps> = ({
  result,
  images,
  onSave,
  onCancel,
}) => {
  const [editedResult, setEditedResult] = useState<GeminiAnalysisResult>(result);
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    onSave(editedResult);
  };

  const updateBasicInfo = (field: keyof GeminiAnalysisResult, value: string | number) => {
    setEditedResult(prev => ({ ...prev, [field]: value }));
  };

  const removePart = (listType: 'workingParts' | 'damagedParts', index: number) => {
    setEditedResult(prev => ({
      ...prev,
      [listType]: prev[listType].filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="analysis-result-container">
      <div className="result-header">
        <h1>📋 نتيجة التحليل</h1>
        <div className="confidence-badge">
          <span>نسبة الثقة: {Math.round(editedResult.confidence * 100)}%</span>
        </div>
      </div>

      {/* الصور الملتقطة */}
      <div className="captured-images">
        <h3>📸 الصور الملتقطة</h3>
        <div className="images-carousel">
          {images.map((img, index) => (
            <img key={index} src={img} alt={`صورة ${index + 1}`} />
          ))}
        </div>
      </div>

      {/* معلومات السيارة الأساسية */}
      <div className="card basic-info">
        <div className="card-header">
          <h2>🚗 معلومات السيارة</h2>
          {!isEditing && (
            <button className="btn btn-secondary" onClick={() => setIsEditing(true)}>
              ✏️ تعديل
            </button>
          )}
        </div>

        <div className="info-grid">
          <div className="info-item">
            <label>الماركة:</label>
            {isEditing ? (
              <input
                type="text"
                className="input-field"
                value={editedResult.make}
                onChange={e => updateBasicInfo('make', e.target.value)}
              />
            ) : (
              <span>{editedResult.make}</span>
            )}
          </div>

          <div className="info-item">
            <label>الموديل:</label>
            {isEditing ? (
              <input
                type="text"
                className="input-field"
                value={editedResult.model}
                onChange={e => updateBasicInfo('model', e.target.value)}
              />
            ) : (
              <span>{editedResult.model}</span>
            )}
          </div>

          <div className="info-item">
            <label>السنة:</label>
            {isEditing ? (
              <input
                type="number"
                className="input-field"
                value={editedResult.year || ''}
                onChange={e => updateBasicInfo('year', parseInt(e.target.value) || 0)}
              />
            ) : (
              <span>{editedResult.year || 'غير محدد'}</span>
            )}
          </div>

          <div className="info-item">
            <label>اللون:</label>
            {isEditing ? (
              <input
                type="text"
                className="input-field"
                value={editedResult.colorAr}
                onChange={e => updateBasicInfo('colorAr', e.target.value)}
              />
            ) : (
              <span>{editedResult.colorAr}</span>
            )}
          </div>
        </div>

        {editedResult.notes && (
          <div className="notes-section">
            <label>ملاحظات عامة:</label>
            <p>{editedResult.notes}</p>
          </div>
        )}
      </div>

      {/* القطع المتوفرة */}
      <div className="card parts-section working-parts">
        <h3>✅ القطع المتوفرة للبيع ({editedResult.workingParts.length})</h3>
        {editedResult.workingParts.length === 0 ? (
          <p className="empty-state">لم يتم العثور على قطع سليمة</p>
        ) : (
          <div className="parts-list">
            {editedResult.workingParts.map((part, index) => (
              <div key={index} className="part-item">
                <div className="part-info">
                  <strong>{part.nameAr}</strong>
                  <span className="part-name-en">{part.name}</span>
                  {part.notes && <p className="part-notes">{part.notes}</p>}
                </div>
                {isEditing && (
                  <div className="part-actions">
                    <button
                      className="btn-icon danger"
                      onClick={() => removePart('workingParts', index)}
                      title="حذف"
                    >
                      🗑️
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* أزرار الحفظ */}
      <div className="action-buttons">
        {isEditing && (
          <button className="btn btn-secondary" onClick={() => setIsEditing(false)}>
            إلغاء التعديل
          </button>
        )}
        <button className="btn btn-success btn-lg btn-block" onClick={handleSave}>
          💾 حفظ السيارة
        </button>
        <button className="btn btn-secondary" onClick={onCancel}>
          إلغاء
        </button>
      </div>
    </div>
  );
};

export default AnalysisResult;
