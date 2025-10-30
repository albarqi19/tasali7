import React, { useState } from 'react';
import { useCars } from '../context/CarsContext';
import type { Car } from '../types/car';
import './Home.css';

interface HomeProps {
  onAddCar: () => void;
  onViewCar: (car: Car) => void;
}

const Home: React.FC<HomeProps> = ({ onAddCar, onViewCar }) => {
  const { cars, searchCars, filterCars } = useCars();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMake, setFilterMake] = useState('');
  const [filterModel, setFilterModel] = useState('');
  const [filteredCars, setFilteredCars] = useState<Car[]>(cars);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setFilteredCars(cars);
    } else {
      setFilteredCars(searchCars(query));
    }
  };

  const handleFilter = () => {
    const filters: any = {};
    if (filterMake) filters.make = filterMake;
    if (filterModel) filters.model = filterModel;
    
    if (Object.keys(filters).length === 0) {
      setFilteredCars(cars);
    } else {
      setFilteredCars(filterCars(filters));
    }
  };

  const clearFilters = () => {
    setFilterMake('');
    setFilterModel('');
    setSearchQuery('');
    setFilteredCars(cars);
  };

  // الحصول على قائمة الماركات الفريدة
  const uniqueMakes = Array.from(new Set(cars.map(car => car.make)));
  const uniqueModels = Array.from(
    new Set(
      cars
        .filter(car => !filterMake || car.make === filterMake)
        .map(car => car.model)
    )
  );

  React.useEffect(() => {
    setFilteredCars(cars);
  }, [cars]);

  return (
    <div className="home-container">
      <div className="home-header">
        <h1> تشاليح وليد</h1>
        <p>إدارة ذكية لقطع غيار السيارات</p>
      </div>

      <button className="btn btn-primary btn-lg btn-block add-car-btn" onClick={onAddCar}>
        ➕ إضافة سيارة جديدة
      </button>

      {/* البحث والفلترة */}
      <div className="search-filter-section card">
        <div className="search-box">
          <input
            type="text"
            className="input-field"
            placeholder="🔍 ابحث عن سيارة أو قطعة..."
            value={searchQuery}
            onChange={e => handleSearch(e.target.value)}
          />
        </div>

        <div className="filter-box">
          <h4>🔎 فلترة متقدمة</h4>
          <div className="filter-grid">
            <select
              className="input-field"
              value={filterMake}
              onChange={e => setFilterMake(e.target.value)}
            >
              <option value="">-- اختر الماركة --</option>
              {uniqueMakes.map(make => (
                <option key={make} value={make}>
                  {make}
                </option>
              ))}
            </select>

            <select
              className="input-field"
              value={filterModel}
              onChange={e => setFilterModel(e.target.value)}
              disabled={!filterMake}
            >
              <option value="">-- اختر الموديل --</option>
              {uniqueModels.map(model => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-actions">
            <button className="btn btn-primary" onClick={handleFilter}>
              تطبيق الفلتر
            </button>
            <button className="btn btn-secondary" onClick={clearFilters}>
              مسح الفلتر
            </button>
          </div>
        </div>
      </div>

      {/* قائمة السيارات */}
      <div className="cars-section">
        <h3>
          📋 السيارات المتوفرة ({filteredCars.length})
        </h3>

        {filteredCars.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🚗</div>
            <h3>لا توجد سيارات</h3>
            <p>ابدأ بإضافة سيارة جديدة</p>
            <button className="btn btn-primary" onClick={onAddCar}>
              ➕ إضافة أول سيارة
            </button>
          </div>
        ) : (
          <div className="cars-grid">
            {filteredCars.map(car => (
              <div
                key={car.id}
                className="car-card"
                onClick={() => onViewCar(car)}
              >
                <div className="car-image">
                  {car.images.length > 0 ? (
                    <img src={car.images[0]} alt={`${car.make} ${car.model}`} />
                  ) : (
                    <div className="no-image">📷</div>
                  )}
                  <div className="car-badge">
                    {car.addMethod === 'ai' ? '🤖 ذكي' : '✍️ يدوي'}
                  </div>
                </div>

                <div className="car-info">
                  <h4>
                    {car.make} {car.model}
                  </h4>
                  <div className="car-details">
                    <span className="car-year">{car.year || 'غير محدد'}</span>
                    <span className="car-color">{car.colorAr}</span>
                  </div>

                  <div className="car-parts-summary">
                    <div className="parts-count working">
                      <span>✅ {car.workingParts.length}</span>
                      <span className="label">قطع متوفرة</span>
                    </div>
                  </div>

                  <div className="car-date">
                    تاريخ الإضافة: {new Date(car.addedDate).toLocaleDateString('ar-SA')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
