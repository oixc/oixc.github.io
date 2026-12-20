export function initTwistyReset() {
  const players = document.querySelectorAll('#algContainer twisty-player');

  function resetPlayers({ jump = false } = {}) {
    players.forEach((player) => {
      if (jump) player.jumpToStart();
      player.cameraLatitude = 45;
      player.cameraLongitude = 30;
    });
  }

  document.getElementById('resetTwistyBtn').addEventListener('click', () => resetPlayers({ jump: true }));
  const resetCameraBtn = document.getElementById('resetCameraBtn');
  if (resetCameraBtn) resetCameraBtn.addEventListener('click', () => resetPlayers());
}
