/* Dark FAQ Accordion — State Pages */
document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.dark-faq').forEach(function (faqBlock) {
        const questions = faqBlock.querySelectorAll('.dark-faq-q');
        const answers = faqBlock.querySelectorAll('.dark-faq-answer');
        const prevBtn = faqBlock.querySelector('.faq-prev');
        const nextBtn = faqBlock.querySelector('.faq-next');
        let currentIndex = 0;

        function activate(index) {
            if (index < 0 || index >= questions.length) return;
            currentIndex = index;
            questions.forEach(function (q, i) {
                q.classList.toggle('active', i === index);
                q.querySelector('.faq-toggle').textContent = i === index ? '−' : '+';
            });
            answers.forEach(function (a, i) {
                a.classList.toggle('active', i === index);
            });
        }

        questions.forEach(function (q, i) {
            q.addEventListener('click', function () { activate(i); });
        });

        if (prevBtn) prevBtn.addEventListener('click', function () {
            activate(currentIndex > 0 ? currentIndex - 1 : questions.length - 1);
        });
        if (nextBtn) nextBtn.addEventListener('click', function () {
            activate(currentIndex < questions.length - 1 ? currentIndex + 1 : 0);
        });

        // Activate first question on load
        activate(0);
    });
});
