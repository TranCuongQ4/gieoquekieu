(function() {
    'use strict';

    const frame = document.getElementById('frame');
    const boxImage = document.getElementById('boxImage');
    const poemBox = document.getElementById('poemBox');
    const poemContent = document.getElementById('poemContent');
    const resetBtn = document.getElementById('resetBtn');
    const shakeSound = document.getElementById('shakeSound');
    const bgMusic = document.getElementById('bgMusic');
    const sloganText = document.getElementById('sloganText');
    const speechBubble = document.getElementById('speechBubble');

    let isShaking = false;
    let isPoemShown = false;
    let bgStarted = false;
    let currentPoems = [];
    let isSpeaking = false;
    let speakTimeout = null;

    // ===== KIỂM TRA DỮ LIỆU =====
    if (typeof truyenKieu === 'undefined') {
        console.error('❌ Lỗi: Không tìm thấy biến truyenKieu');
        poemContent.textContent = '⚠️ Lỗi dữ liệu thơ';
        poemBox.style.display = 'block';
        sloganText.classList.add('hidden');
        speechBubble.classList.add('hidden');
        return;
    }

    // ===== LẤY TẤT CẢ KEY VÀ SẮP XẾP =====
    function getAllKeys() {
        return Object.keys(truyenKieu).map(Number).sort(function(a, b) { return a - b; });
    }

    // ===== PHÁT NHẠC NỀN =====
    function startBackgroundMusic() {
        if (bgStarted) return;
        bgStarted = true;
        bgMusic.volume = 0.2;
        bgMusic.play().catch(function(err) {
            console.warn('⚠️ Không thể phát nhạc nền:', err);
        });
    }

    document.addEventListener('click', startBackgroundMusic);
    document.addEventListener('touchstart', startBackgroundMusic);

    // ===== LẤY 18 CÂU LIÊN TIẾP TỪ 1 ĐIỂM BẮT ĐẦU =====
    function get18ConsecutivePoems() {
        const keys = getAllKeys();
        
        if (keys.length === 0) {
            return ['Không có dữ liệu thơ.'];
        }

        const maxStartIndex = Math.max(0, keys.length - 18);
        const startIdx = Math.floor(Math.random() * (maxStartIndex + 1));
        
        const selectedKeys = [];
        for (let i = startIdx; i < startIdx + 18 && i < keys.length; i++) {
            selectedKeys.push(keys[i]);
        }

        return selectedKeys.map(function(key) {
            return truyenKieu[key];
        });
    }

    // ===== TẠO UTTERANCE =====
    function createUtterance(text) {
        var utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'vi-VN';
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        var voices = window.speechSynthesis.getVoices();
        var vietnameseVoice = null;
        for (var i = 0; i < voices.length; i++) {
            if (voices[i].lang.startsWith('vi')) {
                vietnameseVoice = voices[i];
                break;
            }
        }
        if (vietnameseVoice) {
            utterance.voice = vietnameseVoice;
        }

        return utterance;
    }

    // ===== ĐỌC GIỌNG TIẾNG VIỆT (CÓ NGHỈ 1 GIÂY) =====
    function speakPoems(poems) {
        // Kiểm tra hỗ trợ Speech Synthesis
        if (!window.speechSynthesis) {
            console.warn('⚠️ Trình duyệt không hỗ trợ đọc giọng nói');
            return;
        }

        // Dừng đọc nếu đang đọc
        if (isSpeaking) {
            window.speechSynthesis.cancel();
            isSpeaking = false;
        }

        // Xóa timeout cũ nếu có
        if (speakTimeout) {
            clearTimeout(speakTimeout);
            speakTimeout = null;
        }

        // === PHẦN 1: Giới thiệu + 18 câu thơ ===
        var textPart1 = 'Quẻ xăm của bạn ứng với câu sau. ';
        textPart1 += poems.join(' ');

        var utterance1 = createUtterance(textPart1);
        utterance1.onstart = function() {
            isSpeaking = true;
            console.log('🔊 Đang đọc quẻ xăm...');
        };
        utterance1.onend = function() {
            console.log('⏳ Đã đọc xong thơ, nghỉ 1 giây...');
            
            // === NGHỈ 1 GIÂY TRƯỚC KHI ĐỌC PHẦN 2 ===
            speakTimeout = setTimeout(function() {
                // === PHẦN 2: Câu kết ===
                var textPart2 = 'Quẻ Bói Của Bạn Đã Xong. Tâm An Vạn Sự An Bạn Nhé. Chúc Bạn An Nhiên Giữa Cuộc Đời.';
                var utterance2 = createUtterance(textPart2);
                utterance2.onstart = function() {
                    isSpeaking = true;
                    console.log('🔊 Đọc câu kết...');
                };
                utterance2.onend = function() {
                    isSpeaking = false;
                    console.log('✅ Đã đọc xong toàn bộ quẻ xăm');
                };
                utterance2.onerror = function(event) {
                    isSpeaking = false;
                    console.warn('⚠️ Lỗi đọc giọng nói (phần 2):', event.error);
                };
                window.speechSynthesis.speak(utterance2);
                speakTimeout = null;
            }, 1000); // 1 giây
        };
        utterance1.onerror = function(event) {
            isSpeaking = false;
            console.warn('⚠️ Lỗi đọc giọng nói (phần 1):', event.error);
        };

        window.speechSynthesis.speak(utterance1);
    }

    // ===== HIỂN THỊ THƠ =====
    function showPoems() {
        currentPoems = get18ConsecutivePoems();
        const poemText = currentPoems.join('\n\n');
        poemContent.textContent = poemText;
        poemBox.style.display = 'block';
        isPoemShown = true;
        resetBtn.classList.add('show');
        
        // Ẩn slogan + speech bubble khi thơ hiện ra
        sloganText.classList.add('hidden');
        speechBubble.classList.add('hidden');
        
        // Đọc thơ sau khi hiển thị
        setTimeout(function() {
            speakPoems(currentPoems);
        }, 1000);
        
        setTimeout(function() {
            poemBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 500);
    }

    // ===== LẮC QUẺ =====
    function shakeFortune() {
        if (isShaking || isPoemShown) return;

        // Nếu đang đọc thì dừng lại
        if (isSpeaking) {
            window.speechSynthesis.cancel();
            isSpeaking = false;
        }
        if (speakTimeout) {
            clearTimeout(speakTimeout);
            speakTimeout = null;
        }

        isShaking = true;
        boxImage.classList.add('shake');
        
        speechBubble.classList.add('hidden');

        shakeSound.currentTime = 0;
        shakeSound.play().catch(function(err) {
            console.warn('⚠️ Không thể phát âm thanh:', err);
        });

        function onSoundEnd() {
            shakeSound.removeEventListener('ended', onSoundEnd);
            boxImage.classList.remove('shake');
            boxImage.src = 'quexam.png';
            boxImage.classList.add('hidden');
            
            setTimeout(function() {
                boxImage.classList.remove('hidden');
                boxImage.classList.add('fade-in');
                setTimeout(function() {
                    showPoems();
                    isShaking = false;
                }, 400);
            }, 500);
        }

        if (shakeSound.ended) {
            onSoundEnd();
        } else {
            shakeSound.addEventListener('ended', onSoundEnd);
        }

        setTimeout(function() {
            if (isShaking) {
                shakeSound.removeEventListener('ended', onSoundEnd);
                boxImage.classList.remove('shake');
                boxImage.src = 'quexam.png';
                boxImage.classList.add('hidden');
                setTimeout(function() {
                    boxImage.classList.remove('hidden');
                    boxImage.classList.add('fade-in');
                    setTimeout(function() {
                        showPoems();
                        isShaking = false;
                    }, 400);
                }, 500);
            }
        }, 10000);
    }

    // ===== RESET =====
    function resetAll() {
        // Dừng đọc nếu đang đọc
        if (isSpeaking) {
            window.speechSynthesis.cancel();
            isSpeaking = false;
        }
        if (speakTimeout) {
            clearTimeout(speakTimeout);
            speakTimeout = null;
        }

        isShaking = false;
        isPoemShown = false;
        
        boxImage.src = 'hopxam.png';
        boxImage.classList.remove('hidden', 'shake', 'fade-in');
        poemBox.style.display = 'none';
        poemContent.textContent = '';
        resetBtn.classList.remove('show');
        currentPoems = [];
        
        sloganText.classList.remove('hidden');
        speechBubble.classList.remove('hidden');
        
        console.log('🔄 Đã reset, sẵn sàng gieo quẻ mới!');
    }

    // ===== SỰ KIỆN =====
    frame.addEventListener('click', function(e) {
        if (isShaking || isPoemShown) return;
        startBackgroundMusic();
        shakeFortune();
    });

    resetBtn.addEventListener('click', resetAll);

    // ===== KHỞI TẠO =====
    boxImage.src = 'hopxam.png';
    boxImage.classList.remove('hidden', 'shake', 'fade-in');
    poemBox.style.display = 'none';
    resetBtn.classList.remove('show');
    isPoemShown = false;
    
    sloganText.classList.remove('hidden');
    speechBubble.classList.remove('hidden');

    // Preload voices để sẵn sàng khi cần
    if (window.speechSynthesis) {
        window.speechSynthesis.getVoices();
        window.speechSynthesis.onvoiceschanged = function() {
            window.speechSynthesis.getVoices();
        };
    }

    console.log('✅ Gieo Quẻ Kiều đã sẵn sàng!');
    console.log('📚 Tổng số câu thơ:', Object.keys(truyenKieu).length);
    console.log('🔊 Hỗ trợ đọc giọng nói:', !!window.speechSynthesis);

})();