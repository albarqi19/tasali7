import { GoogleGenerativeAI } from '@google/generative-ai';
import type { GeminiAnalysisResult, CarPart } from '../types/car';

// ⚠️ يجب إضافة API Key في ملف .env
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

let genAI: GoogleGenerativeAI | null = null;

export const initializeGemini = (apiKey?: string) => {
  const key = apiKey || API_KEY;
  if (!key) {
    throw new Error('Gemini API Key مفقود! الرجاء إضافته في ملف .env');
  }
  genAI = new GoogleGenerativeAI(key);
};

/**
 * البرومبت الاحترافي المتقن لتحليل السيارات 🎯
 * مصمم خصيصاً لتشاليح السيارات - التركيز على القطع السليمة القابلة للبيع
 */
const CAR_ANALYSIS_PROMPT = `أنت خبير تقييم قطع غيار السيارات في سوق التشاليح.

مهمتك: تحليل صور السيارة وتحديد القطع السليمة القابلة للاستفادة منها وإعادة بيعها.

1. **معلومات السيارة:**
   - الماركة (Make): تويوتا، مازدا، هوندا، نيسان، فورد، شيفروليه، الخ
   - الموديل (Model): كامري، كورولا، سيفيك، ألتيما، الخ
   - السنة (Year): حسب التصميم
   - اللون الخارجي

2. **القطع السليمة - الأولوية للقطع القابلة للبيع:**
   🎯 **ركز فقط على القطع السليمة والصالحة للاستخدام**
   
   معايير القطع السليمة:
   - حالة ممتازة: 100% سليمة، بدون أي عيوب
   - حالة جيدة جداً: 90%+ سليمة، خدوش سطحية بسيطة جداً مقبولة
   - حالة جيدة: 80%+ سليمة، استخدام عادي بدون أضرار جوهرية
   
   ⚠️ لا تذكر القطع التالفة أو المفقودة أو المكسورة أبداً
   ⚠️ لا تذكر القطع الداخلية غير المرئية إذا لم تكن واضحة
   
   القطع الشائعة القابلة للبيع:
   - خارجية: صدامات، أبواب، رفارف، غطاء محرك، مصابيح، مرايا، زجاج، سقف، صندوق خلفي
   - عجلات: الإطارات والجنوط (إذا كانت سليمة)
   - داخلية: مقاعد، تابلوه، عجلة قيادة (إذا ظهرت في الصور)

3. **تقييم الحالة:**
   - condition: "working" فقط للقطع السليمة
   - notes: اذكر نسبة الحالة (100%، 95%، 90%، 85%، 80%) مع ملاحظة مختصرة

**تنسيق الرد - JSON فقط:**

{
  "make": "الماركة",
  "model": "الموديل",
  "year": السنة أو null,
  "color": "اللون بالإنجليزية",
  "colorAr": "اللون بالعربية",
  "confidence": 0.0 إلى 1.0,
  "workingParts": [
    {
      "name": "Part Name",
      "nameAr": "اسم القطعة",
      "condition": "working",
      "notes": "95% - حالة ممتازة"
    }
  ],
  "damagedParts": [],
  "notes": "ملخص القطع المتوفرة"
}

**قواعد حاسمة:**
- أعد JSON فقط بدون نص إضافي أو markdown
- damagedParts يجب أن يكون مصفوفة فارغة []
- اذكر فقط القطع السليمة الواضحة في الصور
- كل قطعة يجب أن تكون 80%+ حالة جيدة على الأقل
- اذكر نسبة الحالة في notes (100%، 95%، 90%، 85%، 80%)

حلل الصور وأعد JSON للقطع السليمة فقط:`;

/**
 * تحويل الصور إلى Base64
 */
const imageToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      // إزالة البادئة data:image/...;base64,
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * تحليل السيارة باستخدام Gemini AI
 * @param images - مصفوفة من ملفات الصور (حد أقصى 4 صور)
 * @returns نتيجة التحليل
 */
export const analyzeCarImages = async (
  images: File[]
): Promise<GeminiAnalysisResult> => {
  if (!genAI) {
    throw new Error('Gemini غير مهيأ! استخدم initializeGemini() أولاً');
  }

  if (images.length === 0) {
    throw new Error('يجب إرفاق صورة واحدة على الأقل');
  }

  if (images.length > 4) {
    throw new Error('الحد الأقصى 4 صور');
  }

  try {
    // استخدام نموذج gemini-2.5-flash الأحدث للرؤية والسرعة
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      generationConfig: {
        temperature: 0.4, // دقة أعلى، إبداع أقل
        topK: 32,
        topP: 1,
        maxOutputTokens: 8192, // زيادة لتجنب القطع
      },
    });

    // تحويل جميع الصور إلى Base64
    const imageParts = await Promise.all(
      images.map(async (image) => {
        const base64Data = await imageToBase64(image);
        return {
          inlineData: {
            data: base64Data,
            mimeType: image.type,
          },
        };
      })
    );

    // إرسال البرومبت مع الصور
    const result = await model.generateContent([
      CAR_ANALYSIS_PROMPT,
      ...imageParts,
    ]);

    const response = await result.response;
    const text = response.text();
    
    console.log('📥 رد Gemini الخام:', text);
    console.log('📊 طول الرد:', text.length, 'حرف');
    
    // تنظيف الرد وإزالة أي نص إضافي قبل أو بعد JSON
    let cleanedText = text.trim();
    
    // إزالة ```json و ``` إذا كانت موجودة
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }
    
    // التحقق من أن النص ليس فارغاً
    if (!cleanedText || cleanedText.length === 0) {
      throw new Error('الرد من Gemini فارغ. الرجاء المحاولة مرة أخرى');
    }
    
    // فحص إذا كان الرد مقطوعاً (لا ينتهي بـ })
    if (!cleanedText.trim().endsWith('}')) {
      console.warn('⚠️ تحذير: الرد يبدو مقطوعاً!');
      throw new Error('الرد من Gemini مقطوع. جرب استخدام صور أقل أو صور أصغر حجماً');
    }
    
    console.log('🧹 النص بعد التنظيف:', cleanedText.substring(0, 200) + '...');
    
    // تحليل JSON
    let analysisResult: GeminiAnalysisResult;
    try {
      analysisResult = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error('❌ فشل تحليل JSON:', parseError);
      console.error('النص الذي فشل:', cleanedText);
      throw new Error('الرد من Gemini ليس بصيغة JSON صحيحة. الرجاء المحاولة مرة أخرى');
    }
    
    // التحقق من صحة البيانات
    if (!analysisResult.make || !analysisResult.model) {
      throw new Error('فشل في استخراج معلومات السيارة الأساسية');
    }

    return analysisResult;
  } catch (error) {
    console.error('خطأ في تحليل الصور:', error);
    if (error instanceof Error) {
      throw new Error(`فشل التحليل: ${error.message}`);
    }
    throw new Error('فشل في تحليل الصور. الرجاء المحاولة مرة أخرى');
  }
};

/**
 * إعادة تحليل قطعة معينة بالتفصيل
 */
export const analyzeSpecificPart = async (
  image: File,
  partName: string
): Promise<CarPart> => {
  if (!genAI) {
    throw new Error('Gemini غير مهيأ!');
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  const base64Data = await imageToBase64(image);

  const prompt = `قم بتحليل حالة قطعة "${partName}" في الصورة المرفقة بدقة.
  
  أعد النتيجة بصيغة JSON:
  {
    "name": "اسم القطعة بالإنجليزية",
    "nameAr": "اسم القطعة بالعربية",
    "condition": "working أو damaged أو missing أو unknown",
    "notes": "وصف تفصيلي للحالة"
  }`;

  const result = await model.generateContent([
    prompt,
    {
      inlineData: {
        data: base64Data,
        mimeType: image.type,
      },
    },
  ]);

  const response = await result.response;
  let text = response.text().trim();
  
  // تنظيف الرد
  if (text.startsWith('```json')) {
    text = text.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (text.startsWith('```')) {
    text = text.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }

  return JSON.parse(text);
};

export default {
  initializeGemini,
  analyzeCarImages,
  analyzeSpecificPart,
};
