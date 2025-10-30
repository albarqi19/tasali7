import React from 'react';
import type { Car, CarPart } from '../types/car';
import './CarDetails.css';

interface CarDetailsProps {
  car: Car;
  onBack: () => void;
  onDelete: (carId: string) => void;
}

const CarDetails: React.FC<CarDetailsProps> = ({ car, onBack, onDelete }) => {
  const addedDate = new Date(car.addedDate).toLocaleDateString('ar-SA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const renderPart = (part: CarPart, index: number, variant: 'good' | 'bad') => {
    const badgeLabel = variant === 'good' ? 'سليمة' : part.condition === 'missing' ? 'مفقودة' : 'تالفه';
    const badgeClass = variant === 'good' ? 'badge-success' : part.condition === 'missing' ? 'badge-gray' : 'badge-danger';

    return (
      <div className="part-card" key={`${part.name}-${index}`}>
        <div className="part-card-header">
          <div className="part-title-group">
            <strong>{part.nameAr}</strong>
            <span className="part-title-en">{part.name}</span>
          </div>
          <span className={`badge ${badgeClass}`}>{badgeLabel}</span>
        </div>
        {part.notes && <p className="part-notes">{part.notes}</p>}
      </div>
    );
  };

  return (
    <div className="car-details-container">
      <div className="car-details-topbar">
        <button className="btn btn-secondary" onClick={onBack}>
          ← رجوع
        </button>
        <div className="car-topbar-title">
          <h1>
            {car.make} {car.model}
          </h1>
          <span className="car-topbar-sub">موديل {car.year || 'غير محدد'} · {car.colorAr}</span>
        </div>
        <button className="btn btn-danger" onClick={() => onDelete(car.id)}>
          🗑️ حذف
        </button>
      </div>

      <section className="card car-summary-card">
        <div className="car-summary-grid">
          <div className="summary-main">
            <div className="summary-title">بيانات السيارة</div>
            <div className="summary-info">
              <span className="summary-chip">الماركة: {car.make}</span>
              <span className="summary-chip">الموديل: {car.model}</span>
              <span className="summary-chip">السنة: {car.year || 'غير محدد'}</span>
              <span className="summary-chip">اللون: {car.colorAr}</span>
            </div>
            <div className="summary-meta">
              <span>تاريخ الإضافة: {addedDate}</span>
              <span>طريقة الإضافة: {car.addMethod === 'ai' ? '🤖 ذكية' : '✍️ يدوية'}</span>
            </div>
          </div>
          <div className="summary-stats">
            <div className="stat-card good">
              <strong>{car.workingParts.length}</strong>
              <span>قطع متوفرة</span>
            </div>
          </div>
        </div>
      </section>

      {car.images.length > 0 && (
        <section className="card car-gallery">
          <h2>📷 صور السيارة</h2>
          <div className="gallery-main">
            <img src={car.images[0]} alt={`${car.make} ${car.model}`} />
          </div>
          {car.images.length > 1 && (
            <div className="gallery-thumbs">
              {car.images.map((image, index) => (
                <img key={index} src={image} alt={`صورة ${index + 1}`} />
              ))}
            </div>
          )}
        </section>
      )}

      <section className="card parts-section">
        <div className="section-header good">
          <h2>✅ القطع المتوفرة للبيع</h2>
          <span>{car.workingParts.length} قطعة</span>
        </div>
        {car.workingParts.length === 0 ? (
          <p className="empty-state">لا توجد قطع متوفرة</p>
        ) : (
          <div className="parts-grid">
            {car.workingParts.map((part, index) => renderPart(part, index, 'good'))}
          </div>
        )}
      </section>

      {car.notes && (
        <section className="card notes-section">
          <h2>📝 ملاحظات إضافية</h2>
          <p>{car.notes}</p>
        </section>
      )}
    </div>
  );
};

export default CarDetails;
