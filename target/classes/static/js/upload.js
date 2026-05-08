    $(function() {
        let selectedVideoFile = null;

        // Счетчики символов
        $('#videoTitle').on('input', function() {
            $('#titleCounter').text($(this).val().length);
        });

        $('#videoDescription').on('input', function() {
            $('#descCounter').text($(this).val().length);
        });

        // Выбор файла через input
        $('#videoFileInput').on('change', function() {
            if (this.files.length > 0) {
                handleVideoFile(this.files[0]);
            }
        });

        // Drag & Drop
        const dropZone = $('#dropZone');

        dropZone.on('dragover', function(e) {
            e.preventDefault();
            dropZone.addClass('dragover');
        });

        dropZone.on('dragleave', function() {
            dropZone.removeClass('dragover');
        });

        dropZone.on('drop', function(e) {
            e.preventDefault();
            dropZone.removeClass('dragover');

            const files = e.originalEvent.dataTransfer.files;
            if (files.length > 0) {
                handleVideoFile(files[0]);
            }
        });

        function handleVideoFile(file) {
            if (!file.type.startsWith('video/')) {
                alert('Пожалуйста, выберите видео файл');
                return;
            }

            selectedVideoFile = file;

            // Предпросмотр
            const video = $('#videoPlayer')[0];
            const url = URL.createObjectURL(file);
            video.src = url;
            $('#videoPreview').show();

            // Активируем кнопку
            $('#uploadBtn').prop('disabled', false);

            // Автоматически заполняем название
            if (!$('#videoTitle').val()) {
                const fileName = file.name.replace(/\.[^/.]+$/, "");
                $('#videoTitle').val(fileName);
                $('#titleCounter').text(fileName.length);
            }
        }

        // Предпросмотр обложки
        $('#thumbnailInput').on('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    $('#thumbnailPreview').attr('src', e.target.result).show();
                };
                reader.readAsDataURL(file);
            }
        });

        // Отправка формы (реальная загрузка)
        $('#uploadForm').on('submit', function(e) {
            e.preventDefault();

            if (!selectedVideoFile) {
                alert('Выберите видео файл');
                return;
            }

            const title = $('#videoTitle').val().trim();
            if (!title) {
                alert('Введите название видео');
                return;
            }

            const formData = new FormData();
            formData.append('video', selectedVideoFile);
            formData.append('title', title);
            formData.append('description', $('#videoDescription').val());
            if ($('#thumbnailInput')[0].files[0]) {
                formData.append('thumbnail', $('#thumbnailInput')[0].files[0]);
            }

            const uploadBtn = $('#uploadBtn');
            uploadBtn.prop('disabled', true);
            uploadBtn.html('<i class="fas fa-spinner fa-spin"></i> Загрузка...');
            const progressBar = $('.progress-bar');
            const progressContainer = $('#uploadProgress');
            progressContainer.show();
            progressBar.css('width', '0%');

            $.ajax({
                url: '/api/videos/upload',
                method: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                xhr: function() {
                    const xhr = new window.XMLHttpRequest();
                    xhr.upload.addEventListener('progress', function(e) {
                        if (e.lengthComputable) {
                            const percentComplete = Math.round((e.loaded / e.total) * 100);
                            progressBar.css('width', percentComplete + '%');
                            progressBar.text(percentComplete + '%');
                        }
                    });
                    return xhr;
                },
                success: function(response) {
                    // После успешной загрузки переходим на страницу видео
                    window.location.href = '/video/' + response.videoId;
                },
                error: function(xhr) {
                    const errMsg = xhr.responseJSON?.error || 'Ошибка загрузки видео';
                    alert(errMsg);
                    uploadBtn.prop('disabled', false);
                    uploadBtn.html('<i class="fas fa-upload"></i> Загрузить видео');
                    progressContainer.hide();
                }
            });
        });
    });