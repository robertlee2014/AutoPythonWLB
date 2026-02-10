class Metronome {
    constructor() {
        // 获取DOM元素
        this.tempoSlider = document.getElementById('tempo');
        this.tempoInput = document.getElementById('tempo-input');
        this.tempoValue = document.getElementById('tempo-value');
        this.beatsSelect = document.getElementById('beats');
        this.startStopBtn = document.getElementById('start-stop');
        this.currentBeatDisplay = document.getElementById('current-beat');
        this.nextBeatsContainer = document.getElementById('next-beats');
        this.volumeSlider = document.getElementById('volume');
        
        // 初始化变量
        this.isPlaying = false;
        this.currentBeat = 1;
        this.intervalId = null;
        this.audioContext = null;
        
        // 绑定事件监听器
        this.bindEvents();
        
        // 初始化节拍显示
        this.updateBeatDisplay();
    }
    
    bindEvents() {
        // 节奏滑块变化事件
        this.tempoSlider.addEventListener('input', () => {
            this.tempoValue.textContent = this.tempoSlider.value;
            this.tempoInput.value = this.tempoSlider.value;
        });
        
        // 节奏输入框变化事件
        this.tempoInput.addEventListener('input', () => {
            let value = parseInt(this.tempoInput.value);
            if (isNaN(value)) value = 120;
            if (value < 40) value = 40;
            if (value > 240) value = 240;
            
            this.tempoInput.value = value;
            this.tempoSlider.value = value;
            this.tempoValue.textContent = value;
        });
        
        // 开始/停止按钮点击事件
        this.startStopBtn.addEventListener('click', () => {
            if (this.isPlaying) {
                this.stop();
            } else {
                this.start();
            }
        });
        
        // 每小节拍数变化事件
        this.beatsSelect.addEventListener('change', () => {
            this.updateBeatDisplay();
        });
    }
    
    get tempo() {
        return parseInt(this.tempoSlider.value);
    }
    
    get beatsPerMeasure() {
        return parseInt(this.beatsSelect.value);
    }
    
    get volume() {
        return parseFloat(this.volumeSlider.value);
    }
    
    start() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        this.isPlaying = true;
        this.startStopBtn.textContent = '停止';
        this.currentBeat = 1;
        
        // 计算每个节拍的时间间隔（毫秒）
        const interval = (60 * 1000) / this.tempo;
        
        // 开始定时器
        this.intervalId = setInterval(() => {
            this.playBeat();
            this.nextBeat();
        }, interval);
        
        // 立即播放第一个节拍
        this.playBeat();
        this.updateBeatDisplay();
    }
    
    stop() {
        this.isPlaying = false;
        this.startStopBtn.textContent = '开始';
        
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }
    
    playBeat() {
        // 创建音频上下文并播放声音
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            // 第一拍使用不同的音调（低音），其他拍子使用高音
            if (this.currentBeat === 1) {
                oscillator.frequency.value = 220; // A3 音符
            } else {
                oscillator.frequency.value = 440; // A4 音符
            }
            
            oscillator.type = 'sine';
            gainNode.gain.value = this.volume;
            
            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + 0.05); // 声音持续50毫秒
        } catch (e) {
            console.error("音频播放出错:", e);
        }
    }
    
    nextBeat() {
        this.currentBeat++;
        if (this.currentBeat > this.beatsPerMeasure) {
            this.currentBeat = 1;
        }
        this.updateBeatDisplay();
    }
    
    updateBeatDisplay() {
        // 更新当前节拍显示
        this.currentBeatDisplay.textContent = this.currentBeat;
        
        // 更新后续节拍的可视化显示
        this.nextBeatsContainer.innerHTML = '';
        
        for (let i = 1; i <= this.beatsPerMeasure; i++) {
            const beatElement = document.createElement('div');
            beatElement.className = 'next-beat';
            if (i === this.currentBeat) {
                beatElement.classList.add('active');
            }
            this.nextBeatsContainer.appendChild(beatElement);
        }
    }
}

// 页面加载完成后初始化节拍器
document.addEventListener('DOMContentLoaded', () => {
    new Metronome();
});