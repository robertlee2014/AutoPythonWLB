// 音频资源管理（备选方案）
function playBeatSound() {
  // 使用震动反馈模拟节拍声
  wx.vibrateShort({
    success: () => {
      console.log('节拍震动反馈');
    },
    fail: () => {
      // 如果震动失败，使用提示音作为备选
      wx.showToast({
        title: '.',
        icon: 'none',
        duration: 100
      });
    }
  });
}

module.exports = {
  playBeatSound: playBeatSound
};