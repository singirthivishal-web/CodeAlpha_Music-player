document.addEventListener('DOMContentLoaded', () => {
    // Song Data
    const songs = [
        {
            id: 1,
            title: "Summer Walk",
            artist: "Olexy",
            src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
            cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=500",
            duration: "6:12"
        },
        {
            id: 2,
            title: "Electronic Vibe",
            artist: "Ketsa",
            src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
            cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=500",
            duration: "7:05"
        },
        {
            id: 3,
            title: "Acoustic Breeze",
            artist: "Benjamin Tissot",
            src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
            cover: "https://images.unsplash.com/photo-1493225457124-a1a2a5f5f9af?q=80&w=500",
            duration: "5:44"
        },
        {
            id: 4,
            title: "Pop Dance",
            artist: "SoundHelix",
            src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
            cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=500",
            duration: "5:02"
        },
        {
            id: 5,
            title: "Night Drive",
            artist: "Synthwave",
            src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
            cover: "https://images.unsplash.com/photo-1557672172-298e090bd0f1?q=80&w=500",
            duration: "6:58"
        }
    ];

    // DOM Elements
    const audio = document.getElementById('audio-player');
    const playPauseBtn = document.getElementById('play-pause-btn');
    const playIcon = document.getElementById('play-icon');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const shuffleBtn = document.getElementById('shuffle-btn');
    const repeatBtn = document.getElementById('repeat-btn');
    const muteBtn = document.getElementById('mute-btn');
    const volumeIcon = document.getElementById('volume-icon');
    
    const progressSlider = document.getElementById('progress-slider');
    const progressFill = document.getElementById('progress-fill');
    const volumeSlider = document.getElementById('volume-slider');
    const volumeFill = document.getElementById('volume-fill');
    const currentTimeEl = document.getElementById('current-time');
    const durationEl = document.getElementById('duration');
    
    const albumArt = document.getElementById('album-art');
    const songTitle = document.getElementById('song-title');
    const songArtist = document.getElementById('song-artist');
    const equalizer = document.getElementById('equalizer');
    
    const playlistEl = document.getElementById('playlist');
    const searchInput = document.getElementById('search-input');
    const toastContainer = document.getElementById('toast-container');

    // State Variables
    let currentSongIndex = 0;
    let isPlaying = false;
    let isShuffle = false;
    let isRepeat = false;

    // Initialize App
    function init() {
        // Load last played song from local storage
        const savedIndex = localStorage.getItem('lastPlayedSongIndex');
        if (savedIndex !== null && savedIndex < songs.length) {
            currentSongIndex = parseInt(savedIndex);
        }

        renderPlaylist(songs);
        loadSong(songs[currentSongIndex]);
        
        // Initial volume setup
        audio.volume = volumeSlider.value;
        updateVolumeUI();
    }

    // Load Song
    function loadSong(song) {
        audio.src = song.src;
        songTitle.textContent = song.title;
        songArtist.textContent = song.artist;
        albumArt.src = song.cover;
        
        // Save to local storage
        localStorage.setItem('lastPlayedSongIndex', currentSongIndex);

        // Update playlist UI
        updatePlaylistUI();

        // Reset progress
        progressSlider.value = 0;
        progressFill.style.width = '0%';
        currentTimeEl.textContent = '0:00';
        durationEl.textContent = song.duration;
    }

    // Play/Pause
    function togglePlay() {
        if (isPlaying) {
            pauseSong();
        } else {
            playSong();
        }
    }

    function playSong() {
        isPlaying = true;
        audio.play();
        playIcon.classList.remove('ph-play-circle');
        playIcon.classList.add('ph-pause-circle');
        albumArt.classList.add('playing');
        equalizer.classList.add('active');
        showToast(`Playing: ${songs[currentSongIndex].title}`);
        updatePlaylistUI();
    }

    function pauseSong() {
        isPlaying = false;
        audio.pause();
        playIcon.classList.remove('ph-pause-circle');
        playIcon.classList.add('ph-play-circle');
        albumArt.classList.remove('playing');
        equalizer.classList.remove('active');
        updatePlaylistUI();
    }

    // Next/Prev
    function nextSong() {
        if (isShuffle) {
            let newIndex;
            do {
                newIndex = Math.floor(Math.random() * songs.length);
            } while (newIndex === currentSongIndex);
            currentSongIndex = newIndex;
        } else {
            currentSongIndex = (currentSongIndex + 1) % songs.length;
        }
        
        loadSong(songs[currentSongIndex]);
        if (isPlaying) playSong();
    }

    function prevSong() {
        if (audio.currentTime > 3) {
            // Restart song if played for more than 3 seconds
            audio.currentTime = 0;
        } else {
            currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
            loadSong(songs[currentSongIndex]);
            if (isPlaying) playSong();
        }
    }

    // Progress Bar
    function updateProgress(e) {
        const { duration, currentTime } = e.srcElement;
        
        if (isNaN(duration)) return;
        
        // Update Slider
        const progressPercent = (currentTime / duration) * 100;
        progressSlider.value = progressPercent;
        progressFill.style.width = `${progressPercent}%`;

        // Update Time
        currentTimeEl.textContent = formatTime(currentTime);
        
        // Fix duration if it wasn't loaded properly
        if (durationEl.textContent === "0:00" || durationEl.textContent === "NaN:NaN") {
            durationEl.textContent = formatTime(duration);
        }
    }

    function setProgress(e) {
        const value = progressSlider.value;
        const duration = audio.duration;
        audio.currentTime = (value / 100) * duration;
    }

    // Volume Control
    function setVolume() {
        audio.volume = volumeSlider.value;
        updateVolumeUI();
        
        if (audio.volume === 0) {
            volumeIcon.className = 'ph ph-speaker-x';
        } else if (audio.volume < 0.5) {
            volumeIcon.className = 'ph ph-speaker-low';
        } else {
            volumeIcon.className = 'ph ph-speaker-high';
        }
    }

    function updateVolumeUI() {
        const value = volumeSlider.value;
        volumeFill.style.width = `${value * 100}%`;
    }

    function toggleMute() {
        if (audio.volume > 0) {
            audio.dataset.volume = audio.volume; // Store current volume
            audio.volume = 0;
            volumeSlider.value = 0;
            volumeIcon.className = 'ph ph-speaker-x';
        } else {
            audio.volume = audio.dataset.volume || 0.7;
            volumeSlider.value = audio.volume;
            if (audio.volume < 0.5) {
                volumeIcon.className = 'ph ph-speaker-low';
            } else {
                volumeIcon.className = 'ph ph-speaker-high';
            }
        }
        updateVolumeUI();
    }

    // Toggle Buttons (Shuffle, Repeat)
    function toggleShuffle() {
        isShuffle = !isShuffle;
        shuffleBtn.classList.toggle('active');
        showToast(isShuffle ? 'Shuffle Enabled' : 'Shuffle Disabled');
    }

    function toggleRepeat() {
        isRepeat = !isRepeat;
        repeatBtn.classList.toggle('active');
        showToast(isRepeat ? 'Repeat Enabled' : 'Repeat Disabled');
    }

    // Utility: Format Time
    function formatTime(time) {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    }

    // Playlist Rendering
    function renderPlaylist(songsArray) {
        playlistEl.innerHTML = '';
        
        if (songsArray.length === 0) {
            playlistEl.innerHTML = '<li class="playlist-item"><p style="color:var(--text-secondary);text-align:center;width:100%;">No songs found</p></li>';
            return;
        }

        songsArray.forEach((song) => {
            const index = songs.findIndex(s => s.id === song.id);
            const li = document.createElement('li');
            li.classList.add('playlist-item');
            if (index === currentSongIndex) li.classList.add('playing');
            
            li.innerHTML = `
                <img src="${song.cover}" alt="${song.title}" class="playlist-item-img">
                <div class="playlist-item-info">
                    <div class="playlist-item-title">${song.title}</div>
                    <div class="playlist-item-artist">${song.artist}</div>
                </div>
                <div class="playlist-item-duration">${song.duration}</div>
                <div class="playing-indicator">
                    <i class="ph-fill ph-speaker-high"></i>
                </div>
            `;
            
            li.addEventListener('click', () => {
                currentSongIndex = index;
                loadSong(songs[currentSongIndex]);
                playSong();
            });
            
            playlistEl.appendChild(li);
        });
    }

    function updatePlaylistUI() {
        const items = document.querySelectorAll('.playlist-item');
        items.forEach((item, index) => {
            if (index === currentSongIndex) {
                item.classList.add('playing');
                // Only show animation indicator if actually playing
                const indicator = item.querySelector('.playing-indicator');
                if (indicator) {
                    indicator.style.display = isPlaying ? 'flex' : 'none';
                }
            } else {
                item.classList.remove('playing');
                const indicator = item.querySelector('.playing-indicator');
                if (indicator) {
                    indicator.style.display = 'none';
                }
            }
        });
    }

    // Search functionality
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filteredSongs = songs.filter(song => 
            song.title.toLowerCase().includes(term) || 
            song.artist.toLowerCase().includes(term)
        );
        renderPlaylist(filteredSongs);
        // Need to restore playing states in UI after filtering
        updatePlaylistUI();
    });

    // Toast Notification System
    function showToast(message) {
        const toast = document.createElement('div');
        toast.classList.add('toast');
        toast.innerHTML = `<i class="ph-fill ph-info"></i> ${message}`;
        
        toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => {
                if(toastContainer.contains(toast)) {
                    toastContainer.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    // Event Listeners
    playPauseBtn.addEventListener('click', togglePlay);
    prevBtn.addEventListener('click', prevSong);
    nextBtn.addEventListener('click', nextSong);
    shuffleBtn.addEventListener('click', toggleShuffle);
    repeatBtn.addEventListener('click', toggleRepeat);
    muteBtn.addEventListener('click', toggleMute);
    
    progressSlider.addEventListener('input', () => {
        // Just update visual fill while dragging
        progressFill.style.width = `${progressSlider.value}%`;
    });
    progressSlider.addEventListener('change', setProgress);
    
    volumeSlider.addEventListener('input', setVolume);
    
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', () => {
        if (isRepeat) {
            audio.currentTime = 0;
            playSong();
        } else {
            nextSong();
        }
    });

    // Handle loaded metadata to get accurate duration
    audio.addEventListener('loadedmetadata', () => {
        durationEl.textContent = formatTime(audio.duration);
    });

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
        // Ignore if typing in search box
        if (document.activeElement === searchInput) return;
        
        switch(e.code) {
            case 'Space':
                e.preventDefault();
                togglePlay();
                break;
            case 'ArrowRight':
                e.preventDefault();
                nextSong();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                prevSong();
                break;
            case 'ArrowUp':
                e.preventDefault();
                volumeSlider.value = Math.min(1, parseFloat(volumeSlider.value) + 0.1);
                setVolume();
                break;
            case 'ArrowDown':
                e.preventDefault();
                volumeSlider.value = Math.max(0, parseFloat(volumeSlider.value) - 0.1);
                setVolume();
                break;
        }
    });

    // Run init
    init();
});
