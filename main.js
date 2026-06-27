// ================================================
// ⚙️ إعدادات - غيّر الرابط بعد نشر السكريبت
// ================================================
const APPS_SCRIPT_URL ="https://script.google.com/macros/s/AKfycby4wVO6SAC1TkvFkRk_A0ltaVZUsiV8RSGk0JpGRPdwzJe2W1bgo3bH2NEjoa9lQ3LY/exec";
const ADMIN_WHATSAPP  = "201026924833";               // ← رقم الواتساب للإدارة

// ================================================
// إظهار/إخفاء حقل "أخرى" في الدرجة العلمية
// ================================================
function toggleOtherField() {
    var select = document.getElementById('الدرجة_العلمية');
    var otherField = document.getElementById('otherDegreeField');
    if (select.value === 'أخرى') {
        otherField.classList.add('show');
    } else {
        otherField.classList.remove('show');
    }
}

// ================================================
// إظهار/إخفاء قسم البحث حسب نوع المشاركة
// ================================================
function toggleSections() {
    var select = document.getElementById('نوع_المشاركة');
    var sectionResearch = document.getElementById('section-research');
    if (select.value === 'ورقة بحثية') {
        sectionResearch.classList.add('active');
        var inputs = sectionResearch.querySelectorAll('input, textarea, select');
        inputs.forEach(function(input) {
            if (input.hasAttribute('required')) {
                input.setAttribute('required', 'required');
            }
        });
    } else {
        sectionResearch.classList.remove('active');
        var inputs = sectionResearch.querySelectorAll('input, textarea, select');
        inputs.forEach(function(input) {
            input.removeAttribute('required');
        });
    }
}

document.addEventListener('DOMContentLoaded', function() {
    toggleSections();
    toggleOtherField();
});

// ================================================
// إرسال الفورم لـ Google Apps Script
// ================================================
async function fileToBase64(file) {
    return new Promise((resolve, reject) => {

        if (!file) {
            resolve(null);
            return;
        }

        const reader = new FileReader();

        reader.onload = function () {
            resolve({
                name: file.name,
                type: file.type,
                data: reader.result.split(',')[1]
            });
        };

        reader.onerror = reject;

        reader.readAsDataURL(file);
    });
}
async function handleSubmit(event) {
    event.preventDefault();

    const btn = document.getElementById('submitBtn');
    const successMsg = document.getElementById('successMsg');
    const errorMsg = document.getElementById('errorMsg');
    const errorText = document.getElementById('errorText');

    // تغيير حالة الزرار
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جارٍ الإرسال...';
    successMsg.style.display = 'none';
    errorMsg.style.display = 'none';

    // جمع بيانات الفورم
    const form = document.getElementById('conferenceForm');
    const formData = new FormData(form);
const data = {};

formData.forEach((value, key) => {
    if (!(value instanceof File)) {
        data[key] = value;
    }
});

const receiptFile =
    document.getElementById("receiptFile").files[0];

const researchFile =
    document.getElementById("researchFile").files[0];

data.receiptFile = await fileToBase64(receiptFile);
data.researchFile = await fileToBase64(researchFile);
    try {
        const response = await fetch(APPS_SCRIPT_URL, {
            method: 'POST',
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.status === 'success') {
            // إخفاء الفورم وإظهار رسالة النجاح
            form.style.display = 'none';
            successMsg.style.display = 'block';

            // فتح واتساب
            const participantPhone = (data['رقم_الهاتف'] || '').replace(/\D/g, '');
            const participantName = data['الاسم_العربي'] || '';
            const participationType = data['نوع_المشاركة'] || '';

            const researchTitle = data['عنوان_البحث_عربي'] ? `\n📄 عنوان البحث: ${data['عنوان_البحث_عربي']}` : '';
            const attendance = data['طبيعة_الحضور'] ? `\n🏛️ طبيعة الحضور: ${data['طبيعة_الحضور']}` : '';
            const institution = data['جهة_العمل'] ? `\n🏫 جهة العمل: ${data['جهة_العمل']}` : '';

            const waMsg = encodeURIComponent(
                `السلام عليكم ورحمة الله وبركاته 🌟\n\n` +
                `أفيدكم بأنني أتممت تسجيلي في *المؤتمر العلمي الدولي السابع*\n` +
                `كلية الشريعة والقانون بدمنهور\n\n` +
                `👤 الاسم: ${participantName}\n` +
                `📋 نوع المشاركة: ${participationType}` +
                `${researchTitle}` +
                `${attendance}` +
                `${institution}\n` +
                `📧 البريد الإلكتروني: ${data['البريد_الإلكتروني'] || ''}\n` +
                `📱 رقم الهاتف: ${data['رقم_الهاتف'] || ''}\n\n` +
                `أرجو التكرم بالتأكيد. وشكراً جزيلاً 🙏`
            );

            const waLink = document.getElementById('whatsappLink');
            waLink.href = `https://wa.me/${ADMIN_WHATSAPP}?text=${waMsg}`;
            document.getElementById('whatsappBtn').style.display = 'block';

            // فتح واتساب تلقائياً بعد 2 ثانية
            setTimeout(() => { window.open(waLink.href, '_blank'); }, 2000);

        } else {
            throw new Error(result.message || 'خطأ غير معروف');
        }

    } catch (err) {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-paper-plane"></i> إرسال الطلب';
        errorText.textContent = err.message || 'يرجى المحاولة مرة أخرى.';
        errorMsg.style.display = 'block';
    }
}
