import { useState, useEffect } from 'react';
import { CarsProvider, useCars } from './context/CarsContext';
import { initializeGemini, analyzeCarImages } from './services/geminiService';
import Home from './components/Home';
import AddCar from './components/AddCar';
import AnalysisResult from './components/AnalysisResult';
import CarDetails from './components/CarDetails.tsx';
import type { Car, GeminiAnalysisResult } from './types/car';
import './App.css';

type AppView = 'home' | 'add-car' | 'analysis-result' | 'view-car';

function AppContent() {
  const { addCar, getCar, deleteCar } = useCars();
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [analysisResult, setAnalysisResult] = useState<GeminiAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedCarId, setSelectedCarId] = useState<string | null>(null);

  const selectedCar = selectedCarId ? getCar(selectedCarId) : null;

  // تهيئة Gemini عند بدء التطبيق
  useEffect(() => {
    try {
      initializeGemini();
    } catch (error) {
      console.error('تحذير: Gemini API Key غير موجود');
    }
  }, []);

  const handleAddCarMethodSelect = async (method: 'manual' | 'ai', images?: File[]) => {
    if (method === 'manual') {
      // TODO: يمكن إضافة نموذج الإضافة اليدوية لاحقاً
      alert('سيتم إضافة النموذج اليدوي قريباً');
      setCurrentView('home');
    } else if (method === 'ai' && images) {
      // تحليل الصور بشكل ذكي
      setIsAnalyzing(true);
      
      try {
        const result = await analyzeCarImages(images);
        setAnalysisResult(result);
        
        // تحويل الصور لمعاينة
        const previews = await Promise.all(
          images.map(file => {
            return new Promise<string>((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.readAsDataURL(file);
            });
          })
        );
        setImagePreviews(previews);
        
        setCurrentView('analysis-result');
      } catch (error) {
        console.error('خطأ في التحليل:', error);
        alert('فشل تحليل الصور. الرجاء التأكد من API Key والمحاولة مرة أخرى.\n\n' + error);
        setCurrentView('home');
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  const handleSaveAnalysisResult = (result: GeminiAnalysisResult) => {
    const newCar: Car = {
      id: Date.now().toString(),
      make: result.make,
      model: result.model,
      year: result.year,
      color: result.color,
      colorAr: result.colorAr,
      workingParts: result.workingParts,
      damagedParts: result.damagedParts,
      images: imagePreviews,
      notes: result.notes,
      addedDate: new Date().toISOString(),
      addMethod: 'ai',
    };

    addCar(newCar);
    setSelectedCarId(newCar.id);
    setCurrentView('view-car');
    setAnalysisResult(null);
    setImagePreviews([]);
  };

  const handleViewCar = (car: Car) => {
    setSelectedCarId(car.id);
    setCurrentView('view-car');
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    setSelectedCarId(null);
  };

  const handleDeleteCar = (carId: string) => {
    const confirmed = window.confirm('هل أنت متأكد من حذف هذه السيارة؟ لا يمكن التراجع.');
    if (!confirmed) {
      return;
    }
    deleteCar(carId);
    handleBackToHome();
  };

  const handleMethodSelectOnly = (method: 'manual' | 'ai') => {
    void handleAddCarMethodSelect(method);
  };

  return (
    <div className="app">
      {isAnalyzing && (
        <div className="loading-overlay">
          <div className="loading-content">
            <div className="spinner"></div>
            <h2>🤖 جاري تحليل الصور...</h2>
            <p>الرجاء الانتظار، قد يستغرق ذلك بضع ثوانٍ</p>
          </div>
        </div>
      )}

      {currentView === 'home' && (
        <Home
          onAddCar={() => setCurrentView('add-car')}
          onViewCar={handleViewCar}
        />
      )}

      {currentView === 'add-car' && (
        <AddCar
          onMethodSelect={handleMethodSelectOnly}
          onImagesCapture={(images) => {
            void handleAddCarMethodSelect('ai', images);
          }}
        />
      )}

      {currentView === 'analysis-result' && analysisResult && (
        <AnalysisResult
          result={analysisResult}
          images={imagePreviews}
          onSave={handleSaveAnalysisResult}
          onCancel={() => {
            handleBackToHome();
            setAnalysisResult(null);
            setImagePreviews([]);
          }}
        />
      )}

      {currentView === 'view-car' && (
        selectedCar ? (
          <CarDetails
            car={selectedCar}
            onBack={handleBackToHome}
            onDelete={handleDeleteCar}
          />
        ) : (
          <div className="missing-car-state">
            <div className="card">
              <h2>⚠️ لم يتم العثور على السيارة</h2>
              <p>ربما تم حذفها أو حدث خطأ غير متوقع.</p>
              <button className="btn btn-primary mt-2" onClick={handleBackToHome}>
                ← العودة للرئيسية
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}

function App() {
  return (
    <CarsProvider>
      <AppContent />
    </CarsProvider>
  );
}

export default App;
