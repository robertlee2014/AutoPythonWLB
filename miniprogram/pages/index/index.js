const audioModule = require('./audio.js');

Page({
  data: {
    bpm: 60, // 默认BPM值
    timeDisplay: '00:00:00', // 计时器显示
    isRunning: false, // 节拍器是否运行
    timerInterval: null, // 计时器定时器ID
    metronomeInterval: null, // 节拍器定时器ID
    seconds: 0 // 已运行秒数
  },

  // 减少10 BPM
  decreaseBpm10() {
    const newBpm = Math.max(1, this.data.bpm - 10);
    this.setData({
      bpm: newBpm
    });
  },

  // 减少5 BPM
  decreaseBpm5() {
    const newBpm = Math.max(1, this.data.bpm - 5);
    this.setData({
      bpm: newBpm
    });
  },

  // 增加5 BPM
  increaseBpm5() {
    const newBpm = Math.min(300, this.data.bpm + 5);
    this.setData({
      bpm: newBpm
    });
  },

  // 增加10 BPM
  increaseBpm10() {
    const newBpm = Math.min(300, this.data.bpm + 10);
    this.setData({
      bpm: newBpm
    });
  },

  // 开始节拍器
  startMetronome() {
    if (this.data.isRunning) return; // 如果已经在运行，则不重复启动
    
    this.setData({
      isRunning: true
    });

    // 启动计时器
    this.startTimer();

    // 启动节拍器
    this.startMetronomeSound();
  },

  // 停止节拍器
  stopMetronome() {
    this.stopAll();
  },

  // 启动计时器
  startTimer() {
    // 清除之前的定时器
    if (this.data.timerInterval) {
      clearInterval(this.data.timerInterval);
    }

    // 每秒更新时间显示
    this.data.timerInterval = setInterval(() => {
      this.setData({
        seconds: this.data.seconds + 1
      });
      this.updateTimeDisplay();
    }, 1000);
  },

  // 启动节拍器声音
  startMetronomeSound() {
    // 计算节拍间隔（毫秒）
    const interval = 60000 / this.data.bpm; // BPM是每分钟拍数，所以间隔是60000/BPM毫秒

    // 清除之前的节拍器定时器
    if (this.data.metronomeInterval) {
      clearInterval(this.data.metronomeInterval);
    }

    // 设置节拍器定时器
    this.data.metronomeInterval = setInterval(() => {
      // 播放节拍声（在实际小程序中这里会调用音频API）
      console.log('播放节拍声');
      this.playSound();
    }, interval);
  },

  // 播放节拍声
  playSound() {
    // 优先使用音频模块播放真实节拍声
    try {
      audioModule.playBeatSound();
    } catch (e) {
      // 如果音频播放失败，使用震动反馈
      wx.vibrateShort({
        success: () => {
          console.log('节拍震动反馈');
        },
        fail: () => {
          // 如果震动也失败，使用提示音作为备选
          wx.showToast({
            title: '.',
            icon: 'none',
            duration: 100
          });
        }
      });
    }
  },

  // 停止所有定时器
  stopAll() {
    if (this.data.timerInterval) {
      clearInterval(this.data.timerInterval);
      this.data.timerInterval = null;
    }

    if (this.data.metronomeInterval) {
      clearInterval(this.data.metronomeInterval);
      this.data.metronomeInterval = null;
    }

    this.setData({
      isRunning: false
    });
  },

  // 更新时间显示
  updateTimeDisplay() {
    const totalSeconds = this.data.seconds;
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const formattedTime = 
      `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    this.setData({
      timeDisplay: formattedTime
    });
  },

  // 页面卸载时清理定时器
  onUnload() {
    this.stopAll();
  },

  // 页面隐藏时停止节拍器
  onHide() {
    this.stopAll();
  }
})