export function initTwistyReset() {
  const players = document.querySelectorAll('#algContainer twisty-player');

  function resetTwisty() {
    players.forEach((player) => {
      player.jumpToStart();
      player.cameraLatitude = 45;
      player.cameraLongitude = 30;
    });
  }

  document.getElementById('resetTwistyBtn').addEventListener('click', resetTwisty);
}
