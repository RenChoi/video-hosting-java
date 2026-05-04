$(document).ready(function() {
    // Переключение табов
    $('.tab-btn').on('click', function() {
        const tab = $(this).data('tab');

        $('.tab-btn').removeClass('active');
        $(this).addClass('active');

        $('.auth-form').removeClass('active');
        $(`#${tab}Form`).addClass('active');
    });

    // Показать/скрыть пароль
    $('.toggle-password').on('click', function() {
        const targetId = $(this).data('target');
        const input = $(`#${targetId}`);
        const icon = $(this).find('i');

        if (input.attr('type') === 'password') {
            input.attr('type', 'text');
            icon.removeClass('fa-eye').addClass('fa-eye-slash');
        } else {
            input.attr('type', 'password');
            icon.removeClass('fa-eye-slash').addClass('fa-eye');
        }
    });

    // Проверка силы пароля
    $('#regPassword').on('input', function() {
        const password = $(this).val();
        const strength = calculatePasswordStrength(password);
        updatePasswordStrengthIndicator(strength);
    });

    function calculatePasswordStrength(password) {
        let strength = 0;

        if (password.length >= 6) strength += 20;
        if (password.length >= 8) strength += 20;
        if (/[a-z]/.test(password)) strength += 20;
        if (/[A-Z]/.test(password)) strength += 20;
        if (/[0-9]/.test(password)) strength += 20;
        if (/[^a-zA-Z0-9]/.test(password)) strength += 20;

        return Math.min(strength, 100);
    }

    function updatePasswordStrengthIndicator(strength) {
        const bar = $('.strength-bar');
        const text = $('.strength-text');

        bar.css('width', strength + '%');

        if (strength < 30) {
            bar.css('background', '#f56565');
            text.text('Слабый пароль');
        } else if (strength < 60) {
            bar.css('background', '#ed8936');
            text.text('Средний пароль');
        } else {
            bar.css('background', '#48bb78');
            text.text('Сильный пароль');
        }
    }

    // Валидация формы входа
    // ВРЕМЕННОЕ РЕШЕНИЕ - прямой переход
    //$('#loginForm').on('submit', function(e) {
        //e.preventDefault();

        // Пропускаем валидацию и сразу переходим
        //window.location.href = '/main';

        /* Закомментируйте AJAX запрос
        const username = $('#loginUsername').val().trim();
        const password = $('#loginPassword').val();

        $.ajax({
            url: '/api/auth/login',
            method: 'POST',
            // ...
        });
        */
    //});

    // Валидация формы регистрации
    $('#registerForm').on('submit', function(e) {
        e.preventDefault();

        const username = $('#regUsername').val().trim();
        const email = $('#regEmail').val().trim();
        const password = $('#regPassword').val();
        const confirmPassword = $('#regConfirmPassword').val();
        const agreeTerms = $('input[name="agreeTerms"]').is(':checked');
        let isValid = true;

        // Валидация логина
        if (username.length < 3) {
            showError($('#regUsername'), 'Логин должен содержать минимум 3 символа');
            isValid = false;
        } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            showError($('#regUsername'), 'Логин может содержать только буквы, цифры и _');
            isValid = false;
        } else {
            clearError($('#regUsername'));
        }

        // Валидация email
        if (!isValidEmail(email)) {
            showError($('#regEmail'), 'Введите корректный email');
            isValid = false;
        } else {
            clearError($('#regEmail'));
        }

        // Валидация пароля
        if (password.length < 6) {
            showError($('#regPassword'), 'Пароль должен содержать минимум 6 символов');
            isValid = false;
        } else {
            clearError($('#regPassword'));
        }

        // Проверка совпадения паролей
        if (password !== confirmPassword) {
            showError($('#regConfirmPassword'), 'Пароли не совпадают');
            isValid = false;
        } else {
            clearError($('#regConfirmPassword'));
        }

        // Проверка согласия с условиями
        if (!agreeTerms) {
            alert('Необходимо принять условия использования');
            isValid = false;
        }

        if (isValid) {
            // Отправка AJAX запроса
            $.ajax({
                url: '/api/auth/register',
                method: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({
                    username: username,
                    email: email,
                    password: password
                }),
                success: function(response) {
                    window.location.href = '/main';
                },
                error: function(xhr) {
                    if (xhr.status === 409) {
                        showError($('#regUsername'), 'Пользователь уже существует');
                    } else {
                        alert('Произошла ошибка при регистрации');
                    }
                }
            });
        }
    });

    function isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    function showError(input, message) {
        input.addClass('error');
        input.siblings('.error-message').text(message);
    }

    function clearError(input) {
        input.removeClass('error');
        input.siblings('.error-message').text('');
    }

    // Социальная авторизация
    $('.social-btn').on('click', function() {
        const provider = $(this).hasClass('google') ? 'google' :
                        $(this).hasClass('vk') ? 'vk' : 'yandex';

        window.location.href = `/oauth2/authorization/${provider}`;
    });
});