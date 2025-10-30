import React, { useState, useRef } from 'react';
import './AddCar.css';

interface AddCarProps {
  onMethodSelect: (method: 'manual' | 'ai') => void;
  onImagesCapture?: (images: File[]) => void;
}

const AddCar: React.FC<AddCarProps> = ({ onMethodSelect, onImagesCapture }) => {
  const [selectedMethod, setSelectedMethod] = useState<'manual' | 'ai' | null>(null);
  const [capturedImages, setCapturedImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleMethodSelect = (method: 'manual' | 'ai') => {
    setSelectedMethod(method);
    if (method === 'manual') {
      onMethodSelect('manual');
    }
  };

  const handleImageCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    if (capturedImages.length + files.length > 4) {
      alert('الحد الأقصى 4 صور فقط');
      return;
    }

    const newImages = [...capturedImages, ...files].slice(0, 4);
    setCapturedImages(newImages);

    // إنشاء معاينات للصور
    const newPreviews: string[] = [];
    newImages.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result as string);
        if (newPreviews.length === newImages.length) {
          setPreviews([...newPreviews]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    const newImages = capturedImages.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);
    setCapturedImages(newImages);
    setPreviews(newPreviews);
  };

  const handleSubmit = () => {
    if (capturedImages.length === 0) {
      alert('الرجاء التقاط صورة واحدة على الأقل');
      return;
    }
    onMethodSelect('ai');
    if (onImagesCapture) {
      onImagesCapture(capturedImages);
    }
  };

  const openCamera = () => {
    cameraInputRef.current?.click();
  };

  const openGallery = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="add-car-container">
      <div className="add-car-header">
        <h1>🚗 إضافة سيارة جديدة</h1>
        <p>اختر طريقة الإضافة المناسبة</p>
      </div>

      {!selectedMethod && (
        <div className="method-selection">
          <div className="method-card" onClick={() => handleMethodSelect('manual')}>
            <div className="method-icon">✍️</div>
            <h3>إضافة يدوية</h3>
            <p>أدخل معلومات السيارة بنفسك</p>
          </div>

          <div className="method-card" onClick={() => handleMethodSelect('ai')}>
            <div className="method-icon">🤖</div>
            <h3>إضافة ذكية</h3>
            <p>استخدم الكاميرا والتحليل الذكي</p>
          </div>
        </div>
      )}

      {selectedMethod === 'ai' && (
        <div className="ai-capture-section">
          <div className="capture-instructions">
            <h3>📸 التقط صور السيارة</h3>
            <p>قم بتصوير السيارة من 4 جهات مختلفة للحصول على أفضل نتيجة</p>
            <ul>
              <li>📷 الجهة الأمامية</li>
              <li>📷 الجهة الخلفية</li>
              <li>📷 الجهة اليمنى</li>
              <li>📷 الجهة اليسرى</li>
            </ul>
          </div>

          <div className="capture-buttons">
            <button className="btn btn-primary btn-block" onClick={openCamera}>
              📸 التقاط صورة بالكاميرا
            </button>
            <button className="btn btn-secondary btn-block" onClick={openGallery}>
              🖼️ اختيار من المعرض
            </button>
          </div>

          <input
            type="file"
            ref={cameraInputRef}
            accept="image/*"
            capture="environment"
            onChange={handleImageCapture}
            style={{ display: 'none' }}
          />

          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            multiple
            onChange={handleImageCapture}
            style={{ display: 'none' }}
          />

          {previews.length > 0 && (
            <div className="images-preview">
              <h4>الصور الملتقطة ({capturedImages.length}/4)</h4>
              <div className="preview-grid">
                {previews.map((preview, index) => (
                  <div key={index} className="preview-item">
                    <img src={preview} alt={`معاينة ${index + 1}`} />
                    <button
                      className="remove-btn"
                      onClick={() => removeImage(index)}
                    >
                      ❌
                    </button>
                    <div className="image-label">صورة {index + 1}</div>
                  </div>
                ))}
              </div>

              <button
                className="btn btn-success btn-lg btn-block mt-2"
                onClick={handleSubmit}
              >
                🚀 تحليل ذكي للسيارة
              </button>
            </div>
          )}

          <button
            className="btn btn-secondary mt-2"
            onClick={() => setSelectedMethod(null)}
          >
            ← رجوع
          </button>
        </div>
      )}
    </div>
  );
};

export default AddCar;
