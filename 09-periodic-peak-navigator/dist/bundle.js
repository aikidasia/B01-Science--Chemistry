var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// ../home/sandbox/node_modules/howler/dist/howler.js
var require_howler = __commonJS({
  "../home/sandbox/node_modules/howler/dist/howler.js"(exports) {
    (function() {
      "use strict";
      var HowlerGlobal2 = function() {
        this.init();
      };
      HowlerGlobal2.prototype = {
        /**
         * Initialize the global Howler object.
         * @return {Howler}
         */
        init: function() {
          var self = this || Howler3;
          self._counter = 1e3;
          self._html5AudioPool = [];
          self.html5PoolSize = 10;
          self._codecs = {};
          self._howls = [];
          self._muted = false;
          self._volume = 1;
          self._canPlayEvent = "canplaythrough";
          self._navigator = typeof window !== "undefined" && window.navigator ? window.navigator : null;
          self.masterGain = null;
          self.noAudio = false;
          self.usingWebAudio = true;
          self.autoSuspend = true;
          self.ctx = null;
          self.autoUnlock = true;
          self._setup();
          return self;
        },
        /**
         * Get/set the global volume for all sounds.
         * @param  {Float} vol Volume from 0.0 to 1.0.
         * @return {Howler/Float}     Returns self or current volume.
         */
        volume: function(vol) {
          var self = this || Howler3;
          vol = parseFloat(vol);
          if (!self.ctx) {
            setupAudioContext();
          }
          if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
            self._volume = vol;
            if (self._muted) {
              return self;
            }
            if (self.usingWebAudio) {
              self.masterGain.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound = self._howls[i]._soundById(ids[j]);
                  if (sound && sound._node) {
                    sound._node.volume = sound._volume * vol;
                  }
                }
              }
            }
            return self;
          }
          return self._volume;
        },
        /**
         * Handle muting and unmuting globally.
         * @param  {Boolean} muted Is muted or not.
         */
        mute: function(muted) {
          var self = this || Howler3;
          if (!self.ctx) {
            setupAudioContext();
          }
          self._muted = muted;
          if (self.usingWebAudio) {
            self.masterGain.gain.setValueAtTime(muted ? 0 : self._volume, Howler3.ctx.currentTime);
          }
          for (var i = 0; i < self._howls.length; i++) {
            if (!self._howls[i]._webAudio) {
              var ids = self._howls[i]._getSoundIds();
              for (var j = 0; j < ids.length; j++) {
                var sound = self._howls[i]._soundById(ids[j]);
                if (sound && sound._node) {
                  sound._node.muted = muted ? true : sound._muted;
                }
              }
            }
          }
          return self;
        },
        /**
         * Handle stopping all sounds globally.
         */
        stop: function() {
          var self = this || Howler3;
          for (var i = 0; i < self._howls.length; i++) {
            self._howls[i].stop();
          }
          return self;
        },
        /**
         * Unload and destroy all currently loaded Howl objects.
         * @return {Howler}
         */
        unload: function() {
          var self = this || Howler3;
          for (var i = self._howls.length - 1; i >= 0; i--) {
            self._howls[i].unload();
          }
          if (self.usingWebAudio && self.ctx && typeof self.ctx.close !== "undefined") {
            self.ctx.close();
            self.ctx = null;
            setupAudioContext();
          }
          return self;
        },
        /**
         * Check for codec support of specific extension.
         * @param  {String} ext Audio file extention.
         * @return {Boolean}
         */
        codecs: function(ext) {
          return (this || Howler3)._codecs[ext.replace(/^x-/, "")];
        },
        /**
         * Setup various state values for global tracking.
         * @return {Howler}
         */
        _setup: function() {
          var self = this || Howler3;
          self.state = self.ctx ? self.ctx.state || "suspended" : "suspended";
          self._autoSuspend();
          if (!self.usingWebAudio) {
            if (typeof Audio !== "undefined") {
              try {
                var test = new Audio();
                if (typeof test.oncanplaythrough === "undefined") {
                  self._canPlayEvent = "canplay";
                }
              } catch (e) {
                self.noAudio = true;
              }
            } else {
              self.noAudio = true;
            }
          }
          try {
            var test = new Audio();
            if (test.muted) {
              self.noAudio = true;
            }
          } catch (e) {
          }
          if (!self.noAudio) {
            self._setupCodecs();
          }
          return self;
        },
        /**
         * Check for browser support for various codecs and cache the results.
         * @return {Howler}
         */
        _setupCodecs: function() {
          var self = this || Howler3;
          var audioTest = null;
          try {
            audioTest = typeof Audio !== "undefined" ? new Audio() : null;
          } catch (err) {
            return self;
          }
          if (!audioTest || typeof audioTest.canPlayType !== "function") {
            return self;
          }
          var mpegTest = audioTest.canPlayType("audio/mpeg;").replace(/^no$/, "");
          var ua = self._navigator ? self._navigator.userAgent : "";
          var checkOpera = ua.match(/OPR\/(\d+)/g);
          var isOldOpera = checkOpera && parseInt(checkOpera[0].split("/")[1], 10) < 33;
          var checkSafari = ua.indexOf("Safari") !== -1 && ua.indexOf("Chrome") === -1;
          var safariVersion = ua.match(/Version\/(.*?) /);
          var isOldSafari = checkSafari && safariVersion && parseInt(safariVersion[1], 10) < 15;
          self._codecs = {
            mp3: !!(!isOldOpera && (mpegTest || audioTest.canPlayType("audio/mp3;").replace(/^no$/, ""))),
            mpeg: !!mpegTest,
            opus: !!audioTest.canPlayType('audio/ogg; codecs="opus"').replace(/^no$/, ""),
            ogg: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
            oga: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
            wav: !!(audioTest.canPlayType('audio/wav; codecs="1"') || audioTest.canPlayType("audio/wav")).replace(/^no$/, ""),
            aac: !!audioTest.canPlayType("audio/aac;").replace(/^no$/, ""),
            caf: !!audioTest.canPlayType("audio/x-caf;").replace(/^no$/, ""),
            m4a: !!(audioTest.canPlayType("audio/x-m4a;") || audioTest.canPlayType("audio/m4a;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
            m4b: !!(audioTest.canPlayType("audio/x-m4b;") || audioTest.canPlayType("audio/m4b;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
            mp4: !!(audioTest.canPlayType("audio/x-mp4;") || audioTest.canPlayType("audio/mp4;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
            weba: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
            webm: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
            dolby: !!audioTest.canPlayType('audio/mp4; codecs="ec-3"').replace(/^no$/, ""),
            flac: !!(audioTest.canPlayType("audio/x-flac;") || audioTest.canPlayType("audio/flac;")).replace(/^no$/, "")
          };
          return self;
        },
        /**
         * Some browsers/devices will only allow audio to be played after a user interaction.
         * Attempt to automatically unlock audio on the first user interaction.
         * Concept from: http://paulbakaus.com/tutorials/html5/web-audio-on-ios/
         * @return {Howler}
         */
        _unlockAudio: function() {
          var self = this || Howler3;
          if (self._audioUnlocked || !self.ctx) {
            return;
          }
          self._audioUnlocked = false;
          self.autoUnlock = false;
          if (!self._mobileUnloaded && self.ctx.sampleRate !== 44100) {
            self._mobileUnloaded = true;
            self.unload();
          }
          self._scratchBuffer = self.ctx.createBuffer(1, 1, 22050);
          var unlock = function(e) {
            while (self._html5AudioPool.length < self.html5PoolSize) {
              try {
                var audioNode = new Audio();
                audioNode._unlocked = true;
                self._releaseHtml5Audio(audioNode);
              } catch (e2) {
                self.noAudio = true;
                break;
              }
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound = self._howls[i]._soundById(ids[j]);
                  if (sound && sound._node && !sound._node._unlocked) {
                    sound._node._unlocked = true;
                    sound._node.load();
                  }
                }
              }
            }
            self._autoResume();
            var source = self.ctx.createBufferSource();
            source.buffer = self._scratchBuffer;
            source.connect(self.ctx.destination);
            if (typeof source.start === "undefined") {
              source.noteOn(0);
            } else {
              source.start(0);
            }
            if (typeof self.ctx.resume === "function") {
              self.ctx.resume();
            }
            source.onended = function() {
              source.disconnect(0);
              self._audioUnlocked = true;
              document.removeEventListener("touchstart", unlock, true);
              document.removeEventListener("touchend", unlock, true);
              document.removeEventListener("click", unlock, true);
              document.removeEventListener("keydown", unlock, true);
              for (var i2 = 0; i2 < self._howls.length; i2++) {
                self._howls[i2]._emit("unlock");
              }
            };
          };
          document.addEventListener("touchstart", unlock, true);
          document.addEventListener("touchend", unlock, true);
          document.addEventListener("click", unlock, true);
          document.addEventListener("keydown", unlock, true);
          return self;
        },
        /**
         * Get an unlocked HTML5 Audio object from the pool. If none are left,
         * return a new Audio object and throw a warning.
         * @return {Audio} HTML5 Audio object.
         */
        _obtainHtml5Audio: function() {
          var self = this || Howler3;
          if (self._html5AudioPool.length) {
            return self._html5AudioPool.pop();
          }
          var testPlay = new Audio().play();
          if (testPlay && typeof Promise !== "undefined" && (testPlay instanceof Promise || typeof testPlay.then === "function")) {
            testPlay.catch(function() {
              console.warn("HTML5 Audio pool exhausted, returning potentially locked audio object.");
            });
          }
          return new Audio();
        },
        /**
         * Return an activated HTML5 Audio object to the pool.
         * @return {Howler}
         */
        _releaseHtml5Audio: function(audio) {
          var self = this || Howler3;
          if (audio._unlocked) {
            self._html5AudioPool.push(audio);
          }
          return self;
        },
        /**
         * Automatically suspend the Web Audio AudioContext after no sound has played for 30 seconds.
         * This saves processing/energy and fixes various browser-specific bugs with audio getting stuck.
         * @return {Howler}
         */
        _autoSuspend: function() {
          var self = this;
          if (!self.autoSuspend || !self.ctx || typeof self.ctx.suspend === "undefined" || !Howler3.usingWebAudio) {
            return;
          }
          for (var i = 0; i < self._howls.length; i++) {
            if (self._howls[i]._webAudio) {
              for (var j = 0; j < self._howls[i]._sounds.length; j++) {
                if (!self._howls[i]._sounds[j]._paused) {
                  return self;
                }
              }
            }
          }
          if (self._suspendTimer) {
            clearTimeout(self._suspendTimer);
          }
          self._suspendTimer = setTimeout(function() {
            if (!self.autoSuspend) {
              return;
            }
            self._suspendTimer = null;
            self.state = "suspending";
            var handleSuspension = function() {
              self.state = "suspended";
              if (self._resumeAfterSuspend) {
                delete self._resumeAfterSuspend;
                self._autoResume();
              }
            };
            self.ctx.suspend().then(handleSuspension, handleSuspension);
          }, 3e4);
          return self;
        },
        /**
         * Automatically resume the Web Audio AudioContext when a new sound is played.
         * @return {Howler}
         */
        _autoResume: function() {
          var self = this;
          if (!self.ctx || typeof self.ctx.resume === "undefined" || !Howler3.usingWebAudio) {
            return;
          }
          if (self.state === "running" && self.ctx.state !== "interrupted" && self._suspendTimer) {
            clearTimeout(self._suspendTimer);
            self._suspendTimer = null;
          } else if (self.state === "suspended" || self.state === "running" && self.ctx.state === "interrupted") {
            self.ctx.resume().then(function() {
              self.state = "running";
              for (var i = 0; i < self._howls.length; i++) {
                self._howls[i]._emit("resume");
              }
            });
            if (self._suspendTimer) {
              clearTimeout(self._suspendTimer);
              self._suspendTimer = null;
            }
          } else if (self.state === "suspending") {
            self._resumeAfterSuspend = true;
          }
          return self;
        }
      };
      var Howler3 = new HowlerGlobal2();
      var Howl3 = function(o) {
        var self = this;
        if (!o.src || o.src.length === 0) {
          console.error("An array of source files must be passed with any new Howl.");
          return;
        }
        self.init(o);
      };
      Howl3.prototype = {
        /**
         * Initialize a new Howl group object.
         * @param  {Object} o Passed in properties for this group.
         * @return {Howl}
         */
        init: function(o) {
          var self = this;
          if (!Howler3.ctx) {
            setupAudioContext();
          }
          self._autoplay = o.autoplay || false;
          self._format = typeof o.format !== "string" ? o.format : [o.format];
          self._html5 = o.html5 || false;
          self._muted = o.mute || false;
          self._loop = o.loop || false;
          self._pool = o.pool || 5;
          self._preload = typeof o.preload === "boolean" || o.preload === "metadata" ? o.preload : true;
          self._rate = o.rate || 1;
          self._sprite = o.sprite || {};
          self._src = typeof o.src !== "string" ? o.src : [o.src];
          self._volume = o.volume !== void 0 ? o.volume : 1;
          self._xhr = {
            method: o.xhr && o.xhr.method ? o.xhr.method : "GET",
            headers: o.xhr && o.xhr.headers ? o.xhr.headers : null,
            withCredentials: o.xhr && o.xhr.withCredentials ? o.xhr.withCredentials : false
          };
          self._duration = 0;
          self._state = "unloaded";
          self._sounds = [];
          self._endTimers = {};
          self._queue = [];
          self._playLock = false;
          self._onend = o.onend ? [{ fn: o.onend }] : [];
          self._onfade = o.onfade ? [{ fn: o.onfade }] : [];
          self._onload = o.onload ? [{ fn: o.onload }] : [];
          self._onloaderror = o.onloaderror ? [{ fn: o.onloaderror }] : [];
          self._onplayerror = o.onplayerror ? [{ fn: o.onplayerror }] : [];
          self._onpause = o.onpause ? [{ fn: o.onpause }] : [];
          self._onplay = o.onplay ? [{ fn: o.onplay }] : [];
          self._onstop = o.onstop ? [{ fn: o.onstop }] : [];
          self._onmute = o.onmute ? [{ fn: o.onmute }] : [];
          self._onvolume = o.onvolume ? [{ fn: o.onvolume }] : [];
          self._onrate = o.onrate ? [{ fn: o.onrate }] : [];
          self._onseek = o.onseek ? [{ fn: o.onseek }] : [];
          self._onunlock = o.onunlock ? [{ fn: o.onunlock }] : [];
          self._onresume = [];
          self._webAudio = Howler3.usingWebAudio && !self._html5;
          if (typeof Howler3.ctx !== "undefined" && Howler3.ctx && Howler3.autoUnlock) {
            Howler3._unlockAudio();
          }
          Howler3._howls.push(self);
          if (self._autoplay) {
            self._queue.push({
              event: "play",
              action: function() {
                self.play();
              }
            });
          }
          if (self._preload && self._preload !== "none") {
            self.load();
          }
          return self;
        },
        /**
         * Load the audio file.
         * @return {Howler}
         */
        load: function() {
          var self = this;
          var url = null;
          if (Howler3.noAudio) {
            self._emit("loaderror", null, "No audio support.");
            return;
          }
          if (typeof self._src === "string") {
            self._src = [self._src];
          }
          for (var i = 0; i < self._src.length; i++) {
            var ext, str;
            if (self._format && self._format[i]) {
              ext = self._format[i];
            } else {
              str = self._src[i];
              if (typeof str !== "string") {
                self._emit("loaderror", null, "Non-string found in selected audio sources - ignoring.");
                continue;
              }
              ext = /^data:audio\/([^;,]+);/i.exec(str);
              if (!ext) {
                ext = /\.([^.]+)$/.exec(str.split("?", 1)[0]);
              }
              if (ext) {
                ext = ext[1].toLowerCase();
              }
            }
            if (!ext) {
              console.warn('No file extension was found. Consider using the "format" property or specify an extension.');
            }
            if (ext && Howler3.codecs(ext)) {
              url = self._src[i];
              break;
            }
          }
          if (!url) {
            self._emit("loaderror", null, "No codec support for selected audio sources.");
            return;
          }
          self._src = url;
          self._state = "loading";
          if (window.location.protocol === "https:" && url.slice(0, 5) === "http:") {
            self._html5 = true;
            self._webAudio = false;
          }
          new Sound2(self);
          if (self._webAudio) {
            loadBuffer(self);
          }
          return self;
        },
        /**
         * Play a sound or resume previous playback.
         * @param  {String/Number} sprite   Sprite name for sprite playback or sound id to continue previous.
         * @param  {Boolean} internal Internal Use: true prevents event firing.
         * @return {Number}          Sound ID.
         */
        play: function(sprite, internal) {
          var self = this;
          var id = null;
          if (typeof sprite === "number") {
            id = sprite;
            sprite = null;
          } else if (typeof sprite === "string" && self._state === "loaded" && !self._sprite[sprite]) {
            return null;
          } else if (typeof sprite === "undefined") {
            sprite = "__default";
            if (!self._playLock) {
              var num = 0;
              for (var i = 0; i < self._sounds.length; i++) {
                if (self._sounds[i]._paused && !self._sounds[i]._ended) {
                  num++;
                  id = self._sounds[i]._id;
                }
              }
              if (num === 1) {
                sprite = null;
              } else {
                id = null;
              }
            }
          }
          var sound = id ? self._soundById(id) : self._inactiveSound();
          if (!sound) {
            return null;
          }
          if (id && !sprite) {
            sprite = sound._sprite || "__default";
          }
          if (self._state !== "loaded") {
            sound._sprite = sprite;
            sound._ended = false;
            var soundId = sound._id;
            self._queue.push({
              event: "play",
              action: function() {
                self.play(soundId);
              }
            });
            return soundId;
          }
          if (id && !sound._paused) {
            if (!internal) {
              self._loadQueue("play");
            }
            return sound._id;
          }
          if (self._webAudio) {
            Howler3._autoResume();
          }
          var seek = Math.max(0, sound._seek > 0 ? sound._seek : self._sprite[sprite][0] / 1e3);
          var duration = Math.max(0, (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3 - seek);
          var timeout = duration * 1e3 / Math.abs(sound._rate);
          var start = self._sprite[sprite][0] / 1e3;
          var stop = (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3;
          sound._sprite = sprite;
          sound._ended = false;
          var setParams = function() {
            sound._paused = false;
            sound._seek = seek;
            sound._start = start;
            sound._stop = stop;
            sound._loop = !!(sound._loop || self._sprite[sprite][2]);
          };
          if (seek >= stop) {
            self._ended(sound);
            return;
          }
          var node = sound._node;
          if (self._webAudio) {
            var playWebAudio = function() {
              self._playLock = false;
              setParams();
              self._refreshBuffer(sound);
              var vol = sound._muted || self._muted ? 0 : sound._volume;
              node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
              sound._playStart = Howler3.ctx.currentTime;
              if (typeof node.bufferSource.start === "undefined") {
                sound._loop ? node.bufferSource.noteGrainOn(0, seek, 86400) : node.bufferSource.noteGrainOn(0, seek, duration);
              } else {
                sound._loop ? node.bufferSource.start(0, seek, 86400) : node.bufferSource.start(0, seek, duration);
              }
              if (timeout !== Infinity) {
                self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
              }
              if (!internal) {
                setTimeout(function() {
                  self._emit("play", sound._id);
                  self._loadQueue();
                }, 0);
              }
            };
            if (Howler3.state === "running" && Howler3.ctx.state !== "interrupted") {
              playWebAudio();
            } else {
              self._playLock = true;
              self.once("resume", playWebAudio);
              self._clearTimer(sound._id);
            }
          } else {
            var playHtml5 = function() {
              node.currentTime = seek;
              node.muted = sound._muted || self._muted || Howler3._muted || node.muted;
              node.volume = sound._volume * Howler3.volume();
              node.playbackRate = sound._rate;
              try {
                var play = node.play();
                if (play && typeof Promise !== "undefined" && (play instanceof Promise || typeof play.then === "function")) {
                  self._playLock = true;
                  setParams();
                  play.then(function() {
                    self._playLock = false;
                    node._unlocked = true;
                    if (!internal) {
                      self._emit("play", sound._id);
                    } else {
                      self._loadQueue();
                    }
                  }).catch(function() {
                    self._playLock = false;
                    self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                    sound._ended = true;
                    sound._paused = true;
                  });
                } else if (!internal) {
                  self._playLock = false;
                  setParams();
                  self._emit("play", sound._id);
                }
                node.playbackRate = sound._rate;
                if (node.paused) {
                  self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                  return;
                }
                if (sprite !== "__default" || sound._loop) {
                  self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                } else {
                  self._endTimers[sound._id] = function() {
                    self._ended(sound);
                    node.removeEventListener("ended", self._endTimers[sound._id], false);
                  };
                  node.addEventListener("ended", self._endTimers[sound._id], false);
                }
              } catch (err) {
                self._emit("playerror", sound._id, err);
              }
            };
            if (node.src === "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA") {
              node.src = self._src;
              node.load();
            }
            var loadedNoReadyState = window && window.ejecta || !node.readyState && Howler3._navigator.isCocoonJS;
            if (node.readyState >= 3 || loadedNoReadyState) {
              playHtml5();
            } else {
              self._playLock = true;
              self._state = "loading";
              var listener = function() {
                self._state = "loaded";
                playHtml5();
                node.removeEventListener(Howler3._canPlayEvent, listener, false);
              };
              node.addEventListener(Howler3._canPlayEvent, listener, false);
              self._clearTimer(sound._id);
            }
          }
          return sound._id;
        },
        /**
         * Pause playback and save current position.
         * @param  {Number} id The sound ID (empty to pause all in group).
         * @return {Howl}
         */
        pause: function(id) {
          var self = this;
          if (self._state !== "loaded" || self._playLock) {
            self._queue.push({
              event: "pause",
              action: function() {
                self.pause(id);
              }
            });
            return self;
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            self._clearTimer(ids[i]);
            var sound = self._soundById(ids[i]);
            if (sound && !sound._paused) {
              sound._seek = self.seek(ids[i]);
              sound._rateSeek = 0;
              sound._paused = true;
              self._stopFade(ids[i]);
              if (sound._node) {
                if (self._webAudio) {
                  if (!sound._node.bufferSource) {
                    continue;
                  }
                  if (typeof sound._node.bufferSource.stop === "undefined") {
                    sound._node.bufferSource.noteOff(0);
                  } else {
                    sound._node.bufferSource.stop(0);
                  }
                  self._cleanBuffer(sound._node);
                } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                  sound._node.pause();
                }
              }
            }
            if (!arguments[1]) {
              self._emit("pause", sound ? sound._id : null);
            }
          }
          return self;
        },
        /**
         * Stop playback and reset to start.
         * @param  {Number} id The sound ID (empty to stop all in group).
         * @param  {Boolean} internal Internal Use: true prevents event firing.
         * @return {Howl}
         */
        stop: function(id, internal) {
          var self = this;
          if (self._state !== "loaded" || self._playLock) {
            self._queue.push({
              event: "stop",
              action: function() {
                self.stop(id);
              }
            });
            return self;
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            self._clearTimer(ids[i]);
            var sound = self._soundById(ids[i]);
            if (sound) {
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              sound._paused = true;
              sound._ended = true;
              self._stopFade(ids[i]);
              if (sound._node) {
                if (self._webAudio) {
                  if (sound._node.bufferSource) {
                    if (typeof sound._node.bufferSource.stop === "undefined") {
                      sound._node.bufferSource.noteOff(0);
                    } else {
                      sound._node.bufferSource.stop(0);
                    }
                    self._cleanBuffer(sound._node);
                  }
                } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                  sound._node.currentTime = sound._start || 0;
                  sound._node.pause();
                  if (sound._node.duration === Infinity) {
                    self._clearSound(sound._node);
                  }
                }
              }
              if (!internal) {
                self._emit("stop", sound._id);
              }
            }
          }
          return self;
        },
        /**
         * Mute/unmute a single sound or all sounds in this Howl group.
         * @param  {Boolean} muted Set to true to mute and false to unmute.
         * @param  {Number} id    The sound ID to update (omit to mute/unmute all).
         * @return {Howl}
         */
        mute: function(muted, id) {
          var self = this;
          if (self._state !== "loaded" || self._playLock) {
            self._queue.push({
              event: "mute",
              action: function() {
                self.mute(muted, id);
              }
            });
            return self;
          }
          if (typeof id === "undefined") {
            if (typeof muted === "boolean") {
              self._muted = muted;
            } else {
              return self._muted;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              sound._muted = muted;
              if (sound._interval) {
                self._stopFade(sound._id);
              }
              if (self._webAudio && sound._node) {
                sound._node.gain.setValueAtTime(muted ? 0 : sound._volume, Howler3.ctx.currentTime);
              } else if (sound._node) {
                sound._node.muted = Howler3._muted ? true : muted;
              }
              self._emit("mute", sound._id);
            }
          }
          return self;
        },
        /**
         * Get/set the volume of this sound or of the Howl group. This method can optionally take 0, 1 or 2 arguments.
         *   volume() -> Returns the group's volume value.
         *   volume(id) -> Returns the sound id's current volume.
         *   volume(vol) -> Sets the volume of all sounds in this Howl group.
         *   volume(vol, id) -> Sets the volume of passed sound id.
         * @return {Howl/Number} Returns self or current volume.
         */
        volume: function() {
          var self = this;
          var args = arguments;
          var vol, id;
          if (args.length === 0) {
            return self._volume;
          } else if (args.length === 1 || args.length === 2 && typeof args[1] === "undefined") {
            var ids = self._getSoundIds();
            var index = ids.indexOf(args[0]);
            if (index >= 0) {
              id = parseInt(args[0], 10);
            } else {
              vol = parseFloat(args[0]);
            }
          } else if (args.length >= 2) {
            vol = parseFloat(args[0]);
            id = parseInt(args[1], 10);
          }
          var sound;
          if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "volume",
                action: function() {
                  self.volume.apply(self, args);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              self._volume = vol;
            }
            id = self._getSoundIds(id);
            for (var i = 0; i < id.length; i++) {
              sound = self._soundById(id[i]);
              if (sound) {
                sound._volume = vol;
                if (!args[2]) {
                  self._stopFade(id[i]);
                }
                if (self._webAudio && sound._node && !sound._muted) {
                  sound._node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                } else if (sound._node && !sound._muted) {
                  sound._node.volume = vol * Howler3.volume();
                }
                self._emit("volume", sound._id);
              }
            }
          } else {
            sound = id ? self._soundById(id) : self._sounds[0];
            return sound ? sound._volume : 0;
          }
          return self;
        },
        /**
         * Fade a currently playing sound between two volumes (if no id is passed, all sounds will fade).
         * @param  {Number} from The value to fade from (0.0 to 1.0).
         * @param  {Number} to   The volume to fade to (0.0 to 1.0).
         * @param  {Number} len  Time in milliseconds to fade.
         * @param  {Number} id   The sound id (omit to fade all sounds).
         * @return {Howl}
         */
        fade: function(from, to, len, id) {
          var self = this;
          if (self._state !== "loaded" || self._playLock) {
            self._queue.push({
              event: "fade",
              action: function() {
                self.fade(from, to, len, id);
              }
            });
            return self;
          }
          from = Math.min(Math.max(0, parseFloat(from)), 1);
          to = Math.min(Math.max(0, parseFloat(to)), 1);
          len = parseFloat(len);
          self.volume(from, id);
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (!id) {
                self._stopFade(ids[i]);
              }
              if (self._webAudio && !sound._muted) {
                var currentTime = Howler3.ctx.currentTime;
                var end = currentTime + len / 1e3;
                sound._volume = from;
                sound._node.gain.setValueAtTime(from, currentTime);
                sound._node.gain.linearRampToValueAtTime(to, end);
              }
              self._startFadeInterval(sound, from, to, len, ids[i], typeof id === "undefined");
            }
          }
          return self;
        },
        /**
         * Starts the internal interval to fade a sound.
         * @param  {Object} sound Reference to sound to fade.
         * @param  {Number} from The value to fade from (0.0 to 1.0).
         * @param  {Number} to   The volume to fade to (0.0 to 1.0).
         * @param  {Number} len  Time in milliseconds to fade.
         * @param  {Number} id   The sound id to fade.
         * @param  {Boolean} isGroup   If true, set the volume on the group.
         */
        _startFadeInterval: function(sound, from, to, len, id, isGroup) {
          var self = this;
          var vol = from;
          var diff = to - from;
          var steps = Math.abs(diff / 0.01);
          var stepLen = Math.max(4, steps > 0 ? len / steps : len);
          var lastTick = Date.now();
          sound._fadeTo = to;
          sound._interval = setInterval(function() {
            var tick = (Date.now() - lastTick) / len;
            lastTick = Date.now();
            vol += diff * tick;
            vol = Math.round(vol * 100) / 100;
            if (diff < 0) {
              vol = Math.max(to, vol);
            } else {
              vol = Math.min(to, vol);
            }
            if (self._webAudio) {
              sound._volume = vol;
            } else {
              self.volume(vol, sound._id, true);
            }
            if (isGroup) {
              self._volume = vol;
            }
            if (to < from && vol <= to || to > from && vol >= to) {
              clearInterval(sound._interval);
              sound._interval = null;
              sound._fadeTo = null;
              self.volume(to, sound._id);
              self._emit("fade", sound._id);
            }
          }, stepLen);
        },
        /**
         * Internal method that stops the currently playing fade when
         * a new fade starts, volume is changed or the sound is stopped.
         * @param  {Number} id The sound id.
         * @return {Howl}
         */
        _stopFade: function(id) {
          var self = this;
          var sound = self._soundById(id);
          if (sound && sound._interval) {
            if (self._webAudio) {
              sound._node.gain.cancelScheduledValues(Howler3.ctx.currentTime);
            }
            clearInterval(sound._interval);
            sound._interval = null;
            self.volume(sound._fadeTo, id);
            sound._fadeTo = null;
            self._emit("fade", id);
          }
          return self;
        },
        /**
         * Get/set the loop parameter on a sound. This method can optionally take 0, 1 or 2 arguments.
         *   loop() -> Returns the group's loop value.
         *   loop(id) -> Returns the sound id's loop value.
         *   loop(loop) -> Sets the loop value for all sounds in this Howl group.
         *   loop(loop, id) -> Sets the loop value of passed sound id.
         * @return {Howl/Boolean} Returns self or current loop value.
         */
        loop: function() {
          var self = this;
          var args = arguments;
          var loop, id, sound;
          if (args.length === 0) {
            return self._loop;
          } else if (args.length === 1) {
            if (typeof args[0] === "boolean") {
              loop = args[0];
              self._loop = loop;
            } else {
              sound = self._soundById(parseInt(args[0], 10));
              return sound ? sound._loop : false;
            }
          } else if (args.length === 2) {
            loop = args[0];
            id = parseInt(args[1], 10);
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            sound = self._soundById(ids[i]);
            if (sound) {
              sound._loop = loop;
              if (self._webAudio && sound._node && sound._node.bufferSource) {
                sound._node.bufferSource.loop = loop;
                if (loop) {
                  sound._node.bufferSource.loopStart = sound._start || 0;
                  sound._node.bufferSource.loopEnd = sound._stop;
                  if (self.playing(ids[i])) {
                    self.pause(ids[i], true);
                    self.play(ids[i], true);
                  }
                }
              }
            }
          }
          return self;
        },
        /**
         * Get/set the playback rate of a sound. This method can optionally take 0, 1 or 2 arguments.
         *   rate() -> Returns the first sound node's current playback rate.
         *   rate(id) -> Returns the sound id's current playback rate.
         *   rate(rate) -> Sets the playback rate of all sounds in this Howl group.
         *   rate(rate, id) -> Sets the playback rate of passed sound id.
         * @return {Howl/Number} Returns self or the current playback rate.
         */
        rate: function() {
          var self = this;
          var args = arguments;
          var rate, id;
          if (args.length === 0) {
            id = self._sounds[0]._id;
          } else if (args.length === 1) {
            var ids = self._getSoundIds();
            var index = ids.indexOf(args[0]);
            if (index >= 0) {
              id = parseInt(args[0], 10);
            } else {
              rate = parseFloat(args[0]);
            }
          } else if (args.length === 2) {
            rate = parseFloat(args[0]);
            id = parseInt(args[1], 10);
          }
          var sound;
          if (typeof rate === "number") {
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "rate",
                action: function() {
                  self.rate.apply(self, args);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              self._rate = rate;
            }
            id = self._getSoundIds(id);
            for (var i = 0; i < id.length; i++) {
              sound = self._soundById(id[i]);
              if (sound) {
                if (self.playing(id[i])) {
                  sound._rateSeek = self.seek(id[i]);
                  sound._playStart = self._webAudio ? Howler3.ctx.currentTime : sound._playStart;
                }
                sound._rate = rate;
                if (self._webAudio && sound._node && sound._node.bufferSource) {
                  sound._node.bufferSource.playbackRate.setValueAtTime(rate, Howler3.ctx.currentTime);
                } else if (sound._node) {
                  sound._node.playbackRate = rate;
                }
                var seek = self.seek(id[i]);
                var duration = (self._sprite[sound._sprite][0] + self._sprite[sound._sprite][1]) / 1e3 - seek;
                var timeout = duration * 1e3 / Math.abs(sound._rate);
                if (self._endTimers[id[i]] || !sound._paused) {
                  self._clearTimer(id[i]);
                  self._endTimers[id[i]] = setTimeout(self._ended.bind(self, sound), timeout);
                }
                self._emit("rate", sound._id);
              }
            }
          } else {
            sound = self._soundById(id);
            return sound ? sound._rate : self._rate;
          }
          return self;
        },
        /**
         * Get/set the seek position of a sound. This method can optionally take 0, 1 or 2 arguments.
         *   seek() -> Returns the first sound node's current seek position.
         *   seek(id) -> Returns the sound id's current seek position.
         *   seek(seek) -> Sets the seek position of the first sound node.
         *   seek(seek, id) -> Sets the seek position of passed sound id.
         * @return {Howl/Number} Returns self or the current seek position.
         */
        seek: function() {
          var self = this;
          var args = arguments;
          var seek, id;
          if (args.length === 0) {
            if (self._sounds.length) {
              id = self._sounds[0]._id;
            }
          } else if (args.length === 1) {
            var ids = self._getSoundIds();
            var index = ids.indexOf(args[0]);
            if (index >= 0) {
              id = parseInt(args[0], 10);
            } else if (self._sounds.length) {
              id = self._sounds[0]._id;
              seek = parseFloat(args[0]);
            }
          } else if (args.length === 2) {
            seek = parseFloat(args[0]);
            id = parseInt(args[1], 10);
          }
          if (typeof id === "undefined") {
            return 0;
          }
          if (typeof seek === "number" && (self._state !== "loaded" || self._playLock)) {
            self._queue.push({
              event: "seek",
              action: function() {
                self.seek.apply(self, args);
              }
            });
            return self;
          }
          var sound = self._soundById(id);
          if (sound) {
            if (typeof seek === "number" && seek >= 0) {
              var playing = self.playing(id);
              if (playing) {
                self.pause(id, true);
              }
              sound._seek = seek;
              sound._ended = false;
              self._clearTimer(id);
              if (!self._webAudio && sound._node && !isNaN(sound._node.duration)) {
                sound._node.currentTime = seek;
              }
              var seekAndEmit = function() {
                if (playing) {
                  self.play(id, true);
                }
                self._emit("seek", id);
              };
              if (playing && !self._webAudio) {
                var emitSeek = function() {
                  if (!self._playLock) {
                    seekAndEmit();
                  } else {
                    setTimeout(emitSeek, 0);
                  }
                };
                setTimeout(emitSeek, 0);
              } else {
                seekAndEmit();
              }
            } else {
              if (self._webAudio) {
                var realTime = self.playing(id) ? Howler3.ctx.currentTime - sound._playStart : 0;
                var rateSeek = sound._rateSeek ? sound._rateSeek - sound._seek : 0;
                return sound._seek + (rateSeek + realTime * Math.abs(sound._rate));
              } else {
                return sound._node.currentTime;
              }
            }
          }
          return self;
        },
        /**
         * Check if a specific sound is currently playing or not (if id is provided), or check if at least one of the sounds in the group is playing or not.
         * @param  {Number}  id The sound id to check. If none is passed, the whole sound group is checked.
         * @return {Boolean} True if playing and false if not.
         */
        playing: function(id) {
          var self = this;
          if (typeof id === "number") {
            var sound = self._soundById(id);
            return sound ? !sound._paused : false;
          }
          for (var i = 0; i < self._sounds.length; i++) {
            if (!self._sounds[i]._paused) {
              return true;
            }
          }
          return false;
        },
        /**
         * Get the duration of this sound. Passing a sound id will return the sprite duration.
         * @param  {Number} id The sound id to check. If none is passed, return full source duration.
         * @return {Number} Audio duration in seconds.
         */
        duration: function(id) {
          var self = this;
          var duration = self._duration;
          var sound = self._soundById(id);
          if (sound) {
            duration = self._sprite[sound._sprite][1] / 1e3;
          }
          return duration;
        },
        /**
         * Returns the current loaded state of this Howl.
         * @return {String} 'unloaded', 'loading', 'loaded'
         */
        state: function() {
          return this._state;
        },
        /**
         * Unload and destroy the current Howl object.
         * This will immediately stop all sound instances attached to this group.
         */
        unload: function() {
          var self = this;
          var sounds = self._sounds;
          for (var i = 0; i < sounds.length; i++) {
            if (!sounds[i]._paused) {
              self.stop(sounds[i]._id);
            }
            if (!self._webAudio) {
              self._clearSound(sounds[i]._node);
              sounds[i]._node.removeEventListener("error", sounds[i]._errorFn, false);
              sounds[i]._node.removeEventListener(Howler3._canPlayEvent, sounds[i]._loadFn, false);
              sounds[i]._node.removeEventListener("ended", sounds[i]._endFn, false);
              Howler3._releaseHtml5Audio(sounds[i]._node);
            }
            delete sounds[i]._node;
            self._clearTimer(sounds[i]._id);
          }
          var index = Howler3._howls.indexOf(self);
          if (index >= 0) {
            Howler3._howls.splice(index, 1);
          }
          var remCache = true;
          for (i = 0; i < Howler3._howls.length; i++) {
            if (Howler3._howls[i]._src === self._src || self._src.indexOf(Howler3._howls[i]._src) >= 0) {
              remCache = false;
              break;
            }
          }
          if (cache && remCache) {
            delete cache[self._src];
          }
          Howler3.noAudio = false;
          self._state = "unloaded";
          self._sounds = [];
          self = null;
          return null;
        },
        /**
         * Listen to a custom event.
         * @param  {String}   event Event name.
         * @param  {Function} fn    Listener to call.
         * @param  {Number}   id    (optional) Only listen to events for this sound.
         * @param  {Number}   once  (INTERNAL) Marks event to fire only once.
         * @return {Howl}
         */
        on: function(event, fn, id, once) {
          var self = this;
          var events = self["_on" + event];
          if (typeof fn === "function") {
            events.push(once ? { id, fn, once } : { id, fn });
          }
          return self;
        },
        /**
         * Remove a custom event. Call without parameters to remove all events.
         * @param  {String}   event Event name.
         * @param  {Function} fn    Listener to remove. Leave empty to remove all.
         * @param  {Number}   id    (optional) Only remove events for this sound.
         * @return {Howl}
         */
        off: function(event, fn, id) {
          var self = this;
          var events = self["_on" + event];
          var i = 0;
          if (typeof fn === "number") {
            id = fn;
            fn = null;
          }
          if (fn || id) {
            for (i = 0; i < events.length; i++) {
              var isId = id === events[i].id;
              if (fn === events[i].fn && isId || !fn && isId) {
                events.splice(i, 1);
                break;
              }
            }
          } else if (event) {
            self["_on" + event] = [];
          } else {
            var keys = Object.keys(self);
            for (i = 0; i < keys.length; i++) {
              if (keys[i].indexOf("_on") === 0 && Array.isArray(self[keys[i]])) {
                self[keys[i]] = [];
              }
            }
          }
          return self;
        },
        /**
         * Listen to a custom event and remove it once fired.
         * @param  {String}   event Event name.
         * @param  {Function} fn    Listener to call.
         * @param  {Number}   id    (optional) Only listen to events for this sound.
         * @return {Howl}
         */
        once: function(event, fn, id) {
          var self = this;
          self.on(event, fn, id, 1);
          return self;
        },
        /**
         * Emit all events of a specific type and pass the sound id.
         * @param  {String} event Event name.
         * @param  {Number} id    Sound ID.
         * @param  {Number} msg   Message to go with event.
         * @return {Howl}
         */
        _emit: function(event, id, msg) {
          var self = this;
          var events = self["_on" + event];
          for (var i = events.length - 1; i >= 0; i--) {
            if (!events[i].id || events[i].id === id || event === "load") {
              setTimeout(function(fn) {
                fn.call(this, id, msg);
              }.bind(self, events[i].fn), 0);
              if (events[i].once) {
                self.off(event, events[i].fn, events[i].id);
              }
            }
          }
          self._loadQueue(event);
          return self;
        },
        /**
         * Queue of actions initiated before the sound has loaded.
         * These will be called in sequence, with the next only firing
         * after the previous has finished executing (even if async like play).
         * @return {Howl}
         */
        _loadQueue: function(event) {
          var self = this;
          if (self._queue.length > 0) {
            var task = self._queue[0];
            if (task.event === event) {
              self._queue.shift();
              self._loadQueue();
            }
            if (!event) {
              task.action();
            }
          }
          return self;
        },
        /**
         * Fired when playback ends at the end of the duration.
         * @param  {Sound} sound The sound object to work with.
         * @return {Howl}
         */
        _ended: function(sound) {
          var self = this;
          var sprite = sound._sprite;
          if (!self._webAudio && sound._node && !sound._node.paused && !sound._node.ended && sound._node.currentTime < sound._stop) {
            setTimeout(self._ended.bind(self, sound), 100);
            return self;
          }
          var loop = !!(sound._loop || self._sprite[sprite][2]);
          self._emit("end", sound._id);
          if (!self._webAudio && loop) {
            self.stop(sound._id, true).play(sound._id);
          }
          if (self._webAudio && loop) {
            self._emit("play", sound._id);
            sound._seek = sound._start || 0;
            sound._rateSeek = 0;
            sound._playStart = Howler3.ctx.currentTime;
            var timeout = (sound._stop - sound._start) * 1e3 / Math.abs(sound._rate);
            self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
          }
          if (self._webAudio && !loop) {
            sound._paused = true;
            sound._ended = true;
            sound._seek = sound._start || 0;
            sound._rateSeek = 0;
            self._clearTimer(sound._id);
            self._cleanBuffer(sound._node);
            Howler3._autoSuspend();
          }
          if (!self._webAudio && !loop) {
            self.stop(sound._id, true);
          }
          return self;
        },
        /**
         * Clear the end timer for a sound playback.
         * @param  {Number} id The sound ID.
         * @return {Howl}
         */
        _clearTimer: function(id) {
          var self = this;
          if (self._endTimers[id]) {
            if (typeof self._endTimers[id] !== "function") {
              clearTimeout(self._endTimers[id]);
            } else {
              var sound = self._soundById(id);
              if (sound && sound._node) {
                sound._node.removeEventListener("ended", self._endTimers[id], false);
              }
            }
            delete self._endTimers[id];
          }
          return self;
        },
        /**
         * Return the sound identified by this ID, or return null.
         * @param  {Number} id Sound ID
         * @return {Object}    Sound object or null.
         */
        _soundById: function(id) {
          var self = this;
          for (var i = 0; i < self._sounds.length; i++) {
            if (id === self._sounds[i]._id) {
              return self._sounds[i];
            }
          }
          return null;
        },
        /**
         * Return an inactive sound from the pool or create a new one.
         * @return {Sound} Sound playback object.
         */
        _inactiveSound: function() {
          var self = this;
          self._drain();
          for (var i = 0; i < self._sounds.length; i++) {
            if (self._sounds[i]._ended) {
              return self._sounds[i].reset();
            }
          }
          return new Sound2(self);
        },
        /**
         * Drain excess inactive sounds from the pool.
         */
        _drain: function() {
          var self = this;
          var limit = self._pool;
          var cnt = 0;
          var i = 0;
          if (self._sounds.length < limit) {
            return;
          }
          for (i = 0; i < self._sounds.length; i++) {
            if (self._sounds[i]._ended) {
              cnt++;
            }
          }
          for (i = self._sounds.length - 1; i >= 0; i--) {
            if (cnt <= limit) {
              return;
            }
            if (self._sounds[i]._ended) {
              if (self._webAudio && self._sounds[i]._node) {
                self._sounds[i]._node.disconnect(0);
              }
              self._sounds.splice(i, 1);
              cnt--;
            }
          }
        },
        /**
         * Get all ID's from the sounds pool.
         * @param  {Number} id Only return one ID if one is passed.
         * @return {Array}    Array of IDs.
         */
        _getSoundIds: function(id) {
          var self = this;
          if (typeof id === "undefined") {
            var ids = [];
            for (var i = 0; i < self._sounds.length; i++) {
              ids.push(self._sounds[i]._id);
            }
            return ids;
          } else {
            return [id];
          }
        },
        /**
         * Load the sound back into the buffer source.
         * @param  {Sound} sound The sound object to work with.
         * @return {Howl}
         */
        _refreshBuffer: function(sound) {
          var self = this;
          sound._node.bufferSource = Howler3.ctx.createBufferSource();
          sound._node.bufferSource.buffer = cache[self._src];
          if (sound._panner) {
            sound._node.bufferSource.connect(sound._panner);
          } else {
            sound._node.bufferSource.connect(sound._node);
          }
          sound._node.bufferSource.loop = sound._loop;
          if (sound._loop) {
            sound._node.bufferSource.loopStart = sound._start || 0;
            sound._node.bufferSource.loopEnd = sound._stop || 0;
          }
          sound._node.bufferSource.playbackRate.setValueAtTime(sound._rate, Howler3.ctx.currentTime);
          return self;
        },
        /**
         * Prevent memory leaks by cleaning up the buffer source after playback.
         * @param  {Object} node Sound's audio node containing the buffer source.
         * @return {Howl}
         */
        _cleanBuffer: function(node) {
          var self = this;
          var isIOS = Howler3._navigator && Howler3._navigator.vendor.indexOf("Apple") >= 0;
          if (!node.bufferSource) {
            return self;
          }
          if (Howler3._scratchBuffer && node.bufferSource) {
            node.bufferSource.onended = null;
            node.bufferSource.disconnect(0);
            if (isIOS) {
              try {
                node.bufferSource.buffer = Howler3._scratchBuffer;
              } catch (e) {
              }
            }
          }
          node.bufferSource = null;
          return self;
        },
        /**
         * Set the source to a 0-second silence to stop any downloading (except in IE).
         * @param  {Object} node Audio node to clear.
         */
        _clearSound: function(node) {
          var checkIE = /MSIE |Trident\//.test(Howler3._navigator && Howler3._navigator.userAgent);
          if (!checkIE) {
            node.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
          }
        }
      };
      var Sound2 = function(howl) {
        this._parent = howl;
        this.init();
      };
      Sound2.prototype = {
        /**
         * Initialize a new Sound object.
         * @return {Sound}
         */
        init: function() {
          var self = this;
          var parent = self._parent;
          self._muted = parent._muted;
          self._loop = parent._loop;
          self._volume = parent._volume;
          self._rate = parent._rate;
          self._seek = 0;
          self._paused = true;
          self._ended = true;
          self._sprite = "__default";
          self._id = ++Howler3._counter;
          parent._sounds.push(self);
          self.create();
          return self;
        },
        /**
         * Create and setup a new sound object, whether HTML5 Audio or Web Audio.
         * @return {Sound}
         */
        create: function() {
          var self = this;
          var parent = self._parent;
          var volume = Howler3._muted || self._muted || self._parent._muted ? 0 : self._volume;
          if (parent._webAudio) {
            self._node = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
            self._node.gain.setValueAtTime(volume, Howler3.ctx.currentTime);
            self._node.paused = true;
            self._node.connect(Howler3.masterGain);
          } else if (!Howler3.noAudio) {
            self._node = Howler3._obtainHtml5Audio();
            self._errorFn = self._errorListener.bind(self);
            self._node.addEventListener("error", self._errorFn, false);
            self._loadFn = self._loadListener.bind(self);
            self._node.addEventListener(Howler3._canPlayEvent, self._loadFn, false);
            self._endFn = self._endListener.bind(self);
            self._node.addEventListener("ended", self._endFn, false);
            self._node.src = parent._src;
            self._node.preload = parent._preload === true ? "auto" : parent._preload;
            self._node.volume = volume * Howler3.volume();
            self._node.load();
          }
          return self;
        },
        /**
         * Reset the parameters of this sound to the original state (for recycle).
         * @return {Sound}
         */
        reset: function() {
          var self = this;
          var parent = self._parent;
          self._muted = parent._muted;
          self._loop = parent._loop;
          self._volume = parent._volume;
          self._rate = parent._rate;
          self._seek = 0;
          self._rateSeek = 0;
          self._paused = true;
          self._ended = true;
          self._sprite = "__default";
          self._id = ++Howler3._counter;
          return self;
        },
        /**
         * HTML5 Audio error listener callback.
         */
        _errorListener: function() {
          var self = this;
          self._parent._emit("loaderror", self._id, self._node.error ? self._node.error.code : 0);
          self._node.removeEventListener("error", self._errorFn, false);
        },
        /**
         * HTML5 Audio canplaythrough listener callback.
         */
        _loadListener: function() {
          var self = this;
          var parent = self._parent;
          parent._duration = Math.ceil(self._node.duration * 10) / 10;
          if (Object.keys(parent._sprite).length === 0) {
            parent._sprite = { __default: [0, parent._duration * 1e3] };
          }
          if (parent._state !== "loaded") {
            parent._state = "loaded";
            parent._emit("load");
            parent._loadQueue();
          }
          self._node.removeEventListener(Howler3._canPlayEvent, self._loadFn, false);
        },
        /**
         * HTML5 Audio ended listener callback.
         */
        _endListener: function() {
          var self = this;
          var parent = self._parent;
          if (parent._duration === Infinity) {
            parent._duration = Math.ceil(self._node.duration * 10) / 10;
            if (parent._sprite.__default[1] === Infinity) {
              parent._sprite.__default[1] = parent._duration * 1e3;
            }
            parent._ended(self);
          }
          self._node.removeEventListener("ended", self._endFn, false);
        }
      };
      var cache = {};
      var loadBuffer = function(self) {
        var url = self._src;
        if (cache[url]) {
          self._duration = cache[url].duration;
          loadSound(self);
          return;
        }
        if (/^data:[^;]+;base64,/.test(url)) {
          var data = atob(url.split(",")[1]);
          var dataView = new Uint8Array(data.length);
          for (var i = 0; i < data.length; ++i) {
            dataView[i] = data.charCodeAt(i);
          }
          decodeAudioData(dataView.buffer, self);
        } else {
          var xhr = new XMLHttpRequest();
          xhr.open(self._xhr.method, url, true);
          xhr.withCredentials = self._xhr.withCredentials;
          xhr.responseType = "arraybuffer";
          if (self._xhr.headers) {
            Object.keys(self._xhr.headers).forEach(function(key) {
              xhr.setRequestHeader(key, self._xhr.headers[key]);
            });
          }
          xhr.onload = function() {
            var code = (xhr.status + "")[0];
            if (code !== "0" && code !== "2" && code !== "3") {
              self._emit("loaderror", null, "Failed loading audio file with status: " + xhr.status + ".");
              return;
            }
            decodeAudioData(xhr.response, self);
          };
          xhr.onerror = function() {
            if (self._webAudio) {
              self._html5 = true;
              self._webAudio = false;
              self._sounds = [];
              delete cache[url];
              self.load();
            }
          };
          safeXhrSend(xhr);
        }
      };
      var safeXhrSend = function(xhr) {
        try {
          xhr.send();
        } catch (e) {
          xhr.onerror();
        }
      };
      var decodeAudioData = function(arraybuffer, self) {
        var error = function() {
          self._emit("loaderror", null, "Decoding audio data failed.");
        };
        var success = function(buffer) {
          if (buffer && self._sounds.length > 0) {
            cache[self._src] = buffer;
            loadSound(self, buffer);
          } else {
            error();
          }
        };
        if (typeof Promise !== "undefined" && Howler3.ctx.decodeAudioData.length === 1) {
          Howler3.ctx.decodeAudioData(arraybuffer).then(success).catch(error);
        } else {
          Howler3.ctx.decodeAudioData(arraybuffer, success, error);
        }
      };
      var loadSound = function(self, buffer) {
        if (buffer && !self._duration) {
          self._duration = buffer.duration;
        }
        if (Object.keys(self._sprite).length === 0) {
          self._sprite = { __default: [0, self._duration * 1e3] };
        }
        if (self._state !== "loaded") {
          self._state = "loaded";
          self._emit("load");
          self._loadQueue();
        }
      };
      var setupAudioContext = function() {
        if (!Howler3.usingWebAudio) {
          return;
        }
        try {
          if (typeof AudioContext !== "undefined") {
            Howler3.ctx = new AudioContext();
          } else if (typeof webkitAudioContext !== "undefined") {
            Howler3.ctx = new webkitAudioContext();
          } else {
            Howler3.usingWebAudio = false;
          }
        } catch (e) {
          Howler3.usingWebAudio = false;
        }
        if (!Howler3.ctx) {
          Howler3.usingWebAudio = false;
        }
        var iOS = /iP(hone|od|ad)/.test(Howler3._navigator && Howler3._navigator.platform);
        var appVersion = Howler3._navigator && Howler3._navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/);
        var version = appVersion ? parseInt(appVersion[1], 10) : null;
        if (iOS && version && version < 9) {
          var safari = /safari/.test(Howler3._navigator && Howler3._navigator.userAgent.toLowerCase());
          if (Howler3._navigator && !safari) {
            Howler3.usingWebAudio = false;
          }
        }
        if (Howler3.usingWebAudio) {
          Howler3.masterGain = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
          Howler3.masterGain.gain.setValueAtTime(Howler3._muted ? 0 : Howler3._volume, Howler3.ctx.currentTime);
          Howler3.masterGain.connect(Howler3.ctx.destination);
        }
        Howler3._setup();
      };
      if (typeof define === "function" && define.amd) {
        define([], function() {
          return {
            Howler: Howler3,
            Howl: Howl3
          };
        });
      }
      if (typeof exports !== "undefined") {
        exports.Howler = Howler3;
        exports.Howl = Howl3;
      }
      if (typeof global !== "undefined") {
        global.HowlerGlobal = HowlerGlobal2;
        global.Howler = Howler3;
        global.Howl = Howl3;
        global.Sound = Sound2;
      } else if (typeof window !== "undefined") {
        window.HowlerGlobal = HowlerGlobal2;
        window.Howler = Howler3;
        window.Howl = Howl3;
        window.Sound = Sound2;
      }
    })();
    (function() {
      "use strict";
      HowlerGlobal.prototype._pos = [0, 0, 0];
      HowlerGlobal.prototype._orientation = [0, 0, -1, 0, 1, 0];
      HowlerGlobal.prototype.stereo = function(pan) {
        var self = this;
        if (!self.ctx || !self.ctx.listener) {
          return self;
        }
        for (var i = self._howls.length - 1; i >= 0; i--) {
          self._howls[i].stereo(pan);
        }
        return self;
      };
      HowlerGlobal.prototype.pos = function(x, y, z) {
        var self = this;
        if (!self.ctx || !self.ctx.listener) {
          return self;
        }
        y = typeof y !== "number" ? self._pos[1] : y;
        z = typeof z !== "number" ? self._pos[2] : z;
        if (typeof x === "number") {
          self._pos = [x, y, z];
          if (typeof self.ctx.listener.positionX !== "undefined") {
            self.ctx.listener.positionX.setTargetAtTime(self._pos[0], Howler.ctx.currentTime, 0.1);
            self.ctx.listener.positionY.setTargetAtTime(self._pos[1], Howler.ctx.currentTime, 0.1);
            self.ctx.listener.positionZ.setTargetAtTime(self._pos[2], Howler.ctx.currentTime, 0.1);
          } else {
            self.ctx.listener.setPosition(self._pos[0], self._pos[1], self._pos[2]);
          }
        } else {
          return self._pos;
        }
        return self;
      };
      HowlerGlobal.prototype.orientation = function(x, y, z, xUp, yUp, zUp) {
        var self = this;
        if (!self.ctx || !self.ctx.listener) {
          return self;
        }
        var or = self._orientation;
        y = typeof y !== "number" ? or[1] : y;
        z = typeof z !== "number" ? or[2] : z;
        xUp = typeof xUp !== "number" ? or[3] : xUp;
        yUp = typeof yUp !== "number" ? or[4] : yUp;
        zUp = typeof zUp !== "number" ? or[5] : zUp;
        if (typeof x === "number") {
          self._orientation = [x, y, z, xUp, yUp, zUp];
          if (typeof self.ctx.listener.forwardX !== "undefined") {
            self.ctx.listener.forwardX.setTargetAtTime(x, Howler.ctx.currentTime, 0.1);
            self.ctx.listener.forwardY.setTargetAtTime(y, Howler.ctx.currentTime, 0.1);
            self.ctx.listener.forwardZ.setTargetAtTime(z, Howler.ctx.currentTime, 0.1);
            self.ctx.listener.upX.setTargetAtTime(xUp, Howler.ctx.currentTime, 0.1);
            self.ctx.listener.upY.setTargetAtTime(yUp, Howler.ctx.currentTime, 0.1);
            self.ctx.listener.upZ.setTargetAtTime(zUp, Howler.ctx.currentTime, 0.1);
          } else {
            self.ctx.listener.setOrientation(x, y, z, xUp, yUp, zUp);
          }
        } else {
          return or;
        }
        return self;
      };
      Howl.prototype.init = /* @__PURE__ */ (function(_super) {
        return function(o) {
          var self = this;
          self._orientation = o.orientation || [1, 0, 0];
          self._stereo = o.stereo || null;
          self._pos = o.pos || null;
          self._pannerAttr = {
            coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : 360,
            coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : 360,
            coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : 0,
            distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : "inverse",
            maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : 1e4,
            panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : "HRTF",
            refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : 1,
            rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : 1
          };
          self._onstereo = o.onstereo ? [{ fn: o.onstereo }] : [];
          self._onpos = o.onpos ? [{ fn: o.onpos }] : [];
          self._onorientation = o.onorientation ? [{ fn: o.onorientation }] : [];
          return _super.call(this, o);
        };
      })(Howl.prototype.init);
      Howl.prototype.stereo = function(pan, id) {
        var self = this;
        if (!self._webAudio) {
          return self;
        }
        if (self._state !== "loaded") {
          self._queue.push({
            event: "stereo",
            action: function() {
              self.stereo(pan, id);
            }
          });
          return self;
        }
        var pannerType = typeof Howler.ctx.createStereoPanner === "undefined" ? "spatial" : "stereo";
        if (typeof id === "undefined") {
          if (typeof pan === "number") {
            self._stereo = pan;
            self._pos = [pan, 0, 0];
          } else {
            return self._stereo;
          }
        }
        var ids = self._getSoundIds(id);
        for (var i = 0; i < ids.length; i++) {
          var sound = self._soundById(ids[i]);
          if (sound) {
            if (typeof pan === "number") {
              sound._stereo = pan;
              sound._pos = [pan, 0, 0];
              if (sound._node) {
                sound._pannerAttr.panningModel = "equalpower";
                if (!sound._panner || !sound._panner.pan) {
                  setupPanner(sound, pannerType);
                }
                if (pannerType === "spatial") {
                  if (typeof sound._panner.positionX !== "undefined") {
                    sound._panner.positionX.setValueAtTime(pan, Howler.ctx.currentTime);
                    sound._panner.positionY.setValueAtTime(0, Howler.ctx.currentTime);
                    sound._panner.positionZ.setValueAtTime(0, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setPosition(pan, 0, 0);
                  }
                } else {
                  sound._panner.pan.setValueAtTime(pan, Howler.ctx.currentTime);
                }
              }
              self._emit("stereo", sound._id);
            } else {
              return sound._stereo;
            }
          }
        }
        return self;
      };
      Howl.prototype.pos = function(x, y, z, id) {
        var self = this;
        if (!self._webAudio) {
          return self;
        }
        if (self._state !== "loaded") {
          self._queue.push({
            event: "pos",
            action: function() {
              self.pos(x, y, z, id);
            }
          });
          return self;
        }
        y = typeof y !== "number" ? 0 : y;
        z = typeof z !== "number" ? -0.5 : z;
        if (typeof id === "undefined") {
          if (typeof x === "number") {
            self._pos = [x, y, z];
          } else {
            return self._pos;
          }
        }
        var ids = self._getSoundIds(id);
        for (var i = 0; i < ids.length; i++) {
          var sound = self._soundById(ids[i]);
          if (sound) {
            if (typeof x === "number") {
              sound._pos = [x, y, z];
              if (sound._node) {
                if (!sound._panner || sound._panner.pan) {
                  setupPanner(sound, "spatial");
                }
                if (typeof sound._panner.positionX !== "undefined") {
                  sound._panner.positionX.setValueAtTime(x, Howler.ctx.currentTime);
                  sound._panner.positionY.setValueAtTime(y, Howler.ctx.currentTime);
                  sound._panner.positionZ.setValueAtTime(z, Howler.ctx.currentTime);
                } else {
                  sound._panner.setPosition(x, y, z);
                }
              }
              self._emit("pos", sound._id);
            } else {
              return sound._pos;
            }
          }
        }
        return self;
      };
      Howl.prototype.orientation = function(x, y, z, id) {
        var self = this;
        if (!self._webAudio) {
          return self;
        }
        if (self._state !== "loaded") {
          self._queue.push({
            event: "orientation",
            action: function() {
              self.orientation(x, y, z, id);
            }
          });
          return self;
        }
        y = typeof y !== "number" ? self._orientation[1] : y;
        z = typeof z !== "number" ? self._orientation[2] : z;
        if (typeof id === "undefined") {
          if (typeof x === "number") {
            self._orientation = [x, y, z];
          } else {
            return self._orientation;
          }
        }
        var ids = self._getSoundIds(id);
        for (var i = 0; i < ids.length; i++) {
          var sound = self._soundById(ids[i]);
          if (sound) {
            if (typeof x === "number") {
              sound._orientation = [x, y, z];
              if (sound._node) {
                if (!sound._panner) {
                  if (!sound._pos) {
                    sound._pos = self._pos || [0, 0, -0.5];
                  }
                  setupPanner(sound, "spatial");
                }
                if (typeof sound._panner.orientationX !== "undefined") {
                  sound._panner.orientationX.setValueAtTime(x, Howler.ctx.currentTime);
                  sound._panner.orientationY.setValueAtTime(y, Howler.ctx.currentTime);
                  sound._panner.orientationZ.setValueAtTime(z, Howler.ctx.currentTime);
                } else {
                  sound._panner.setOrientation(x, y, z);
                }
              }
              self._emit("orientation", sound._id);
            } else {
              return sound._orientation;
            }
          }
        }
        return self;
      };
      Howl.prototype.pannerAttr = function() {
        var self = this;
        var args = arguments;
        var o, id, sound;
        if (!self._webAudio) {
          return self;
        }
        if (args.length === 0) {
          return self._pannerAttr;
        } else if (args.length === 1) {
          if (typeof args[0] === "object") {
            o = args[0];
            if (typeof id === "undefined") {
              if (!o.pannerAttr) {
                o.pannerAttr = {
                  coneInnerAngle: o.coneInnerAngle,
                  coneOuterAngle: o.coneOuterAngle,
                  coneOuterGain: o.coneOuterGain,
                  distanceModel: o.distanceModel,
                  maxDistance: o.maxDistance,
                  refDistance: o.refDistance,
                  rolloffFactor: o.rolloffFactor,
                  panningModel: o.panningModel
                };
              }
              self._pannerAttr = {
                coneInnerAngle: typeof o.pannerAttr.coneInnerAngle !== "undefined" ? o.pannerAttr.coneInnerAngle : self._coneInnerAngle,
                coneOuterAngle: typeof o.pannerAttr.coneOuterAngle !== "undefined" ? o.pannerAttr.coneOuterAngle : self._coneOuterAngle,
                coneOuterGain: typeof o.pannerAttr.coneOuterGain !== "undefined" ? o.pannerAttr.coneOuterGain : self._coneOuterGain,
                distanceModel: typeof o.pannerAttr.distanceModel !== "undefined" ? o.pannerAttr.distanceModel : self._distanceModel,
                maxDistance: typeof o.pannerAttr.maxDistance !== "undefined" ? o.pannerAttr.maxDistance : self._maxDistance,
                refDistance: typeof o.pannerAttr.refDistance !== "undefined" ? o.pannerAttr.refDistance : self._refDistance,
                rolloffFactor: typeof o.pannerAttr.rolloffFactor !== "undefined" ? o.pannerAttr.rolloffFactor : self._rolloffFactor,
                panningModel: typeof o.pannerAttr.panningModel !== "undefined" ? o.pannerAttr.panningModel : self._panningModel
              };
            }
          } else {
            sound = self._soundById(parseInt(args[0], 10));
            return sound ? sound._pannerAttr : self._pannerAttr;
          }
        } else if (args.length === 2) {
          o = args[0];
          id = parseInt(args[1], 10);
        }
        var ids = self._getSoundIds(id);
        for (var i = 0; i < ids.length; i++) {
          sound = self._soundById(ids[i]);
          if (sound) {
            var pa = sound._pannerAttr;
            pa = {
              coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : pa.coneInnerAngle,
              coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : pa.coneOuterAngle,
              coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : pa.coneOuterGain,
              distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : pa.distanceModel,
              maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : pa.maxDistance,
              refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : pa.refDistance,
              rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : pa.rolloffFactor,
              panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : pa.panningModel
            };
            var panner = sound._panner;
            if (!panner) {
              if (!sound._pos) {
                sound._pos = self._pos || [0, 0, -0.5];
              }
              setupPanner(sound, "spatial");
              panner = sound._panner;
            }
            panner.coneInnerAngle = pa.coneInnerAngle;
            panner.coneOuterAngle = pa.coneOuterAngle;
            panner.coneOuterGain = pa.coneOuterGain;
            panner.distanceModel = pa.distanceModel;
            panner.maxDistance = pa.maxDistance;
            panner.refDistance = pa.refDistance;
            panner.rolloffFactor = pa.rolloffFactor;
            panner.panningModel = pa.panningModel;
          }
        }
        return self;
      };
      Sound.prototype.init = /* @__PURE__ */ (function(_super) {
        return function() {
          var self = this;
          var parent = self._parent;
          self._orientation = parent._orientation;
          self._stereo = parent._stereo;
          self._pos = parent._pos;
          self._pannerAttr = parent._pannerAttr;
          _super.call(this);
          if (self._stereo) {
            parent.stereo(self._stereo);
          } else if (self._pos) {
            parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
          }
        };
      })(Sound.prototype.init);
      Sound.prototype.reset = /* @__PURE__ */ (function(_super) {
        return function() {
          var self = this;
          var parent = self._parent;
          self._orientation = parent._orientation;
          self._stereo = parent._stereo;
          self._pos = parent._pos;
          self._pannerAttr = parent._pannerAttr;
          if (self._stereo) {
            parent.stereo(self._stereo);
          } else if (self._pos) {
            parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
          } else if (self._panner) {
            self._panner.disconnect(0);
            self._panner = void 0;
            parent._refreshBuffer(self);
          }
          return _super.call(this);
        };
      })(Sound.prototype.reset);
      var setupPanner = function(sound, type) {
        type = type || "spatial";
        if (type === "spatial") {
          sound._panner = Howler.ctx.createPanner();
          sound._panner.coneInnerAngle = sound._pannerAttr.coneInnerAngle;
          sound._panner.coneOuterAngle = sound._pannerAttr.coneOuterAngle;
          sound._panner.coneOuterGain = sound._pannerAttr.coneOuterGain;
          sound._panner.distanceModel = sound._pannerAttr.distanceModel;
          sound._panner.maxDistance = sound._pannerAttr.maxDistance;
          sound._panner.refDistance = sound._pannerAttr.refDistance;
          sound._panner.rolloffFactor = sound._pannerAttr.rolloffFactor;
          sound._panner.panningModel = sound._pannerAttr.panningModel;
          if (typeof sound._panner.positionX !== "undefined") {
            sound._panner.positionX.setValueAtTime(sound._pos[0], Howler.ctx.currentTime);
            sound._panner.positionY.setValueAtTime(sound._pos[1], Howler.ctx.currentTime);
            sound._panner.positionZ.setValueAtTime(sound._pos[2], Howler.ctx.currentTime);
          } else {
            sound._panner.setPosition(sound._pos[0], sound._pos[1], sound._pos[2]);
          }
          if (typeof sound._panner.orientationX !== "undefined") {
            sound._panner.orientationX.setValueAtTime(sound._orientation[0], Howler.ctx.currentTime);
            sound._panner.orientationY.setValueAtTime(sound._orientation[1], Howler.ctx.currentTime);
            sound._panner.orientationZ.setValueAtTime(sound._orientation[2], Howler.ctx.currentTime);
          } else {
            sound._panner.setOrientation(sound._orientation[0], sound._orientation[1], sound._orientation[2]);
          }
        } else {
          sound._panner = Howler.ctx.createStereoPanner();
          sound._panner.pan.setValueAtTime(sound._stereo, Howler.ctx.currentTime);
        }
        sound._panner.connect(sound._node);
        if (!sound._paused) {
          sound._parent.pause(sound._id, true).play(sound._id, true);
        }
      };
    })();
  }
});

// src/main.ts
import * as THREE3 from "three";

// src/audio.ts
var import_howler = __toESM(require_howler());
var AudioManager = class {
  bgm = null;
  sfx = /* @__PURE__ */ new Map();
  unlocked = false;
  muted = false;
  constructor(initialMuted = false) {
    this.muted = initialMuted;
    import_howler.Howler.mute(this.muted);
  }
  init() {
    if (this.bgm) return;
    this.bgm = new import_howler.Howl({
      src: ["assets/audio/bgm.mp3"],
      loop: true,
      volume: 0.34,
      preload: true
    });
    const manifest = {
      move_ok: ["assets/audio/sfx_move_ok.wav", 0.45],
      move_bad: ["assets/audio/sfx_move_bad.wav", 0.52],
      crystal: ["assets/audio/sfx_crystal.wav", 0.58],
      shield_burst: ["assets/audio/sfx_shield_burst.wav", 0.55],
      isotope_crack: ["assets/audio/sfx_isotope_crack.wav", 0.48],
      isotope_collapse: ["assets/audio/sfx_isotope_collapse.wav", 0.58],
      upgrade: ["assets/audio/sfx_upgrade.wav", 0.55],
      sector_clear: ["assets/audio/sfx_sector_clear.wav", 0.62],
      game_over: ["assets/audio/sfx_game_over.wav", 0.55],
      ui_click: ["assets/audio/sfx_ui_click.wav", 0.38]
    };
    for (const [key, [src, volume]] of Object.entries(manifest)) {
      this.sfx.set(
        key,
        new import_howler.Howl({
          src: [src],
          volume,
          preload: true
        })
      );
    }
  }
  unlockAndStartBgm() {
    this.init();
    if (!this.unlocked) {
      this.unlocked = true;
      if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
        void import_howler.Howler.ctx.resume().catch(() => {
        });
      }
    }
    if (this.bgm && !this.bgm.playing() && !this.muted) {
      this.bgm.play();
    }
  }
  play(name) {
    if (this.muted || !this.unlocked) return;
    const sound = this.sfx.get(name);
    if (sound) {
      sound.play();
    }
  }
  setMuted(muted) {
    this.muted = muted;
    import_howler.Howler.mute(muted);
    if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
  }
  isMuted() {
    return this.muted;
  }
  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }
};

// src/periodicData.ts
var ELEMENTS = [
  // Period 1 (row 0)
  { z: 1, symbol: "H", name: "Hydrogen", period: 1, group: 1, col: 0, row: 0, category: "Nonmetal", ionization: 1312, radius: 53, electronegativity: 2.2 },
  { z: 2, symbol: "He", name: "Helium", period: 1, group: 18, col: 7, row: 0, category: "Noble Gas", ionization: 2372, radius: 31, electronegativity: null },
  // Period 2 (row 1)
  { z: 3, symbol: "Li", name: "Lithium", period: 2, group: 1, col: 0, row: 1, category: "Alkali Metal", ionization: 520, radius: 167, electronegativity: 0.98 },
  { z: 4, symbol: "Be", name: "Beryllium", period: 2, group: 2, col: 1, row: 1, category: "Alkaline Earth", ionization: 899, radius: 112, electronegativity: 1.57 },
  { z: 5, symbol: "B", name: "Boron", period: 2, group: 13, col: 2, row: 1, category: "Metalloid", ionization: 801, radius: 87, electronegativity: 2.04 },
  { z: 6, symbol: "C", name: "Carbon", period: 2, group: 14, col: 3, row: 1, category: "Nonmetal", ionization: 1086, radius: 67, electronegativity: 2.55 },
  { z: 7, symbol: "N", name: "Nitrogen", period: 2, group: 15, col: 4, row: 1, category: "Nonmetal", ionization: 1402, radius: 56, electronegativity: 3.04 },
  { z: 8, symbol: "O", name: "Oxygen", period: 2, group: 16, col: 5, row: 1, category: "Nonmetal", ionization: 1314, radius: 48, electronegativity: 3.44 },
  { z: 9, symbol: "F", name: "Fluorine", period: 2, group: 17, col: 6, row: 1, category: "Halogen", ionization: 1681, radius: 42, electronegativity: 3.98 },
  { z: 10, symbol: "Ne", name: "Neon", period: 2, group: 18, col: 7, row: 1, category: "Noble Gas", ionization: 2081, radius: 38, electronegativity: null },
  // Period 3 (row 2)
  { z: 11, symbol: "Na", name: "Sodium", period: 3, group: 1, col: 0, row: 2, category: "Alkali Metal", ionization: 496, radius: 190, electronegativity: 0.93 },
  { z: 12, symbol: "Mg", name: "Magnesium", period: 3, group: 2, col: 1, row: 2, category: "Alkaline Earth", ionization: 738, radius: 145, electronegativity: 1.31 },
  { z: 13, symbol: "Al", name: "Aluminum", period: 3, group: 13, col: 2, row: 2, category: "Post-Transition", ionization: 578, radius: 118, electronegativity: 1.61 },
  { z: 14, symbol: "Si", name: "Silicon", period: 3, group: 14, col: 3, row: 2, category: "Metalloid", ionization: 787, radius: 111, electronegativity: 1.9 },
  { z: 15, symbol: "P", name: "Phosphorus", period: 3, group: 15, col: 4, row: 2, category: "Nonmetal", ionization: 1012, radius: 98, electronegativity: 2.19 },
  { z: 16, symbol: "S", name: "Sulfur", period: 3, group: 16, col: 5, row: 2, category: "Nonmetal", ionization: 1e3, radius: 88, electronegativity: 2.58 },
  { z: 17, symbol: "Cl", name: "Chlorine", period: 3, group: 17, col: 6, row: 2, category: "Halogen", ionization: 1251, radius: 79, electronegativity: 3.16 },
  { z: 18, symbol: "Ar", name: "Argon", period: 3, group: 18, col: 7, row: 2, category: "Noble Gas", ionization: 1521, radius: 71, electronegativity: null },
  // Period 4 (row 3)
  { z: 19, symbol: "K", name: "Potassium", period: 4, group: 1, col: 0, row: 3, category: "Alkali Metal", ionization: 419, radius: 243, electronegativity: 0.82 },
  { z: 20, symbol: "Ca", name: "Calcium", period: 4, group: 2, col: 1, row: 3, category: "Alkaline Earth", ionization: 590, radius: 194, electronegativity: 1 },
  { z: 31, symbol: "Ga", name: "Gallium", period: 4, group: 13, col: 2, row: 3, category: "Post-Transition", ionization: 579, radius: 136, electronegativity: 1.81 },
  { z: 32, symbol: "Ge", name: "Germanium", period: 4, group: 14, col: 3, row: 3, category: "Metalloid", ionization: 762, radius: 125, electronegativity: 2.01 },
  { z: 33, symbol: "As", name: "Arsenic", period: 4, group: 15, col: 4, row: 3, category: "Metalloid", ionization: 947, radius: 114, electronegativity: 2.18 },
  { z: 34, symbol: "Se", name: "Selenium", period: 4, group: 16, col: 5, row: 3, category: "Nonmetal", ionization: 941, radius: 103, electronegativity: 2.55 },
  { z: 35, symbol: "Br", name: "Bromine", period: 4, group: 17, col: 6, row: 3, category: "Halogen", ionization: 1140, radius: 94, electronegativity: 2.96 },
  { z: 36, symbol: "Kr", name: "Krypton", period: 4, group: 18, col: 7, row: 3, category: "Noble Gas", ionization: 1351, radius: 88, electronegativity: null },
  // Period 5 (row 4)
  { z: 37, symbol: "Rb", name: "Rubidium", period: 5, group: 1, col: 0, row: 4, category: "Alkali Metal", ionization: 403, radius: 265, electronegativity: 0.82 },
  { z: 38, symbol: "Sr", name: "Strontium", period: 5, group: 2, col: 1, row: 4, category: "Alkaline Earth", ionization: 549, radius: 219, electronegativity: 0.95 },
  { z: 49, symbol: "In", name: "Indium", period: 5, group: 13, col: 2, row: 4, category: "Post-Transition", ionization: 558, radius: 156, electronegativity: 1.78 },
  { z: 50, symbol: "Sn", name: "Tin", period: 5, group: 14, col: 3, row: 4, category: "Post-Transition", ionization: 709, radius: 145, electronegativity: 1.96 },
  { z: 51, symbol: "Sb", name: "Antimony", period: 5, group: 15, col: 4, row: 4, category: "Metalloid", ionization: 834, radius: 133, electronegativity: 2.05 },
  { z: 52, symbol: "Te", name: "Tellurium", period: 5, group: 16, col: 5, row: 4, category: "Metalloid", ionization: 869, radius: 123, electronegativity: 2.1 },
  { z: 53, symbol: "I", name: "Iodine", period: 5, group: 17, col: 6, row: 4, category: "Halogen", ionization: 1008, radius: 115, electronegativity: 2.66 },
  { z: 54, symbol: "Xe", name: "Xenon", period: 5, group: 18, col: 7, row: 4, category: "Noble Gas", ionization: 1170, radius: 108, electronegativity: null }
];
var ELEMENT_BY_SYMBOL = new Map(
  ELEMENTS.map((el) => [el.symbol, el])
);
var ELEMENT_BY_COORD = new Map(
  ELEMENTS.map((el) => [`${el.col},${el.row}`, el])
);
var GROUP_LABELS = ["1", "2", "13", "14", "15", "16", "17", "18"];
function getElementAt(col, row) {
  return ELEMENT_BY_COORD.get(`${col},${row}`);
}
function getTrendDisplayValue(el, trend) {
  if (trend === "ionization") return `${el.ionization} kJ/mol`;
  if (trend === "radius") return `${el.radius} pm`;
  return el.electronegativity !== null ? `${el.electronegativity.toFixed(2)} EN` : "Inert (\u2014)";
}
function getTrendShortValue(el, trend) {
  if (trend === "ionization") return `${el.ionization}`;
  if (trend === "radius") return `${el.radius}pm`;
  return el.electronegativity !== null ? `${el.electronegativity.toFixed(1)}` : "INERT";
}
function getTrendLabel(trend) {
  if (trend === "ionization") return "IONIZATION ENERGY";
  if (trend === "radius") return "ATOMIC RADIUS";
  return "ELECTRONEGATIVITY";
}
function getTrendRuleHint(trend, direction) {
  const climbsRightAndUp = trend === "ionization" || trend === "electronegativity";
  const wantRightAndUp = climbsRightAndUp && direction === "ascend" || !climbsRightAndUp && direction === "descend";
  if (wantRightAndUp) {
    return trend === "electronegativity" ? "Legal: Right \u2192 & Up \u2191 (Avoid Inert Group 18)" : "Legal: Right \u2192 across period \u2022 Up \u2191 group";
  }
  return "Legal: Left \u2190 across period \u2022 Down \u2193 group";
}
function getNormalizedElevation(el, trend) {
  if (trend === "ionization") {
    const raw2 = (el.ionization - 403) / (2372 - 403);
    return Math.max(0.05, Math.min(1, raw2));
  }
  if (trend === "radius") {
    const raw2 = (el.radius - 31) / (265 - 31);
    return Math.max(0.05, Math.min(1, raw2));
  }
  if (el.electronegativity === null) return 0.08;
  const raw = (el.electronegativity - 0.82) / (3.98 - 0.82);
  return Math.max(0.12, Math.min(1, raw));
}
function evaluateMove(from, to, trend, direction) {
  if (trend === "electronegativity" && to.electronegativity === null) {
    return {
      legal: false,
      isInertHazard: true,
      shieldDelta: -20,
      reason: "Full valence shell \u2014 Noble gases are inert!"
    };
  }
  const dCol = to.col - from.col;
  const dRow = to.row - from.row;
  let trendIncreased = false;
  if (trend === "ionization" || trend === "electronegativity") {
    trendIncreased = dCol > 0 || dRow < 0;
  } else {
    trendIncreased = dCol < 0 || dRow > 0;
  }
  const isLegal = direction === "ascend" ? trendIncreased : !trendIncreased;
  if (isLegal) {
    if (trend === "ionization") {
      if (direction === "ascend") {
        return {
          legal: true,
          shieldDelta: 2,
          reason: dCol > 0 ? "+Z_eff \u2022 Stronger nuclear pull across period!" : "\u2212Shells \u2022 Less electron shielding up group!"
        };
      }
      return {
        legal: true,
        shieldDelta: 2,
        reason: dCol < 0 ? "\u2212Z_eff \u2022 Weaker nuclear pull moving left!" : "+Shells \u2022 More electron shielding down group!"
      };
    }
    if (trend === "radius") {
      if (direction === "ascend") {
        return {
          legal: true,
          shieldDelta: 2,
          reason: dCol < 0 ? "\u2212Z_eff \u2022 Weaker pull expands atomic radius!" : "+Shells \u2022 New energy level enlarges atom!"
        };
      }
      return {
        legal: true,
        shieldDelta: 2,
        reason: dCol > 0 ? "+Z_eff \u2022 Stronger nuclear pull contracts radius!" : "\u2212Shells \u2022 Fewer energy levels shrink atom!"
      };
    }
    if (direction === "ascend") {
      return {
        legal: true,
        shieldDelta: 2,
        reason: dCol > 0 ? "+Z_eff \u2022 Stronger pull on bonding electrons!" : "\u2212Radius \u2022 Nucleus attracts electrons tighter!"
      };
    }
    return {
      legal: true,
      shieldDelta: 2,
      reason: dCol < 0 ? "\u2212Z_eff \u2022 Weaker attraction for bonding electrons!" : "+Shielding \u2022 Outer electrons held more loosely!"
    };
  }
  const drain = -20;
  if (trend === "ionization") {
    if (direction === "ascend") {
      return {
        legal: false,
        shieldDelta: drain,
        reason: dRow > 0 ? "\u221220 Shield \u2022 Electron shielding increased!" : "\u221220 Shield \u2022 Weaker nuclear pull moving left!"
      };
    }
    return {
      legal: false,
      shieldDelta: drain,
      reason: dRow < 0 ? "\u221220 Shield \u2022 Less shielding raised ionization energy!" : "\u221220 Shield \u2022 Stronger nuclear pull moving right!"
    };
  }
  if (trend === "radius") {
    if (direction === "ascend") {
      return {
        legal: false,
        shieldDelta: drain,
        reason: dCol > 0 ? "\u221220 Shield \u2022 Higher nuclear charge shrinks radius!" : "\u221220 Shield \u2022 Fewer electron shells shrink radius!"
      };
    }
    return {
      legal: false,
      shieldDelta: drain,
      reason: dCol < 0 ? "\u221220 Shield \u2022 Weaker pull expanded atomic radius!" : "\u221220 Shield \u2022 Added electron shell expanded radius!"
    };
  }
  return {
    legal: false,
    shieldDelta: drain,
    reason: dRow > 0 ? "\u221220 Shield \u2022 Greater shielding weakens electron pull!" : "\u221220 Shield \u2022 Lower nuclear charge reduces EN!"
  };
}
var SECTORS = [
  {
    id: 1,
    name: "Ionization Ascent",
    shortLabel: "S1: IE \u2191",
    trend: "ionization",
    direction: "ascend",
    startSymbol: "Rb",
    // Legal path: right (+col) or up (-row)
    // Rb(0,4)->K(0,3)->Ca(1,3)->Mg(1,2)->Si(3,2)->P(4,2)->O(5,1)->F(6,1)->Ne(7,1)->He(7,0)
    crystals: ["Ca", "Si", "O", "Ne"],
    isotopes: ["Mg", "P"],
    upgradeTile: "K",
    takeaway: "Ionization energy climbs \u2192 right across periods (stronger nuclear charge) and \u2191 up groups (less electron shielding)."
  },
  {
    id: 2,
    name: "Atomic Swell",
    shortLabel: "S2: Radius \u2191",
    trend: "radius",
    direction: "ascend",
    startSymbol: "Ne",
    // Legal path: left (-col) or down (+row)
    // Ne(7,1)->F(6,1)->S(5,2)->P(4,2)->Ge(3,3)->Ga(2,3)->Sr(1,4)->Rb(0,4)
    crystals: ["F", "P", "Ga", "Sr", "Rb"],
    isotopes: ["S", "Ge", "Ca"],
    upgradeTile: "O",
    takeaway: "Atomic radius swells \u2190 left across periods (weaker nuclear pull) and \u2193 down groups (additional electron shells)."
  },
  {
    id: 3,
    name: "Electronegativity Ridge",
    shortLabel: "S3: EN \u2191",
    trend: "electronegativity",
    direction: "ascend",
    startSymbol: "Rb",
    // Legal path: right (+col) or up (-row), avoiding Group 18 noble gases
    crystals: ["Sr", "Al", "P", "O", "F"],
    isotopes: ["Ca", "Si", "S", "Cl"],
    upgradeTile: "Mg",
    takeaway: "Electronegativity peaks at Fluorine (3.98) \u2014 small radius + strong nuclear charge. Noble gases have full shells and stay inert."
  },
  {
    id: 4,
    name: "Ionization Descent",
    shortLabel: "S4: IE \u2193",
    trend: "ionization",
    direction: "descend",
    startSymbol: "He",
    // Legal path: left (-col) or down (+row)
    // He(7,0)->Ne(7,1)->Cl(6,2)->S(5,2)->As(4,3)->Ge(3,3)->In(2,4)->Sr(1,4)->Rb(0,4)
    crystals: ["Cl", "As", "In", "Sr", "Rb"],
    isotopes: ["Ar", "Se", "Sn", "K"],
    takeaway: "Descending ionization energy moves \u2193 down groups (more shielding) and \u2190 left across periods (weaker nuclear pull)."
  },
  {
    id: 5,
    name: "Radius Contraction",
    shortLabel: "S5: Radius \u2193",
    trend: "radius",
    direction: "descend",
    startSymbol: "Rb",
    // Legal path: right (+col) or up (-row)
    crystals: ["K", "Mg", "Si", "N", "F", "He"],
    isotopes: ["Ca", "Al", "P", "O", "Ne"],
    takeaway: "Atomic radius contracts \u2192 right across a period as protons pull electrons closer, and \u2191 up a group with fewer shells."
  },
  {
    id: 6,
    name: "Master Peak Expedition",
    shortLabel: "S6: Master EN \u2191",
    trend: "electronegativity",
    direction: "ascend",
    startSymbol: "Rb",
    // Tougher isotope layout, 6 crystals across the whole table
    crystals: ["K", "Ga", "Si", "N", "O", "F"],
    isotopes: ["Na", "Ca", "Ge", "P", "S", "C", "Cl"],
    takeaway: "Mastery achieved! You navigated all three periodic trends across s-block and p-block peaks."
  }
];

// src/platform.ts
var STORAGE_KEY = "periodic_peak_progress_v1";
var DEFAULT_PROGRESS = {
  schemaVersion: 1,
  highScore: 0,
  highestSector: 0,
  muted: false
};
var memoryFallback = /* @__PURE__ */ new Map();
function readLocalFallback(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const raw = memoryFallback.get(key);
    return raw ? JSON.parse(raw) : null;
  }
}
function writeLocalFallback(key, value) {
  const serialized = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    memoryFallback.set(key, serialized);
  }
}
async function loadProgress() {
  try {
    const storage = window.pillowfort?.storage;
    const raw = storage ? await Promise.race([
      storage.get(STORAGE_KEY, void 0),
      new Promise((resolve) => setTimeout(() => resolve(null), 600))
    ]) : readLocalFallback(STORAGE_KEY);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_PROGRESS };
    }
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      highestSector: Number.isFinite(raw.highestSector) ? Math.max(0, Number(raw.highestSector)) : 0,
      muted: Boolean(raw.muted)
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}
async function saveProgress(progress) {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      await storage.set(STORAGE_KEY, progress);
    } else {
      writeLocalFallback(STORAGE_KEY, progress);
    }
  } catch {
  }
}
function registerAutoSave(getProgress) {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [STORAGE_KEY]: getProgress() }),
      { intervalMs: 12e3 }
    );
  }
  return () => {
  };
}
function hapticPulse(ms = 14) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(ms);
    }
  } catch {
  }
}
function isCoarsePointer() {
  try {
    return window.matchMedia?.("(pointer: coarse)").matches ?? false;
  } catch {
    return false;
  }
}

// src/hud.ts
var HudController = class {
  hudTop = document.getElementById("hud-top");
  hudBottom = document.getElementById("hud-bottom");
  titleOverlay = document.getElementById("title-overlay");
  clearOverlay = document.getElementById("clear-overlay");
  gameoverOverlay = document.getElementById("gameover-overlay");
  helpOverlay = document.getElementById("help-overlay");
  hudSector = document.getElementById("hud-sector");
  hudMissionTitle = document.getElementById("hud-mission-title");
  hudMissionRule = document.getElementById("hud-mission-rule");
  hudCrystals = document.getElementById("hud-crystals");
  hudScore = document.getElementById("hud-score");
  hudElZ = document.getElementById("hud-el-z");
  hudElSym = document.getElementById("hud-el-sym");
  hudElName = document.getElementById("hud-el-name");
  hudElVal = document.getElementById("hud-el-val");
  hudElSpec = document.getElementById("hud-el-spec");
  hudShieldPct = document.getElementById("hud-shield-pct");
  hudShieldFill = document.getElementById("hud-shield-fill");
  burstBtn = document.getElementById("shield-burst-btn");
  burstLabel = document.getElementById("burst-label");
  burstSub = document.getElementById("burst-sub");
  feedbackToast = document.getElementById("feedback-toast");
  btnStart = document.getElementById("btn-start");
  btnMute = document.getElementById("btn-mute");
  btnHelp = document.getElementById("btn-help");
  btnCloseHelp = document.getElementById("btn-close-help");
  btnNextSector = document.getElementById("btn-next-sector");
  btnReplaySector = document.getElementById("btn-replay-sector");
  btnRetry = document.getElementById("btn-retry");
  btnMenu = document.getElementById("btn-menu");
  sectorPillsContainer = document.getElementById("sector-pills");
  titleControlsHint = document.getElementById("title-controls-hint");
  clearKicker = document.getElementById("clear-kicker");
  clearTitle = document.getElementById("clear-title");
  clearTakeaway = document.getElementById("clear-takeaway");
  clearScore = document.getElementById("clear-score");
  clearAcc = document.getElementById("clear-acc");
  clearBest = document.getElementById("clear-best");
  goScore = document.getElementById("go-score");
  goCrystals = document.getElementById("go-crystals");
  goBest = document.getElementById("go-best");
  selectedSector = 0;
  toastTimeout = null;
  isReady = false;
  callbacks;
  constructor(callbacks) {
    this.callbacks = callbacks;
    this.buildSectorPills();
    this.updatePointerCopy();
    this.bindEvents();
  }
  updatePointerCopy() {
    if (isCoarsePointer()) {
      this.titleControlsHint.innerHTML = "<span><strong>Tap Tile / Swipe</strong> Move Rover</span><span><strong>Shield Button</strong> Block Drain</span>";
    }
  }
  buildSectorPills() {
    this.sectorPillsContainer.innerHTML = "";
    SECTORS.forEach((sec, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sector-pill${idx === this.selectedSector ? " selected" : ""}`;
      btn.textContent = sec.shortLabel;
      btn.addEventListener("click", () => {
        this.selectedSector = idx;
        this.refreshSectorPills();
      });
      this.sectorPillsContainer.appendChild(btn);
    });
  }
  refreshSectorPills() {
    const children = Array.from(this.sectorPillsContainer.children);
    children.forEach((el, idx) => {
      el.classList.toggle("selected", idx === this.selectedSector);
    });
  }
  bindEvents() {
    this.btnStart.addEventListener("click", () => {
      if (!this.isReady) return;
      this.callbacks.onStart(this.selectedSector);
    });
    this.burstBtn.addEventListener("click", () => {
      this.callbacks.onShieldBurst();
    });
    this.btnMute.addEventListener("click", () => {
      this.callbacks.onToggleMute();
    });
    this.btnHelp.addEventListener("click", () => {
      this.helpOverlay.classList.remove("hud-hidden");
      this.callbacks.onToggleHelp(true);
    });
    this.btnCloseHelp.addEventListener("click", () => {
      this.helpOverlay.classList.add("hud-hidden");
      this.callbacks.onToggleHelp(false);
    });
    this.btnNextSector.addEventListener("click", () => {
      this.callbacks.onNextSector();
    });
    this.btnReplaySector.addEventListener("click", () => {
      this.callbacks.onReplaySector();
    });
    this.btnRetry.addEventListener("click", () => {
      this.callbacks.onReplaySector();
    });
    this.btnMenu.addEventListener("click", () => {
      this.callbacks.onReturnTitle();
    });
  }
  setReady() {
    this.isReady = true;
    this.btnStart.setAttribute("data-gate", "ready");
    this.btnStart.textContent = "LAUNCH ROVER";
  }
  setMuteVisual(muted) {
    this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
  }
  setScreen(screen) {
    const playing = screen === "playing";
    this.hudTop.classList.toggle("hud-hidden", !playing);
    this.hudBottom.classList.toggle("hud-hidden", !playing);
    this.titleOverlay.classList.toggle("hud-hidden", screen !== "title");
    this.clearOverlay.classList.toggle("hud-hidden", screen !== "sector_clear");
    this.gameoverOverlay.classList.toggle("hud-hidden", screen !== "gameover");
    if (screen !== "playing") {
      this.helpOverlay.classList.add("hud-hidden");
    }
  }
  updateHud(state, element) {
    const arrow = state.direction === "ascend" ? "\u2191" : "\u2193";
    const verb = state.direction === "ascend" ? "CLIMB" : "DESCEND";
    this.hudSector.textContent = `SECTOR ${state.sectorIndex + 1}/${SECTORS.length}`;
    this.hudMissionTitle.textContent = `${verb} ${getTrendLabel(state.trend)} ${arrow}`;
    this.hudMissionRule.textContent = getTrendRuleHint(state.trend, state.direction);
    this.hudCrystals.textContent = `\u25C6 ${state.crystalsCollected} / ${state.crystalsTotal}`;
    this.hudScore.textContent = `${state.score}`;
    this.hudElZ.textContent = `${element.z}`;
    this.hudElSym.textContent = element.symbol;
    this.hudElName.textContent = `${element.name}`;
    const trendPrefix = state.trend === "ionization" ? "IE" : state.trend === "radius" ? "Radius" : "EN";
    this.hudElVal.textContent = `${trendPrefix}: ${getTrendDisplayValue(element, state.trend)}`;
    this.hudElSpec.textContent = state.spectrometerLevel === 0 ? "SPECTROMETER Mk.0" : state.spectrometerLevel === 1 ? "SPECTROMETER Mk.I \u2022 ARROWS" : "SPECTROMETER Mk.II \u2022 FULL SCAN";
    const pct = Math.max(0, Math.min(100, Math.round(state.shield / state.maxShield * 100)));
    this.hudShieldPct.textContent = `${pct}%`;
    this.hudShieldFill.style.width = `${pct}%`;
    if (pct <= 30) {
      this.hudShieldFill.style.background = "linear-gradient(90deg, #ff4b5c, #ff8f3f)";
    } else if (state.shieldBurstActive) {
      this.hudShieldFill.style.background = "linear-gradient(90deg, #ffbf3c, #fff199)";
    } else {
      this.hudShieldFill.style.background = "linear-gradient(90deg, #27c8ff, #38e89e)";
    }
    const touch = isCoarsePointer();
    if (state.shieldBurstActive) {
      this.burstBtn.className = "active";
      this.burstLabel.textContent = "SHIELD ACTIVE";
      this.burstSub.textContent = `${state.shieldBurstRemaining.toFixed(1)}s IMMUNE`;
    } else if (state.shieldBurstCooldown > 0.05) {
      this.burstBtn.className = "cooldown";
      this.burstLabel.textContent = "RECHARGING";
      this.burstSub.textContent = `${Math.ceil(state.shieldBurstCooldown)}s`;
    } else {
      this.burstBtn.className = "ready";
      this.burstLabel.textContent = "SHIELD BURST";
      this.burstSub.textContent = touch ? "TAP READY" : "[SPACE] READY";
    }
  }
  showToast(message, tone = "info") {
    this.feedbackToast.textContent = message;
    this.feedbackToast.className = `hud-plate show ${tone}`;
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.feedbackToast.classList.remove("show");
    }, 2200);
  }
  showSectorClear(sectorIndex, score, accuracyPct, bestScore, takeaway) {
    const isFinal = sectorIndex >= SECTORS.length - 1;
    this.clearKicker.textContent = isFinal ? "EXPEDITION COMPLETE" : `SECTOR ${sectorIndex + 1} CLEARED`;
    this.clearTitle.textContent = isFinal ? "MASTER NAVIGATOR" : SECTORS[sectorIndex].name.toUpperCase();
    this.clearTakeaway.textContent = takeaway;
    this.clearScore.textContent = `${score}`;
    this.clearAcc.textContent = `${accuracyPct}%`;
    this.clearBest.textContent = `${bestScore}`;
    this.btnNextSector.textContent = isFinal ? "PLAY AGAIN" : "NEXT SECTOR";
    this.setScreen("sector_clear");
  }
  showGameOver(score, crystalsCollected, crystalsTotal, bestScore) {
    this.goScore.textContent = `${score}`;
    this.goCrystals.textContent = `${crystalsCollected}/${crystalsTotal}`;
    this.goBest.textContent = `${bestScore}`;
    this.setScreen("gameover");
  }
};

// src/shaderWarmup.ts
import * as THREE from "three";
async function warmupShaders({
  renderer,
  scene,
  camera,
  textures = []
}) {
  const savedState = [];
  const liveVisibleLights = /* @__PURE__ */ new Set();
  scene.traverseVisible((obj) => {
    if (obj instanceof THREE.Light) liveVisibleLights.add(obj);
  });
  try {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Light) {
        if (obj.visible && !liveVisibleLights.has(obj)) {
          savedState.push({ obj, visible: obj.visible, frustumCulled: obj.frustumCulled });
          obj.visible = false;
        }
        return;
      }
      if (obj instanceof THREE.Camera) return;
      if (!obj.visible || obj.frustumCulled) {
        savedState.push({ obj, visible: obj.visible, frustumCulled: obj.frustumCulled });
        obj.visible = true;
        obj.frustumCulled = false;
      }
    });
    for (const tex of textures) {
      renderer.initTexture(tex);
    }
    await renderer.compileAsync(scene, camera);
    renderer.render(scene, camera);
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  } finally {
    for (const entry of savedState) {
      entry.obj.visible = entry.visible;
      entry.obj.frustumCulled = entry.frustumCulled;
    }
  }
}

// src/world.ts
import * as THREE2 from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
var TILE_SPACING = 1.62;
var BLOCK_GAP = 0.44;
var BASE_Y = 0;
var MIN_HEIGHT = 0.45;
var MAX_HEIGHT = 3.15;
var PeriodicWorld = class {
  scene;
  camera;
  renderer;
  controls;
  tiles = /* @__PURE__ */ new Map();
  tilePickMeshes = [];
  roverRoot = new THREE2.Group();
  spectrometerDish = null;
  shieldDome;
  shieldDomeMat;
  hoverRing;
  ambientMotes;
  crystalTemplate = null;
  upgradeTemplate = null;
  tileSurfaceTex;
  particles = [];
  raycaster = new THREE2.Raycaster();
  pointerNdc = new THREE2.Vector2();
  // Rover hop animation state
  roverFrom = new THREE2.Vector3();
  roverTo = new THREE2.Vector3();
  roverHopT = 1;
  roverHopDur = 0.22;
  roverFacing = 0;
  roverTargetFacing = 0;
  currentTrend = "ionization";
  currentDirection = "ascend";
  hoveredSymbol = null;
  elapsed = 0;
  titleOrbitMode = true;
  // Center of the Periodic Table platform
  boardCenter = new THREE2.Vector3(0, 0.9, 0);
  constructor(canvas) {
    this.renderer = new THREE2.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE2.SRGBColorSpace;
    this.renderer.toneMapping = THREE2.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE2.PCFShadowMap;
    this.scene = new THREE2.Scene();
    this.scene.background = new THREE2.Color("#13223c");
    this.scene.fog = new THREE2.FogExp2("#13223c", 0.017);
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    this.camera = new THREE2.PerspectiveCamera(38, w / Math.max(1, h), 0.5, 160);
    this.camera.position.set(4, 14.8, 16.4);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.enablePan = false;
    this.controls.minDistance = 12;
    this.controls.maxDistance = 28;
    this.controls.minPolarAngle = Math.PI * 0.16;
    this.controls.maxPolarAngle = Math.PI * 0.42;
    this.controls.target.copy(this.boardCenter);
    const texLoader = new THREE2.TextureLoader();
    this.tileSurfaceTex = texLoader.load("assets/textures/tile_surface.jpg");
    this.tileSurfaceTex.colorSpace = THREE2.SRGBColorSpace;
    this.tileSurfaceTex.wrapS = THREE2.RepeatWrapping;
    this.tileSurfaceTex.wrapT = THREE2.RepeatWrapping;
    this.tileSurfaceTex.repeat.set(1, 1);
    this.setupLightingAndBackdrop();
    this.buildPlatformFrame();
    const domeGeo = new THREE2.IcosahedronGeometry(0.86, 1);
    this.shieldDomeMat = new THREE2.MeshBasicMaterial({
      color: "#4cf0ff",
      transparent: true,
      opacity: 0,
      wireframe: false,
      depthWrite: false,
      side: THREE2.DoubleSide
    });
    this.shieldDome = new THREE2.Mesh(domeGeo, this.shieldDomeMat);
    this.shieldDome.position.y = 0.45;
    this.shieldDome.visible = true;
    this.roverRoot.add(this.shieldDome);
    this.scene.add(this.roverRoot);
    const ringGeo = new THREE2.RingGeometry(0.56, 0.72, 6);
    ringGeo.rotateX(-Math.PI / 2);
    ringGeo.rotateY(Math.PI / 6);
    const ringMat = new THREE2.MeshBasicMaterial({
      color: "#3ee6ff",
      transparent: true,
      opacity: 0.85,
      side: THREE2.DoubleSide
    });
    this.hoverRing = new THREE2.Mesh(ringGeo, ringMat);
    this.hoverRing.visible = false;
    this.scene.add(this.hoverRing);
    this.ambientMotes = this.createAmbientParticles();
    this.scene.add(this.ambientMotes);
    this.initBurstParticlePool();
    this.resize(w, h);
  }
  setupLightingAndBackdrop() {
    const hemi = new THREE2.HemisphereLight("#9ad8ff", "#2c3d5e", 1.65);
    this.scene.add(hemi);
    const dir = new THREE2.DirectionalLight("#fff4de", 2.8);
    dir.position.set(12, 22, 14);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 2;
    dir.shadow.camera.far = 55;
    dir.shadow.camera.left = -14;
    dir.shadow.camera.right = 14;
    dir.shadow.camera.top = 12;
    dir.shadow.camera.bottom = -12;
    dir.shadow.bias = -5e-4;
    this.scene.add(dir);
    const rim = new THREE2.DirectionalLight("#55c2ff", 1.05);
    rim.position.set(-14, 10, -12);
    this.scene.add(rim);
    const skyGeo = new THREE2.SphereGeometry(75, 24, 16);
    const pos = skyGeo.attributes.position;
    const colors = [];
    const topCol = new THREE2.Color("#0c1830");
    const midCol = new THREE2.Color("#1c3357");
    const botCol = new THREE2.Color("#112038");
    const tmp = new THREE2.Color();
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / 75;
      if (y >= 0) {
        tmp.copy(midCol).lerp(topCol, Math.min(1, y * 1.4));
      } else {
        tmp.copy(midCol).lerp(botCol, Math.min(1, -y * 2));
      }
      colors.push(tmp.r, tmp.g, tmp.b);
    }
    skyGeo.setAttribute("color", new THREE2.Float32BufferAttribute(colors, 3));
    const skyMat = new THREE2.MeshBasicMaterial({
      vertexColors: true,
      side: THREE2.BackSide,
      fog: false
    });
    this.scene.add(new THREE2.Mesh(skyGeo, skyMat));
  }
  buildPlatformFrame() {
    const deckW = 8 * TILE_SPACING + BLOCK_GAP + 1.4;
    const deckD = 5 * TILE_SPACING + 1.4;
    const deckGeo = new THREE2.BoxGeometry(deckW, 0.42, deckD);
    const deckMat = new THREE2.MeshStandardMaterial({
      color: "#1b2c47",
      map: this.tileSurfaceTex,
      roughness: 0.72,
      metalness: 0.28
    });
    const deck = new THREE2.Mesh(deckGeo, deckMat);
    deck.position.set(0, -0.24, 0);
    deck.receiveShadow = true;
    this.scene.add(deck);
    const trimGeo = new THREE2.EdgesGeometry(new THREE2.BoxGeometry(deckW + 0.06, 0.44, deckD + 0.06));
    const trimMat = new THREE2.LineBasicMaterial({ color: "#3ee6ff", transparent: true, opacity: 0.55 });
    const trim = new THREE2.LineSegments(trimGeo, trimMat);
    trim.position.copy(deck.position);
    this.scene.add(trim);
    const bridgeMat = new THREE2.MeshBasicMaterial({
      color: "#3ee6ff",
      transparent: true,
      opacity: 0.35
    });
    const x1 = this.gridToWorldX(1);
    const x2 = this.gridToWorldX(2);
    const bridgeX = (x1 + x2) * 0.5;
    for (let row = 1; row <= 4; row++) {
      const z = this.gridToWorldZ(row);
      const bar = new THREE2.Mesh(new THREE2.BoxGeometry(x2 - x1 - 0.8, 0.06, 0.16), bridgeMat);
      bar.position.set(bridgeX, 0.04, z);
      this.scene.add(bar);
    }
    for (let col = 0; col < 8; col++) {
      const sprite = this.createAxisLabel(`G${GROUP_LABELS[col]}`, "#7bd8ff");
      sprite.position.set(this.gridToWorldX(col), 0.35, this.gridToWorldZ(0) - 1.25);
      sprite.scale.set(1.05, 0.52, 1);
      this.scene.add(sprite);
    }
    for (let row = 0; row < 5; row++) {
      const sprite = this.createAxisLabel(`P${row + 1}`, "#ffbe5c");
      sprite.position.set(this.gridToWorldX(0) - 1.32, 0.35, this.gridToWorldZ(row));
      sprite.scale.set(0.95, 0.52, 1);
      this.scene.add(sprite);
    }
  }
  createAxisLabel(text, color) {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 128, 64);
    ctx.fillStyle = "rgba(11, 20, 38, 0.78)";
    ctx.fillRect(10, 10, 108, 44);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 108, 44);
    ctx.fillStyle = color;
    ctx.font = "700 28px ChakraPetch, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 64, 34);
    const tex = new THREE2.CanvasTexture(canvas);
    tex.colorSpace = THREE2.SRGBColorSpace;
    const mat = new THREE2.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
    return new THREE2.Sprite(mat);
  }
  createAmbientParticles() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = 0.8 + Math.random() * 8.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    const geo = new THREE2.BufferGeometry();
    geo.setAttribute("position", new THREE2.BufferAttribute(positions, 3));
    const mat = new THREE2.PointsMaterial({
      color: "#7eeeff",
      size: 0.14,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    });
    return new THREE2.Points(geo, mat);
  }
  initBurstParticlePool() {
    const geo = new THREE2.OctahedronGeometry(0.11, 0);
    for (let i = 0; i < 42; i++) {
      const mat = new THREE2.MeshBasicMaterial({ color: "#38e89e", transparent: true, opacity: 1 });
      const mesh = new THREE2.Mesh(geo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE2.Vector3(),
        life: 0,
        maxLife: 0.6,
        active: false
      });
    }
  }
  spawnBurst(pos, colorHex, count = 12) {
    let spawned = 0;
    for (const p of this.particles) {
      if (p.active) continue;
      p.active = true;
      p.life = 0;
      p.maxLife = 0.45 + Math.random() * 0.35;
      p.mesh.position.copy(pos);
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 2.4;
      p.vel.set(Math.cos(ang) * spd, 2.2 + Math.random() * 2.6, Math.sin(ang) * spd);
      const mat = p.mesh.material;
      mat.color.set(colorHex);
      mat.opacity = 1;
      p.mesh.scale.setScalar(1);
      p.mesh.visible = true;
      spawned++;
      if (spawned >= count) break;
    }
  }
  gridToWorldX(col) {
    const raw = (col - 3.5) * TILE_SPACING;
    const gapShift = col >= 2 ? BLOCK_GAP * 0.5 : -BLOCK_GAP * 0.5;
    return raw + gapShift;
  }
  gridToWorldZ(row) {
    return (row - 2) * TILE_SPACING;
  }
  async loadAssets() {
    const loader = new GLTFLoader();
    const [roverGltf, crystalGltf, upgradeGltf] = await Promise.all([
      loader.loadAsync("assets/models/rover.glb"),
      loader.loadAsync("assets/models/crystal.glb"),
      loader.loadAsync("assets/models/upgrade_pod.glb")
    ]);
    const roverScene = roverGltf.scene;
    roverScene.traverse((obj) => {
      if (obj instanceof THREE2.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
      if (obj.name === "SpectrometerDish") {
        this.spectrometerDish = obj;
      }
    });
    const box = new THREE2.Box3().setFromObject(roverScene);
    roverScene.position.y -= box.min.y;
    roverScene.scale.setScalar(0.86);
    this.roverRoot.add(roverScene);
    const crystalScene = crystalGltf.scene;
    crystalScene.traverse((obj) => {
      if (obj instanceof THREE2.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = false;
        const mat = obj.material;
        if (mat && mat.name === "EnergyCrystalMat") {
          mat.color.set("#1de8c8");
          mat.emissive.set("#0fd8b8");
          mat.emissiveIntensity = 0.85;
          mat.roughness = 0.18;
        }
      }
    });
    const cBox = new THREE2.Box3().setFromObject(crystalScene);
    crystalScene.position.y -= cBox.min.y;
    crystalScene.scale.setScalar(0.76);
    this.crystalTemplate = crystalScene;
    const upgradeScene = upgradeGltf.scene;
    upgradeScene.traverse((obj) => {
      if (obj instanceof THREE2.Mesh) {
        obj.castShadow = true;
      }
    });
    const uBox = new THREE2.Box3().setFromObject(upgradeScene);
    upgradeScene.position.y -= uBox.min.y;
    upgradeScene.scale.setScalar(0.84);
    this.upgradeTemplate = upgradeScene;
    this.buildPeriodicTiles();
  }
  buildPeriodicTiles() {
    const pillarGeo = new THREE2.CylinderGeometry(0.66, 0.72, 1, 8, 1);
    pillarGeo.translate(0, 0.5, 0);
    pillarGeo.rotateY(Math.PI / 8);
    const capGeo = new THREE2.PlaneGeometry(0.96, 0.96);
    capGeo.rotateX(-Math.PI / 2);
    const isoRingGeo = new THREE2.RingGeometry(0.51, 0.63, 8);
    isoRingGeo.rotateX(-Math.PI / 2);
    isoRingGeo.rotateY(Math.PI / 8);
    for (const el of ELEMENTS) {
      const worldX = this.gridToWorldX(el.col);
      const worldZ = this.gridToWorldZ(el.row);
      const group = new THREE2.Group();
      group.position.set(worldX, BASE_Y, worldZ);
      const pillarMat = new THREE2.MeshStandardMaterial({
        color: "#3488a8",
        map: this.tileSurfaceTex,
        roughness: 0.52,
        metalness: 0.16
      });
      const pillarMesh = new THREE2.Mesh(pillarGeo, pillarMat);
      pillarMesh.castShadow = true;
      pillarMesh.receiveShadow = true;
      pillarMesh.userData.symbol = el.symbol;
      group.add(pillarMesh);
      this.tilePickMeshes.push(pillarMesh);
      const capTex = this.createTopCapTexture(el);
      const capMat = new THREE2.MeshBasicMaterial({
        map: capTex,
        transparent: true,
        depthWrite: false
      });
      const capMesh = new THREE2.Mesh(capGeo, capMat);
      capMesh.position.y = 1.015;
      capMesh.userData.symbol = el.symbol;
      group.add(capMesh);
      const isotopeRingMat = new THREE2.MeshBasicMaterial({
        color: "#ff962e",
        transparent: true,
        opacity: 0.92,
        side: THREE2.DoubleSide
      });
      const isotopeRing = new THREE2.Mesh(isoRingGeo, isotopeRingMat);
      isotopeRing.position.y = 1.025;
      isotopeRing.visible = false;
      group.add(isotopeRing);
      const beaconCanvas = document.createElement("canvas");
      beaconCanvas.width = 192;
      beaconCanvas.height = 96;
      const beaconTex = new THREE2.CanvasTexture(beaconCanvas);
      beaconTex.colorSpace = THREE2.SRGBColorSpace;
      const beaconMat = new THREE2.SpriteMaterial({
        map: beaconTex,
        transparent: true,
        depthWrite: false,
        depthTest: false
      });
      const beaconSprite = new THREE2.Sprite(beaconMat);
      beaconSprite.scale.set(1.38, 0.69, 1);
      beaconSprite.visible = false;
      beaconSprite.renderOrder = 10;
      group.add(beaconSprite);
      this.scene.add(group);
      const runtime = {
        element: el,
        key: el.symbol,
        worldX,
        worldZ,
        currentHeight: 1,
        targetHeight: 1,
        hasCrystal: false,
        crystalCollected: false,
        hasUpgrade: false,
        upgradeCollected: false,
        isIsotope: false,
        isotopeState: "intact",
        isotopeTimer: 0
      };
      this.tiles.set(el.symbol, {
        runtime,
        group,
        pillarMesh,
        pillarMat,
        capMesh,
        isotopeRing,
        isotopeRingMat,
        beaconSprite,
        beaconCanvas,
        beaconTex,
        crystalMesh: null,
        crystalBeam: null,
        upgradeMesh: null,
        baseColor: new THREE2.Color("#3488a8"),
        targetColor: new THREE2.Color("#3488a8")
      });
    }
  }
  createTopCapTexture(el) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);
    ctx.fillStyle = "rgba(10, 18, 34, 0.54)";
    ctx.beginPath();
    ctx.roundRect(26, 26, 204, 204, 24);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.34)";
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = "#9be8ff";
    ctx.font = "700 38px ChakraPetch, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(`${el.z}`, 44, 38);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 94px ChakraPetch, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(el.symbol, 128, 146);
    const tex = new THREE2.CanvasTexture(canvas);
    tex.colorSpace = THREE2.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }
  elevationColor(norm, isInertNoble) {
    if (isInertNoble) {
      return new THREE2.Color("#5a4e7c");
    }
    const c0 = new THREE2.Color("#1f6e8c");
    const c1 = new THREE2.Color("#2ca88e");
    const c2 = new THREE2.Color("#e59d34");
    const c3 = new THREE2.Color("#f06449");
    if (norm < 0.35) {
      return c0.clone().lerp(c1, norm / 0.35);
    }
    if (norm < 0.72) {
      return c1.clone().lerp(c2, (norm - 0.35) / 0.37);
    }
    return c2.clone().lerp(c3, Math.min(1, (norm - 0.72) / 0.28));
  }
  configureSector(trend, direction, crystals, isotopes, upgradeTile, snapHeights = false) {
    this.currentTrend = trend;
    this.currentDirection = direction;
    const crystalSet = new Set(crystals);
    const isoSet = new Set(isotopes);
    for (const tv of this.tiles.values()) {
      const el = tv.runtime.element;
      const norm = getNormalizedElevation(el, trend);
      const targetH = MIN_HEIGHT + norm * (MAX_HEIGHT - MIN_HEIGHT);
      tv.runtime.targetHeight = targetH;
      if (snapHeights) {
        tv.runtime.currentHeight = targetH;
      }
      const isInert = trend === "electronegativity" && el.electronegativity === null;
      tv.targetColor.copy(this.elevationColor(norm, isInert));
      if (snapHeights) {
        tv.baseColor.copy(tv.targetColor);
        tv.pillarMat.color.copy(tv.baseColor);
      }
      tv.runtime.isIsotope = isoSet.has(el.symbol);
      tv.runtime.isotopeState = "intact";
      tv.runtime.isotopeTimer = 0;
      tv.isotopeRing.visible = tv.runtime.isIsotope;
      tv.isotopeRingMat.color.set("#ff962e");
      if (tv.crystalMesh) {
        tv.group.remove(tv.crystalMesh);
        tv.crystalMesh = null;
      }
      if (tv.crystalBeam) {
        tv.group.remove(tv.crystalBeam);
        tv.crystalBeam = null;
      }
      if (tv.upgradeMesh) {
        tv.group.remove(tv.upgradeMesh);
        tv.upgradeMesh = null;
      }
      tv.runtime.hasCrystal = crystalSet.has(el.symbol);
      tv.runtime.crystalCollected = false;
      if (tv.runtime.hasCrystal && this.crystalTemplate) {
        const clone = this.crystalTemplate.clone();
        clone.position.y = tv.runtime.currentHeight + 0.14;
        tv.group.add(clone);
        tv.crystalMesh = clone;
        const beamGeo = new THREE2.CylinderGeometry(0.16, 0.34, 2.2, 8, 1, true);
        beamGeo.translate(0, 1.1, 0);
        const beamMat = new THREE2.MeshBasicMaterial({
          color: "#38f2c4",
          transparent: true,
          opacity: 0.18,
          side: THREE2.DoubleSide,
          depthWrite: false
        });
        const beam = new THREE2.Mesh(beamGeo, beamMat);
        beam.position.y = tv.runtime.currentHeight;
        tv.group.add(beam);
        tv.crystalBeam = beam;
      }
      tv.runtime.hasUpgrade = upgradeTile === el.symbol;
      tv.runtime.upgradeCollected = false;
      if (tv.runtime.hasUpgrade && this.upgradeTemplate) {
        const uClone = this.upgradeTemplate.clone();
        uClone.position.y = tv.runtime.currentHeight + 0.12;
        tv.group.add(uClone);
        tv.upgradeMesh = uClone;
      }
      this.applyTileHeight(tv, tv.runtime.currentHeight);
    }
  }
  getTileRuntime(symbol) {
    return this.tiles.get(symbol)?.runtime;
  }
  getAllTileRuntimes() {
    return Array.from(this.tiles.values()).map((t) => t.runtime);
  }
  collectCrystalVisual(symbol) {
    const tv = this.tiles.get(symbol);
    if (!tv) return;
    tv.runtime.crystalCollected = true;
    if (tv.crystalMesh) {
      tv.group.remove(tv.crystalMesh);
      tv.crystalMesh = null;
    }
    if (tv.crystalBeam) {
      tv.group.remove(tv.crystalBeam);
      tv.crystalBeam = null;
    }
    this.spawnBurst(
      new THREE2.Vector3(tv.runtime.worldX, tv.runtime.currentHeight + 0.5, tv.runtime.worldZ),
      "#38f2c4",
      16
    );
  }
  collectUpgradeVisual(symbol) {
    const tv = this.tiles.get(symbol);
    if (!tv) return;
    tv.runtime.upgradeCollected = true;
    if (tv.upgradeMesh) {
      tv.group.remove(tv.upgradeMesh);
      tv.upgradeMesh = null;
    }
    this.spawnBurst(
      new THREE2.Vector3(tv.runtime.worldX, tv.runtime.currentHeight + 0.5, tv.runtime.worldZ),
      "#ffca42",
      16
    );
  }
  placeRoverInstant(symbol) {
    const tv = this.tiles.get(symbol);
    if (!tv) return;
    this.roverFrom.set(tv.runtime.worldX, tv.runtime.currentHeight, tv.runtime.worldZ);
    this.roverTo.copy(this.roverFrom);
    this.roverHopT = 1;
    this.roverRoot.position.copy(this.roverTo);
  }
  hopRoverTo(symbol) {
    const tv = this.tiles.get(symbol);
    if (!tv) return;
    this.roverFrom.copy(this.roverRoot.position);
    this.roverTo.set(tv.runtime.worldX, tv.runtime.targetHeight, tv.runtime.worldZ);
    const dx = this.roverTo.x - this.roverFrom.x;
    const dz = this.roverTo.z - this.roverFrom.z;
    if (Math.abs(dx) > 0.01 || Math.abs(dz) > 0.01) {
      this.roverTargetFacing = Math.atan2(dx, dz);
    }
    this.roverHopT = 0;
  }
  getRoverWorldPos() {
    return this.roverRoot.position;
  }
  refreshSpectrometerBeacons(currentSymbol, spectrometerLevel, shieldBurstActive) {
    const curTv = this.tiles.get(currentSymbol);
    if (!curTv) return;
    const curEl = curTv.runtime.element;
    for (const tv of this.tiles.values()) {
      const el = tv.runtime.element;
      const dist = Math.abs(el.col - curEl.col) + Math.abs(el.row - curEl.row);
      const isAdj = dist === 1 && tv.runtime.isotopeState !== "collapsed";
      const isHovered = this.hoveredSymbol === el.symbol;
      const hasActiveCrystal = tv.runtime.hasCrystal && !tv.runtime.crystalCollected;
      const shouldShow = isAdj && spectrometerLevel >= 1 || isHovered && isAdj || hasActiveCrystal;
      tv.beaconSprite.visible = shouldShow;
      if (!shouldShow) continue;
      const ctx = tv.beaconCanvas.getContext("2d");
      ctx.clearRect(0, 0, 192, 96);
      let borderColor = "#3ee6ff";
      let line1 = `${el.symbol}`;
      let line2 = "";
      if (isAdj) {
        const evalRes = evaluateMove(curEl, el, this.currentTrend, this.currentDirection);
        if (evalRes.legal) {
          borderColor = "#38e89e";
          line1 = spectrometerLevel >= 1 ? `\u25B2 ${el.symbol}` : `${el.symbol}`;
        } else if (shieldBurstActive) {
          borderColor = "#ffca42";
          line1 = `\u25C8 ${el.symbol}`;
        } else {
          borderColor = "#ff5b69";
          line1 = spectrometerLevel >= 1 ? `\u25BC ${el.symbol}` : `${el.symbol}`;
        }
        if (spectrometerLevel >= 2) {
          line2 = getTrendShortValue(el, this.currentTrend);
        } else if (spectrometerLevel >= 1) {
          line2 = evalRes.legal ? "SAFE" : shieldBurstActive ? "SHIELDED" : "DRAIN";
        }
      } else if (hasActiveCrystal) {
        borderColor = "#38f2c4";
        line1 = `\u25C6 ${el.symbol}`;
        if (spectrometerLevel >= 2) {
          line2 = getTrendShortValue(el, this.currentTrend);
        }
      }
      ctx.fillStyle = "rgba(9, 18, 34, 0.88)";
      ctx.beginPath();
      ctx.roundRect(14, 12, 164, 72, 14);
      ctx.fill();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 28px ChakraPetch, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(line1, 96, line2 ? 36 : 49);
      if (line2) {
        ctx.fillStyle = borderColor;
        ctx.font = "700 21px ChakraPetch, sans-serif";
        ctx.fillText(line2, 96, 65);
      }
      tv.beaconTex.needsUpdate = true;
    }
  }
  setTitleOrbitMode(enabled) {
    this.titleOrbitMode = enabled;
  }
  pickTileAtClientPos(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    this.pointerNdc.x = (clientX - rect.left) / rect.width * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.tilePickMeshes, false);
    if (hits.length > 0) {
      const sym = hits[0].object.userData.symbol;
      return sym ?? null;
    }
    return null;
  }
  setHoveredTile(symbol, currentSymbol) {
    this.hoveredSymbol = symbol;
    if (!symbol) {
      this.hoverRing.visible = false;
      return;
    }
    const tv = this.tiles.get(symbol);
    const curTv = this.tiles.get(currentSymbol);
    if (!tv || !curTv) {
      this.hoverRing.visible = false;
      return;
    }
    const dist = Math.abs(tv.runtime.element.col - curTv.runtime.element.col) + Math.abs(tv.runtime.element.row - curTv.runtime.element.row);
    if (dist === 1 && tv.runtime.isotopeState !== "collapsed") {
      this.hoverRing.visible = true;
      this.hoverRing.position.set(tv.runtime.worldX, tv.runtime.currentHeight + 0.04, tv.runtime.worldZ);
    } else {
      this.hoverRing.visible = false;
    }
  }
  applyTileHeight(tv, h) {
    const clampedH = Math.max(0.08, h);
    tv.pillarMesh.scale.y = clampedH;
    tv.capMesh.position.y = clampedH + 0.015;
    tv.isotopeRing.position.y = clampedH + 0.025;
    tv.beaconSprite.position.y = clampedH + (tv.crystalMesh ? 1.65 : 1.08);
    if (tv.crystalMesh) {
      tv.crystalMesh.position.y = clampedH + 0.14 + Math.sin(this.elapsed * 2.8 + tv.runtime.element.z) * 0.09;
    }
    if (tv.crystalBeam) {
      tv.crystalBeam.position.y = clampedH;
    }
    if (tv.upgradeMesh) {
      tv.upgradeMesh.position.y = clampedH + 0.12 + Math.sin(this.elapsed * 3.2) * 0.08;
    }
  }
  update(dt, currentSymbol, shieldBurstActive) {
    this.elapsed += dt;
    if (this.titleOrbitMode) {
      const angle = 0.62 + Math.sin(this.elapsed * 0.22) * 0.28;
      const radius = 19.2;
      this.camera.position.x = Math.sin(angle) * radius;
      this.camera.position.z = Math.cos(angle) * radius;
      this.camera.position.y = 13.4;
      this.camera.lookAt(this.boardCenter);
    } else {
      this.controls.update();
    }
    for (const tv of this.tiles.values()) {
      const r = tv.runtime;
      let desiredH = r.targetHeight;
      if (r.isotopeState === "collapsed") {
        desiredH = 0.08;
        tv.pillarMesh.visible = false;
        tv.capMesh.visible = false;
        tv.isotopeRing.visible = false;
      } else {
        tv.pillarMesh.visible = true;
        tv.capMesh.visible = true;
        tv.isotopeRing.visible = r.isIsotope;
      }
      r.currentHeight += (desiredH - r.currentHeight) * Math.min(1, dt * 8.5);
      tv.baseColor.lerp(tv.targetColor, Math.min(1, dt * 6));
      tv.pillarMat.color.copy(tv.baseColor);
      if (r.isotopeState === "cracking") {
        const shake = Math.sin(this.elapsed * 48) * 0.05;
        tv.group.position.x = r.worldX + shake;
        tv.group.position.z = r.worldZ + Math.cos(this.elapsed * 42) * 0.04;
        const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 22);
        tv.isotopeRingMat.color.set(pulse > 0.5 ? "#ff3b5c" : "#ffbf3c");
        tv.pillarMat.emissive.set("#66111c");
        tv.pillarMat.emissiveIntensity = 0.4 + pulse * 0.5;
      } else {
        tv.group.position.x = r.worldX;
        tv.group.position.z = r.worldZ;
        tv.pillarMat.emissive.set("#000000");
        tv.pillarMat.emissiveIntensity = 0;
      }
      this.applyTileHeight(tv, r.currentHeight);
      if (tv.crystalMesh) {
        tv.crystalMesh.rotation.y += dt * 1.4;
      }
      if (tv.upgradeMesh) {
        tv.upgradeMesh.rotation.y += dt * 1.9;
      }
    }
    const curTv = this.tiles.get(currentSymbol);
    if (this.roverHopT < 1) {
      this.roverHopT = Math.min(1, this.roverHopT + dt / this.roverHopDur);
      const t = this.roverHopT;
      const smooth = t * t * (3 - 2 * t);
      const x = THREE2.MathUtils.lerp(this.roverFrom.x, this.roverTo.x, smooth);
      const z = THREE2.MathUtils.lerp(this.roverFrom.z, this.roverTo.z, smooth);
      const baseY = THREE2.MathUtils.lerp(this.roverFrom.y, this.roverTo.y, smooth);
      const arc = Math.sin(t * Math.PI) * 0.72;
      this.roverRoot.position.set(x, baseY + arc, z);
    } else if (curTv) {
      this.roverRoot.position.set(curTv.runtime.worldX, curTv.runtime.currentHeight, curTv.runtime.worldZ);
    }
    let diff = this.roverTargetFacing - this.roverFacing;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.roverFacing += diff * Math.min(1, dt * 14);
    this.roverRoot.rotation.y = this.roverFacing;
    if (this.spectrometerDish) {
      this.spectrometerDish.rotation.y += dt * 1.65;
    }
    const targetDomeOpacity = shieldBurstActive ? 0.34 + Math.sin(this.elapsed * 10) * 0.08 : 0;
    this.shieldDomeMat.opacity += (targetDomeOpacity - this.shieldDomeMat.opacity) * Math.min(1, dt * 10);
    this.shieldDome.rotation.y += dt * 1.2;
    const posAttr = this.ambientMotes.geometry.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      let y = posAttr.getY(i) + dt * 0.25;
      if (y > 9.5) y = 0.8;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.vel.y -= 7.5 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += dt * 6;
      p.mesh.rotation.y += dt * 5;
      const remain = 1 - p.life / p.maxLife;
      p.mesh.scale.setScalar(remain);
      p.mesh.material.opacity = remain;
    }
  }
  render() {
    this.renderer.render(this.scene, this.camera);
  }
  resize(width, height) {
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 1.1 ? 48 : aspect < 1.5 ? 43 : 38;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }
  getWarmupTextures() {
    return [this.tileSurfaceTex];
  }
};

// src/main.ts
var MAX_SHIELD = 100;
var SHIELD_BURST_DURATION = 4.5;
var SHIELD_BURST_COOLDOWN = 10;
var ISOTOPE_FUSE_SECONDS = 2.6;
var ISOTOPE_RESPAWN_SECONDS = 6;
var MOVE_COOLDOWN = 0.16;
var PeriodicPeakGame = class {
  canvas;
  world;
  hud;
  audio;
  progress = {
    schemaVersion: 1,
    highScore: 0,
    highestSector: 0,
    muted: false
  };
  screen = "title";
  paused = false;
  ready = false;
  sectorIndex = 0;
  currentSymbol = "Rb";
  score = 0;
  shield = MAX_SHIELD;
  crystalsCollected = 0;
  crystalsTotal = 4;
  spectrometerLevel = 0;
  totalMoves = 0;
  legalMoves = 0;
  shieldBurstRemaining = 0;
  shieldBurstCooldown = 0;
  moveCooldown = 0;
  gamepadCooldown = 0;
  // Pointer click / swipe tracking
  pointerDownPos = null;
  timer = new THREE3.Timer();
  rafId = 0;
  unsubscribeAutoSave = () => {
  };
  handle;
  constructor() {
    this.canvas = document.getElementById("game-canvas");
    this.world = new PeriodicWorld(this.canvas);
    this.audio = new AudioManager(false);
    this.hud = new HudController({
      onStart: (idx) => {
        this.audio.unlockAndStartBgm();
        this.audio.play("ui_click");
        this.startSector(idx, true);
      },
      onNextSector: () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("ui_click");
        const next = this.sectorIndex + 1;
        if (next >= SECTORS.length) {
          this.startSector(0, true);
        } else {
          this.startSector(next, false);
        }
      },
      onReplaySector: () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("ui_click");
        this.startSector(this.sectorIndex, false);
      },
      onReturnTitle: () => {
        this.audio.play("ui_click");
        this.screen = "title";
        this.world.setTitleOrbitMode(true);
        this.hud.setScreen("title");
        this.syncSnapshot();
      },
      onShieldBurst: () => {
        this.audio.unlockAndStartBgm();
        this.triggerShieldBurst();
      },
      onToggleMute: () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.progress.muted = muted;
        this.hud.setMuteVisual(muted);
        void saveProgress(this.progress);
      },
      onToggleHelp: (open) => {
        this.audio.play("ui_click");
        this.paused = open;
      }
    });
    this.handle = {
      state: this.buildSnapshot(),
      sim: (seconds) => this.simStep(seconds),
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      start: (idx) => {
        this.startSector(idx ?? 0, true);
      },
      move: (dir) => this.tryMoveDir(dir),
      triggerShield: () => this.triggerShieldBurst(),
      moveToTile: (symbol) => this.tryMoveToSymbol(symbol)
    };
    window.game = this.handle;
    this.bindInputs();
    void this.boot();
  }
  async boot() {
    const [saved] = await Promise.all([
      loadProgress(),
      this.world.loadAssets(),
      document.fonts?.ready.catch(() => {
      })
    ]);
    this.progress = saved;
    this.audio.setMuted(this.progress.muted);
    this.hud.setMuteVisual(this.progress.muted);
    this.unsubscribeAutoSave = registerAutoSave(() => this.progress);
    this.setupSectorState(0, true);
    this.world.setTitleOrbitMode(true);
    this.world.update(0.016, this.currentSymbol, false);
    await warmupShaders({
      renderer: this.world.renderer,
      scene: this.world.scene,
      camera: this.world.camera,
      textures: this.world.getWarmupTextures()
    });
    this.ready = true;
    this.hud.setReady();
    this.syncSnapshot();
    this.timer.reset();
    this.rafId = requestAnimationFrame(this.loop);
  }
  setupSectorState(index, resetScore) {
    this.sectorIndex = Math.max(0, Math.min(SECTORS.length - 1, index));
    const sec = SECTORS[this.sectorIndex];
    if (resetScore) {
      this.score = 0;
      this.spectrometerLevel = index >= 2 ? 1 : 0;
    }
    this.shield = MAX_SHIELD;
    this.crystalsCollected = 0;
    this.crystalsTotal = sec.crystals.length;
    this.totalMoves = 0;
    this.legalMoves = 0;
    this.shieldBurstRemaining = 0;
    this.shieldBurstCooldown = 0;
    this.moveCooldown = 0;
    this.currentSymbol = sec.startSymbol;
    this.world.configureSector(
      sec.trend,
      sec.direction,
      sec.crystals,
      sec.isotopes,
      sec.upgradeTile,
      this.screen === "title"
    );
    this.world.placeRoverInstant(this.currentSymbol);
    this.world.refreshSpectrometerBeacons(
      this.currentSymbol,
      this.spectrometerLevel,
      false
    );
    this.syncSnapshot();
    const el = ELEMENT_BY_SYMBOL.get(this.currentSymbol);
    if (el) {
      this.hud.updateHud(this.handle.state, el);
    }
  }
  startSector(index, resetScore) {
    this.paused = false;
    this.screen = "playing";
    this.setupSectorState(index, resetScore);
    this.world.setTitleOrbitMode(false);
    this.world.camera.position.set(4, 14.8, 16.4);
    this.world.controls.target.set(0, 0.75, 0.15);
    this.world.controls.update();
    this.hud.setScreen("playing");
    const sec = SECTORS[this.sectorIndex];
    this.hud.showToast(
      `SECTOR ${sec.id}: ${sec.name.toUpperCase()} \u2014 Collect ${sec.crystals.length} Crystals!`,
      "info"
    );
    this.syncSnapshot();
  }
  bindInputs() {
    window.addEventListener("resize", this.onResize);
    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      cancelAnimationFrame(this.rafId);
    });
    this.canvas.addEventListener("webglcontextrestored", () => {
      this.timer.reset();
      this.rafId = requestAnimationFrame(this.loop);
    });
    window.addEventListener("keydown", this.onKeyDown);
    this.canvas.addEventListener("pointerdown", this.onPointerDown);
    this.canvas.addEventListener("pointermove", this.onPointerMove);
    this.canvas.addEventListener("pointerup", this.onPointerUp);
    window.addEventListener("beforeunload", () => this.unsubscribeAutoSave());
  }
  onResize = () => {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    this.world.resize(w, h);
  };
  onKeyDown = (e) => {
    if (this.screen !== "playing" || this.paused) {
      if (e.code === "Enter" && this.screen === "title" && this.ready) {
        this.audio.unlockAndStartBgm();
        this.startSector(0, true);
      }
      return;
    }
    this.audio.unlockAndStartBgm();
    switch (e.code) {
      case "KeyW":
      case "ArrowUp":
        e.preventDefault();
        this.tryMoveDir("up");
        break;
      case "KeyS":
      case "ArrowDown":
        e.preventDefault();
        this.tryMoveDir("down");
        break;
      case "KeyA":
      case "ArrowLeft":
        e.preventDefault();
        this.tryMoveDir("left");
        break;
      case "KeyD":
      case "ArrowRight":
        e.preventDefault();
        this.tryMoveDir("right");
        break;
      case "Space":
      case "KeyE":
        e.preventDefault();
        this.triggerShieldBurst();
        break;
    }
  };
  onPointerDown = (e) => {
    if (this.screen !== "playing" || this.paused) return;
    this.audio.unlockAndStartBgm();
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };
  onPointerMove = (e) => {
    if (this.screen !== "playing" || this.paused) return;
    const picked = this.world.pickTileAtClientPos(e.clientX, e.clientY);
    this.world.setHoveredTile(picked, this.currentSymbol);
    this.world.refreshSpectrometerBeacons(
      this.currentSymbol,
      this.spectrometerLevel,
      this.shieldBurstRemaining > 0
    );
  };
  onPointerUp = (e) => {
    if (this.screen !== "playing" || this.paused || !this.pointerDownPos) return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    const dist = Math.hypot(dx, dy);
    this.pointerDownPos = null;
    if (dist < 14) {
      const picked = this.world.pickTileAtClientPos(e.clientX, e.clientY);
      if (picked && picked !== this.currentSymbol) {
        this.tryMoveToSymbol(picked);
      }
      return;
    }
    if (e.pointerType === "touch" && dist >= 36) {
      if (Math.abs(dx) > Math.abs(dy)) {
        this.tryMoveDir(dx > 0 ? "right" : "left");
      } else {
        this.tryMoveDir(dy > 0 ? "down" : "up");
      }
    }
  };
  tryMoveDir(dir) {
    if (this.screen !== "playing" || this.paused || this.moveCooldown > 0) return false;
    const cur = ELEMENT_BY_SYMBOL.get(this.currentSymbol);
    if (!cur) return false;
    const dCol = dir === "right" ? 1 : dir === "left" ? -1 : 0;
    const dRow = dir === "down" ? 1 : dir === "up" ? -1 : 0;
    const target = getElementAt(cur.col + dCol, cur.row + dRow);
    if (!target) return false;
    return this.executeMoveTo(target.symbol);
  }
  tryMoveToSymbol(symbol) {
    if (this.screen !== "playing" || this.paused || this.moveCooldown > 0) return false;
    const cur = ELEMENT_BY_SYMBOL.get(this.currentSymbol);
    const target = ELEMENT_BY_SYMBOL.get(symbol);
    if (!cur || !target) return false;
    const dist = Math.abs(target.col - cur.col) + Math.abs(target.row - cur.row);
    if (dist !== 1) return false;
    return this.executeMoveTo(target.symbol);
  }
  executeMoveTo(targetSymbol) {
    const curEl = ELEMENT_BY_SYMBOL.get(this.currentSymbol);
    const targetEl = ELEMENT_BY_SYMBOL.get(targetSymbol);
    const targetTile = this.world.getTileRuntime(targetSymbol);
    if (!curEl || !targetEl || !targetTile) return false;
    if (targetTile.isotopeState === "collapsed") {
      this.hud.showToast("Isotope tile collapsed \u2014 wait for regeneration!", "bad");
      this.audio.play("move_bad");
      return false;
    }
    const sec = SECTORS[this.sectorIndex];
    const evaluation = evaluateMove(curEl, targetEl, sec.trend, sec.direction);
    this.totalMoves++;
    this.moveCooldown = MOVE_COOLDOWN;
    this.currentSymbol = targetSymbol;
    this.world.hopRoverTo(targetSymbol);
    const shielded = this.shieldBurstRemaining > 0;
    if (evaluation.legal) {
      this.legalMoves++;
      this.score += 50;
      this.shield = Math.min(MAX_SHIELD, this.shield + evaluation.shieldDelta);
      this.audio.play("move_ok");
      hapticPulse(10);
      this.hud.showToast(evaluation.reason, "good");
      this.world.spawnBurst(
        new THREE3.Vector3(targetTile.worldX, targetTile.targetHeight + 0.25, targetTile.worldZ),
        "#38e89e",
        6
      );
    } else if (shielded) {
      this.legalMoves++;
      this.audio.play("move_ok");
      hapticPulse(12);
      this.hud.showToast("SHIELD ABSORBED \u2022 Trend drain neutralized!", "info");
      this.world.spawnBurst(
        new THREE3.Vector3(targetTile.worldX, targetTile.targetHeight + 0.35, targetTile.worldZ),
        "#4cf0ff",
        8
      );
    } else {
      this.shield = Math.max(0, this.shield + evaluation.shieldDelta);
      this.audio.play("move_bad");
      hapticPulse(28);
      this.hud.showToast(evaluation.reason, "bad");
      this.world.spawnBurst(
        new THREE3.Vector3(targetTile.worldX, targetTile.targetHeight + 0.35, targetTile.worldZ),
        "#ff5b69",
        12
      );
    }
    if (targetTile.isIsotope && targetTile.isotopeState === "intact") {
      targetTile.isotopeState = "cracking";
      targetTile.isotopeTimer = ISOTOPE_FUSE_SECONDS;
      this.audio.play("isotope_crack");
    }
    if (targetTile.hasUpgrade && !targetTile.upgradeCollected) {
      this.world.collectUpgradeVisual(targetSymbol);
      this.spectrometerLevel = Math.min(2, this.spectrometerLevel + 1);
      this.score += 150;
      this.audio.play("upgrade");
      hapticPulse(18);
      const msg = this.spectrometerLevel === 1 ? "SPECTROMETER Mk.I ONLINE \u2022 Adjacent trend arrows enabled!" : "SPECTROMETER Mk.II ONLINE \u2022 Exact trend values unlocked!";
      this.hud.showToast(msg, "info");
    }
    if (targetTile.hasCrystal && !targetTile.crystalCollected) {
      this.world.collectCrystalVisual(targetSymbol);
      this.crystalsCollected++;
      this.score += 250;
      this.shield = Math.min(MAX_SHIELD, this.shield + 10);
      this.audio.play("crystal");
      hapticPulse(20);
      this.hud.showToast(
        `ENERGY CRYSTAL COLLECTED (${this.crystalsCollected}/${this.crystalsTotal}) \u2022 +250`,
        "good"
      );
    }
    this.world.refreshSpectrometerBeacons(
      this.currentSymbol,
      this.spectrometerLevel,
      this.shieldBurstRemaining > 0
    );
    if (this.shield <= 0) {
      this.triggerGameOver();
    } else if (this.crystalsCollected >= this.crystalsTotal) {
      this.triggerSectorClear();
    } else {
      this.syncSnapshot();
      this.hud.updateHud(this.handle.state, targetEl);
    }
    return true;
  }
  triggerShieldBurst() {
    if (this.screen !== "playing" || this.paused) return false;
    if (this.shieldBurstRemaining > 0 || this.shieldBurstCooldown > 0) return false;
    this.shieldBurstRemaining = SHIELD_BURST_DURATION;
    this.shieldBurstCooldown = SHIELD_BURST_COOLDOWN;
    this.audio.play("shield_burst");
    hapticPulse(22);
    this.hud.showToast("SHIELD BURST ACTIVE \u2022 Immune to trend drain for 4.5s!", "info");
    this.world.spawnBurst(this.world.getRoverWorldPos().clone().add(new THREE3.Vector3(0, 0.5, 0)), "#4cf0ff", 14);
    this.world.refreshSpectrometerBeacons(this.currentSymbol, this.spectrometerLevel, true);
    this.syncSnapshot();
    return true;
  }
  triggerSectorClear() {
    this.screen = "sector_clear";
    this.score += 500 + Math.round(this.shield * 3);
    if (this.score > this.progress.highScore) {
      this.progress.highScore = this.score;
    }
    if (this.sectorIndex + 1 > this.progress.highestSector) {
      this.progress.highestSector = Math.min(SECTORS.length - 1, this.sectorIndex + 1);
    }
    void saveProgress(this.progress);
    const acc = this.totalMoves > 0 ? Math.round(this.legalMoves / this.totalMoves * 100) : 100;
    this.audio.play("sector_clear");
    this.syncSnapshot();
    this.hud.showSectorClear(
      this.sectorIndex,
      this.score,
      acc,
      this.progress.highScore,
      SECTORS[this.sectorIndex].takeaway
    );
  }
  triggerGameOver() {
    this.screen = "gameover";
    if (this.score > this.progress.highScore) {
      this.progress.highScore = this.score;
      void saveProgress(this.progress);
    }
    this.audio.play("game_over");
    this.syncSnapshot();
    this.hud.showGameOver(
      this.score,
      this.crystalsCollected,
      this.crystalsTotal,
      this.progress.highScore
    );
  }
  pollGamepad(dt) {
    if (this.screen !== "playing" || this.paused) return;
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      return;
    }
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    for (const pad of pads) {
      if (!pad) continue;
      if (pad.buttons[0]?.pressed || pad.buttons[2]?.pressed) {
        this.triggerShieldBurst();
      }
      const ax = pad.axes[0] ?? 0;
      const ay = pad.axes[1] ?? 0;
      if (pad.buttons[12]?.pressed || ay < -0.55) {
        this.tryMoveDir("up");
        this.gamepadCooldown = 0.22;
        return;
      }
      if (pad.buttons[13]?.pressed || ay > 0.55) {
        this.tryMoveDir("down");
        this.gamepadCooldown = 0.22;
        return;
      }
      if (pad.buttons[14]?.pressed || ax < -0.55) {
        this.tryMoveDir("left");
        this.gamepadCooldown = 0.22;
        return;
      }
      if (pad.buttons[15]?.pressed || ax > 0.55) {
        this.tryMoveDir("right");
        this.gamepadCooldown = 0.22;
        return;
      }
    }
  }
  updateSimulation(dt) {
    if (this.screen !== "playing" || this.paused) return;
    if (this.moveCooldown > 0) {
      this.moveCooldown = Math.max(0, this.moveCooldown - dt);
    }
    const wasShielded = this.shieldBurstRemaining > 0;
    if (this.shieldBurstRemaining > 0) {
      this.shieldBurstRemaining = Math.max(0, this.shieldBurstRemaining - dt);
      if (this.shieldBurstRemaining === 0 && wasShielded) {
        this.world.refreshSpectrometerBeacons(this.currentSymbol, this.spectrometerLevel, false);
      }
    }
    if (this.shieldBurstCooldown > 0) {
      this.shieldBurstCooldown = Math.max(0, this.shieldBurstCooldown - dt);
    }
    for (const tile of this.world.getAllTileRuntimes()) {
      if (!tile.isIsotope) continue;
      if (tile.isotopeState === "cracking") {
        tile.isotopeTimer -= dt;
        if (tile.isotopeTimer <= 0) {
          tile.isotopeState = "collapsed";
          tile.isotopeTimer = ISOTOPE_RESPAWN_SECONDS;
          this.audio.play("isotope_collapse");
          this.world.spawnBurst(
            new THREE3.Vector3(tile.worldX, tile.currentHeight + 0.1, tile.worldZ),
            "#ff7b3b",
            14
          );
          if (this.currentSymbol === tile.key) {
            this.shield = Math.max(0, this.shield - 25);
            this.hud.showToast("\u221225 Shield \u2022 Unstable isotope collapsed beneath rover!", "bad");
            hapticPulse(35);
            const fallback = this.findNearestIntactNeighbor(tile.element.col, tile.element.row);
            if (fallback) {
              this.currentSymbol = fallback;
              this.world.hopRoverTo(fallback);
            }
            if (this.shield <= 0) {
              this.triggerGameOver();
              return;
            }
          }
          this.world.refreshSpectrometerBeacons(
            this.currentSymbol,
            this.spectrometerLevel,
            this.shieldBurstRemaining > 0
          );
        }
      } else if (tile.isotopeState === "collapsed") {
        tile.isotopeTimer -= dt;
        if (tile.isotopeTimer <= 0) {
          tile.isotopeState = "intact";
          tile.isotopeTimer = 0;
          this.world.refreshSpectrometerBeacons(
            this.currentSymbol,
            this.spectrometerLevel,
            this.shieldBurstRemaining > 0
          );
        }
      }
    }
    this.pollGamepad(dt);
    this.syncSnapshot();
    const curEl = ELEMENT_BY_SYMBOL.get(this.currentSymbol);
    if (curEl) {
      this.hud.updateHud(this.handle.state, curEl);
    }
  }
  findNearestIntactNeighbor(col, row) {
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, -1],
      [0, 1]
    ];
    for (const [dc, dr] of dirs) {
      const el = getElementAt(col + dc, row + dr);
      if (!el) continue;
      const rt = this.world.getTileRuntime(el.symbol);
      if (rt && rt.isotopeState !== "collapsed") {
        return el.symbol;
      }
    }
    return SECTORS[this.sectorIndex].startSymbol;
  }
  simStep(seconds) {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 1e-4) {
      const dt = Math.min(step, remaining);
      this.updateSimulation(dt);
      this.world.update(dt, this.currentSymbol, this.shieldBurstRemaining > 0);
      remaining -= dt;
    }
    this.syncSnapshot();
  }
  buildSnapshot() {
    const sec = SECTORS[this.sectorIndex];
    const el = ELEMENT_BY_SYMBOL.get(this.currentSymbol) ?? ELEMENT_BY_SYMBOL.get("Rb");
    const pos = this.world.getRoverWorldPos();
    return {
      screen: this.screen,
      score: this.score,
      lives: Math.ceil(this.shield / 20),
      shield: this.shield,
      maxShield: MAX_SHIELD,
      sectorIndex: this.sectorIndex,
      sectorName: sec.name,
      trend: sec.trend,
      direction: sec.direction,
      crystalsCollected: this.crystalsCollected,
      crystalsTotal: this.crystalsTotal,
      spectrometerLevel: this.spectrometerLevel,
      shieldBurstActive: this.shieldBurstRemaining > 0,
      shieldBurstRemaining: this.shieldBurstRemaining,
      shieldBurstCooldown: this.shieldBurstCooldown,
      player: {
        symbol: el.symbol,
        col: el.col,
        row: el.row,
        x: Math.round(pos.x * 100) / 100,
        y: Math.round(pos.y * 100) / 100,
        z: Math.round(pos.z * 100) / 100
      },
      ready: this.ready
    };
  }
  syncSnapshot() {
    Object.assign(this.handle.state, this.buildSnapshot());
  }
  loop = (time) => {
    this.rafId = requestAnimationFrame(this.loop);
    this.timer.update(time);
    const dt = Math.min(this.timer.getDelta(), 0.05);
    this.updateSimulation(dt);
    this.world.update(dt, this.currentSymbol, this.shieldBurstRemaining > 0);
    this.world.render();
  };
};
new PeriodicPeakGame();
/*! Bundled license information:

howler/dist/howler.js:
  (*!
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
  (*!
   *  Spatial Plugin - Adds support for stereo and 3D audio where Web Audio is supported.
   *  
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
*/
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ob3dsZXIvZGlzdC9ob3dsZXIuanMiLCAiLi4vc3JjL21haW4udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9wZXJpb2RpY0RhdGEudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9odWQudHMiLCAiLi4vc3JjL3NoYWRlcldhcm11cC50cyIsICIuLi9zcmMvd29ybGQudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qIVxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgdGhlIGdsb2JhbCBjb250cm9sbGVyLiBBbGwgY29udGFpbmVkIG1ldGhvZHMgYW5kIHByb3BlcnRpZXMgYXBwbHlcbiAgICogdG8gYWxsIHNvdW5kcyB0aGF0IGFyZSBjdXJyZW50bHkgcGxheWluZyBvciB3aWxsIGJlIGluIHRoZSBmdXR1cmUuXG4gICAqL1xuICB2YXIgSG93bGVyR2xvYmFsID0gZnVuY3Rpb24oKSB7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gQ3JlYXRlIGEgZ2xvYmFsIElEIGNvdW50ZXIuXG4gICAgICBzZWxmLl9jb3VudGVyID0gMTAwMDtcblxuICAgICAgLy8gUG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzLlxuICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wgPSBbXTtcbiAgICAgIHNlbGYuaHRtbDVQb29sU2l6ZSA9IDEwO1xuXG4gICAgICAvLyBJbnRlcm5hbCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fY29kZWNzID0ge307XG4gICAgICBzZWxmLl9ob3dscyA9IFtdO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IDE7XG4gICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheXRocm91Z2gnO1xuICAgICAgc2VsZi5fbmF2aWdhdG9yID0gKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5uYXZpZ2F0b3IpID8gd2luZG93Lm5hdmlnYXRvciA6IG51bGw7XG5cbiAgICAgIC8vIFB1YmxpYyBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5tYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIHNlbGYubm9BdWRpbyA9IGZhbHNlO1xuICAgICAgc2VsZi51c2luZ1dlYkF1ZGlvID0gdHJ1ZTtcbiAgICAgIHNlbGYuYXV0b1N1c3BlbmQgPSB0cnVlO1xuICAgICAgc2VsZi5jdHggPSBudWxsO1xuXG4gICAgICAvLyBTZXQgdG8gZmFsc2UgdG8gZGlzYWJsZSB0aGUgYXV0byBhdWRpbyB1bmxvY2tlci5cbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IHRydWU7XG5cbiAgICAgIC8vIFNldHVwIHRoZSB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAgc2VsZi5fc2V0dXAoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGdsb2JhbCB2b2x1bWUgZm9yIGFsbCBzb3VuZHMuXG4gICAgICogQHBhcmFtICB7RmxvYXR9IHZvbCBWb2x1bWUgZnJvbSAwLjAgdG8gMS4wLlxuICAgICAqIEByZXR1cm4ge0hvd2xlci9GbG9hdH0gICAgIFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKHZvbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZvbCA9IHBhcnNlRmxvYXQodm9sKTtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgLy8gRG9uJ3QgdXBkYXRlIGFueSBvZiB0aGUgbm9kZXMgaWYgd2UgYXJlIG11dGVkLlxuICAgICAgICBpZiAoc2VsZi5fbXV0ZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdXNpbmcgV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gYWRqdXN0IHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW5kIGNoYW5nZSB2b2x1bWUgZm9yIGFsbCBIVE1MNSBhdWRpbyBub2Rlcy5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGFuZ2UgdGhlIHZvbHVtZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogdm9sO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBtdXRpbmcgYW5kIHVubXV0aW5nIGdsb2JhbGx5LlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIElzIG11dGVkIG9yIG5vdC5cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgIC8vIFdpdGggV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gbXV0ZSB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNlbGYuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgbXV0ZSBhbGwgSFRNTDUgQXVkaW8gbm9kZXMuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBtYXJrIHRoZSBhdWRpbyBub2RlIGFzIG11dGVkLlxuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gKG11dGVkKSA/IHRydWUgOiBzb3VuZC5fbXV0ZWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgc3RvcHBpbmcgYWxsIHNvdW5kcyBnbG9iYWxseS5cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHN0b3AgdGhlbS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS5zdG9wKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgYWxsIGN1cnJlbnRseSBsb2FkZWQgSG93bCBvYmplY3RzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHRvIG1ha2Ugc3VyZSBpdCBpcyBmdWxseSByZXNldC5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8gJiYgc2VsZi5jdHggJiYgdHlwZW9mIHNlbGYuY3R4LmNsb3NlICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5jbG9zZSgpO1xuICAgICAgICBzZWxmLmN0eCA9IG51bGw7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgY29kZWMgc3VwcG9ydCBvZiBzcGVjaWZpYyBleHRlbnNpb24uXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBleHQgQXVkaW8gZmlsZSBleHRlbnRpb24uXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn1cbiAgICAgKi9cbiAgICBjb2RlY3M6IGZ1bmN0aW9uKGV4dCkge1xuICAgICAgcmV0dXJuICh0aGlzIHx8IEhvd2xlcikuX2NvZGVjc1tleHQucmVwbGFjZSgvXngtLywgJycpXTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0dXAgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIEtlZXBzIHRyYWNrIG9mIHRoZSBzdXNwZW5kL3Jlc3VtZSBzdGF0ZSBvZiB0aGUgQXVkaW9Db250ZXh0LlxuICAgICAgc2VsZi5zdGF0ZSA9IHNlbGYuY3R4ID8gc2VsZi5jdHguc3RhdGUgfHwgJ3N1c3BlbmRlZCcgOiAnc3VzcGVuZGVkJztcblxuICAgICAgLy8gQXV0b21hdGljYWxseSBiZWdpbiB0aGUgMzAtc2Vjb25kIHN1c3BlbmQgcHJvY2Vzc1xuICAgICAgc2VsZi5fYXV0b1N1c3BlbmQoKTtcblxuICAgICAgLy8gQ2hlY2sgaWYgYXVkaW8gaXMgYXZhaWxhYmxlLlxuICAgICAgaWYgKCFzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgLy8gTm8gYXVkaW8gaXMgYXZhaWxhYmxlIG9uIHRoaXMgc3lzdGVtIGlmIG5vQXVkaW8gaXMgc2V0IHRvIHRydWUuXG4gICAgICAgIGlmICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZSBjYW5wbGF5dGhyb3VnaCBldmVudCBpcyBhdmFpbGFibGUuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHRlc3Qub25jYW5wbGF5dGhyb3VnaCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXknO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2goZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUZXN0IHRvIG1ha2Ugc3VyZSBhdWRpbyBpc24ndCBkaXNhYmxlZCBpbiBJbnRlcm5ldCBFeHBsb3Jlci5cbiAgICAgIHRyeSB7XG4gICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG4gICAgICAgIGlmICh0ZXN0Lm11dGVkKSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZSkge31cblxuICAgICAgLy8gQ2hlY2sgZm9yIHN1cHBvcnRlZCBjb2RlY3MuXG4gICAgICBpZiAoIXNlbGYubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9zZXR1cENvZGVjcygpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGJyb3dzZXIgc3VwcG9ydCBmb3IgdmFyaW91cyBjb2RlY3MgYW5kIGNhY2hlIHRoZSByZXN1bHRzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXBDb2RlY3M6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZhciBhdWRpb1Rlc3QgPSBudWxsO1xuXG4gICAgICAvLyBNdXN0IHdyYXAgaW4gYSB0cnkvY2F0Y2ggYmVjYXVzZSBJRTExIGluIHNlcnZlciBtb2RlIHRocm93cyBhbiBlcnJvci5cbiAgICAgIHRyeSB7XG4gICAgICAgIGF1ZGlvVGVzdCA9ICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSA/IG5ldyBBdWRpbygpIDogbnVsbDtcbiAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKCFhdWRpb1Rlc3QgfHwgdHlwZW9mIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgdmFyIG1wZWdUZXN0ID0gYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcGVnOycpLnJlcGxhY2UoL15ubyQvLCAnJyk7XG5cbiAgICAgIC8vIE9wZXJhIHZlcnNpb24gPDMzIGhhcyBtaXhlZCBNUDMgc3VwcG9ydCwgc28gd2UgbmVlZCB0byBjaGVjayBmb3IgYW5kIGJsb2NrIGl0LlxuICAgICAgdmFyIHVhID0gc2VsZi5fbmF2aWdhdG9yID8gc2VsZi5fbmF2aWdhdG9yLnVzZXJBZ2VudCA6ICcnO1xuICAgICAgdmFyIGNoZWNrT3BlcmEgPSB1YS5tYXRjaCgvT1BSXFwvKFxcZCspL2cpO1xuICAgICAgdmFyIGlzT2xkT3BlcmEgPSAoY2hlY2tPcGVyYSAmJiBwYXJzZUludChjaGVja09wZXJhWzBdLnNwbGl0KCcvJylbMV0sIDEwKSA8IDMzKTtcbiAgICAgIHZhciBjaGVja1NhZmFyaSA9IHVhLmluZGV4T2YoJ1NhZmFyaScpICE9PSAtMSAmJiB1YS5pbmRleE9mKCdDaHJvbWUnKSA9PT0gLTE7XG4gICAgICB2YXIgc2FmYXJpVmVyc2lvbiA9IHVhLm1hdGNoKC9WZXJzaW9uXFwvKC4qPykgLyk7XG4gICAgICB2YXIgaXNPbGRTYWZhcmkgPSAoY2hlY2tTYWZhcmkgJiYgc2FmYXJpVmVyc2lvbiAmJiBwYXJzZUludChzYWZhcmlWZXJzaW9uWzFdLCAxMCkgPCAxNSk7XG5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHtcbiAgICAgICAgbXAzOiAhISghaXNPbGRPcGVyYSAmJiAobXBlZ1Rlc3QgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDM7JykucmVwbGFjZSgvXm5vJC8sICcnKSkpLFxuICAgICAgICBtcGVnOiAhIW1wZWdUZXN0LFxuICAgICAgICBvcHVzOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJvcHVzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2c6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dhOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdhdjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXY7IGNvZGVjcz1cIjFcIicpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGFhYzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBjYWY6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWNhZjsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGE6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbXA0OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3ZWJhOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICB3ZWJtOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICBkb2xieTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsgY29kZWNzPVwiZWMtM1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgZmxhYzogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWZsYWM7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9mbGFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpXG4gICAgICB9O1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU29tZSBicm93c2Vycy9kZXZpY2VzIHdpbGwgb25seSBhbGxvdyBhdWRpbyB0byBiZSBwbGF5ZWQgYWZ0ZXIgYSB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIEF0dGVtcHQgdG8gYXV0b21hdGljYWxseSB1bmxvY2sgYXVkaW8gb24gdGhlIGZpcnN0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQ29uY2VwdCBmcm9tOiBodHRwOi8vcGF1bGJha2F1cy5jb20vdHV0b3JpYWxzL2h0bWw1L3dlYi1hdWRpby1vbi1pb3MvXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF91bmxvY2tBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBPbmx5IHJ1biB0aGlzIGlmIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQgYW5kIGl0IGhhc24ndCBhbHJlYWR5IGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoc2VsZi5fYXVkaW9VbmxvY2tlZCB8fCAhc2VsZi5jdHgpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gZmFsc2U7XG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU29tZSBtb2JpbGUgZGV2aWNlcy9wbGF0Zm9ybXMgaGF2ZSBkaXN0b3J0aW9uIGlzc3VlcyB3aGVuIG9wZW5pbmcvY2xvc2luZyB0YWJzIGFuZC9vciB3ZWIgdmlld3MuXG4gICAgICAvLyBCdWdzIGluIHRoZSBicm93c2VyIChlc3BlY2lhbGx5IE1vYmlsZSBTYWZhcmkpIGNhbiBjYXVzZSB0aGUgc2FtcGxlUmF0ZSB0byBjaGFuZ2UgZnJvbSA0NDEwMCB0byA0ODAwMC5cbiAgICAgIC8vIEJ5IGNhbGxpbmcgSG93bGVyLnVubG9hZCgpLCB3ZSBjcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHdpdGggdGhlIGNvcnJlY3Qgc2FtcGxlUmF0ZS5cbiAgICAgIGlmICghc2VsZi5fbW9iaWxlVW5sb2FkZWQgJiYgc2VsZi5jdHguc2FtcGxlUmF0ZSAhPT0gNDQxMDApIHtcbiAgICAgICAgc2VsZi5fbW9iaWxlVW5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTY3JhdGNoIGJ1ZmZlciBmb3IgZW5hYmxpbmcgaU9TIHRvIGRpc3Bvc2Ugb2Ygd2ViIGF1ZGlvIGJ1ZmZlcnMgY29ycmVjdGx5LCBhcyBwZXI6XG4gICAgICAvLyBodHRwOi8vc3RhY2tvdmVyZmxvdy5jb20vcXVlc3Rpb25zLzI0MTE5Njg0XG4gICAgICBzZWxmLl9zY3JhdGNoQnVmZmVyID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyKDEsIDEsIDIyMDUwKTtcblxuICAgICAgLy8gQ2FsbCB0aGlzIG1ldGhvZCBvbiB0b3VjaCBzdGFydCB0byBjcmVhdGUgYW5kIHBsYXkgYSBidWZmZXIsXG4gICAgICAvLyB0aGVuIGNoZWNrIGlmIHRoZSBhdWRpbyBhY3R1YWxseSBwbGF5ZWQgdG8gZGV0ZXJtaW5lIGlmXG4gICAgICAvLyBhdWRpbyBoYXMgbm93IGJlZW4gdW5sb2NrZWQgb24gaU9TLCBBbmRyb2lkLCBldGMuXG4gICAgICB2YXIgdW5sb2NrID0gZnVuY3Rpb24oZSkge1xuICAgICAgICAvLyBDcmVhdGUgYSBwb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMgdGhhdCBjYW5cbiAgICAgICAgLy8gYmUgdXNlZCBmb3IgcGxheWluZyBzb3VuZHMgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLiBIVE1MNVxuICAgICAgICAvLyBBdWRpbyBvYmplY3RzIG11c3QgYmUgaW5kaXZpZHVhbGx5IHVubG9ja2VkLCBhcyBvcHBvc2VkXG4gICAgICAgIC8vIHRvIHRoZSBXZWJBdWRpbyBBUEkgd2hpY2ggb25seSBuZWVkcyBhIHNpbmdsZSBhY3RpdmF0aW9uLlxuICAgICAgICAvLyBUaGlzIG11c3Qgb2NjdXIgYmVmb3JlIFdlYkF1ZGlvIHNldHVwIG9yIHRoZSBzb3VyY2Uub25lbmRlZFxuICAgICAgICAvLyBldmVudCB3aWxsIG5vdCBmaXJlLlxuICAgICAgICB3aGlsZSAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoIDwgc2VsZi5odG1sNVBvb2xTaXplKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBhdWRpb05vZGUgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gTWFyayB0aGlzIEF1ZGlvIG9iamVjdCBhcyB1bmxvY2tlZCB0byBlbnN1cmUgaXQgY2FuIGdldCByZXR1cm5lZFxuICAgICAgICAgICAgLy8gdG8gdGhlIHVubG9ja2VkIHBvb2wgd2hlbiByZWxlYXNlZC5cbiAgICAgICAgICAgIGF1ZGlvTm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgICAvLyBBZGQgdGhlIGF1ZGlvIG5vZGUgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgICBzZWxmLl9yZWxlYXNlSHRtbDVBdWRpbyhhdWRpb05vZGUpO1xuICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW55IGFzc2lnbmVkIGF1ZGlvIG5vZGVzIGFuZCB1bmxvY2sgdGhlbS5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCB1bmxvY2sgdGhlIGF1ZGlvIG5vZGVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5fdW5sb2NrZWQpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmxvYWQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpeCBBbmRyb2lkIGNhbiBub3QgcGxheSBpbiBzdXNwZW5kIHN0YXRlLlxuICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGFuIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgdmFyIHNvdXJjZSA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gc2VsZi5fc2NyYXRjaEJ1ZmZlcjtcbiAgICAgICAgc291cmNlLmNvbm5lY3Qoc2VsZi5jdHguZGVzdGluYXRpb24pO1xuXG4gICAgICAgIC8vIFBsYXkgdGhlIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgaWYgKHR5cGVvZiBzb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc291cmNlLm5vdGVPbigwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzb3VyY2Uuc3RhcnQoMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDYWxsaW5nIHJlc3VtZSgpIG9uIGEgc3RhY2sgaW5pdGlhdGVkIGJ5IHVzZXIgZ2VzdHVyZSBpcyB3aGF0IGFjdHVhbGx5IHVubG9ja3MgdGhlIGF1ZGlvIG9uIEFuZHJvaWQgQ2hyb21lID49IDU1LlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0dXAgYSB0aW1lb3V0IHRvIGNoZWNrIHRoYXQgd2UgYXJlIHVubG9ja2VkIG9uIHRoZSBuZXh0IGV2ZW50IGxvb3AuXG4gICAgICAgIHNvdXJjZS5vbmVuZGVkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc291cmNlLmRpc2Nvbm5lY3QoMCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHVubG9ja2VkIHN0YXRlIGFuZCBwcmV2ZW50IHRoaXMgY2hlY2sgZnJvbSBoYXBwZW5pbmcgYWdhaW4uXG4gICAgICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgdGhlIHRvdWNoIHN0YXJ0IGxpc3RlbmVyLlxuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgICAgICAvLyBMZXQgYWxsIHNvdW5kcyBrbm93IHRoYXQgYXVkaW8gaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgndW5sb2NrJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYSB0b3VjaCBzdGFydCBsaXN0ZW5lciB0byBhdHRlbXB0IGFuIHVubG9jayBpbi5cbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYW4gdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuIElmIG5vbmUgYXJlIGxlZnQsXG4gICAgICogcmV0dXJuIGEgbmV3IEF1ZGlvIG9iamVjdCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAqIEByZXR1cm4ge0F1ZGlvfSBIVE1MNSBBdWRpbyBvYmplY3QuXG4gICAgICovXG4gICAgX29idGFpbkh0bWw1QXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gUmV0dXJuIHRoZSBuZXh0IG9iamVjdCBmcm9tIHRoZSBwb29sIGlmIG9uZSBleGlzdHMuXG4gICAgICBpZiAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wb3AoKTtcbiAgICAgIH1cblxuICAgICAgLy8uQ2hlY2sgaWYgdGhlIGF1ZGlvIGlzIGxvY2tlZCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAgdmFyIHRlc3RQbGF5ID0gbmV3IEF1ZGlvKCkucGxheSgpO1xuICAgICAgaWYgKHRlc3RQbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAodGVzdFBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiB0ZXN0UGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICB0ZXN0UGxheS5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ0hUTUw1IEF1ZGlvIHBvb2wgZXhoYXVzdGVkLCByZXR1cm5pbmcgcG90ZW50aWFsbHkgbG9ja2VkIGF1ZGlvIG9iamVjdC4nKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBuZXcgQXVkaW8oKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGFjdGl2YXRlZCBIVE1MNSBBdWRpbyBvYmplY3QgdG8gdGhlIHBvb2wuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9yZWxlYXNlSHRtbDVBdWRpbzogZnVuY3Rpb24oYXVkaW8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIERvbid0IGFkZCBhdWRpbyB0byB0aGUgcG9vbCBpZiB3ZSBkb24ndCBrbm93IGlmIGl0IGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKGF1ZGlvLl91bmxvY2tlZCkge1xuICAgICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wdXNoKGF1ZGlvKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgc3VzcGVuZCB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCBhZnRlciBubyBzb3VuZCBoYXMgcGxheWVkIGZvciAzMCBzZWNvbmRzLlxuICAgICAqIFRoaXMgc2F2ZXMgcHJvY2Vzc2luZy9lbmVyZ3kgYW5kIGZpeGVzIHZhcmlvdXMgYnJvd3Nlci1zcGVjaWZpYyBidWdzIHdpdGggYXVkaW8gZ2V0dGluZyBzdHVjay5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9TdXNwZW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kIHx8ICFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHguc3VzcGVuZCA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgYW55IHNvdW5kcyBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPHNlbGYuX2hvd2xzW2ldLl9zb3VuZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3NvdW5kc1tqXS5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBzb3VuZCBoYXMgcGxheWVkIGFmdGVyIDMwIHNlY29uZHMsIHN1c3BlbmQgdGhlIGNvbnRleHQuXG4gICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRpbmcnO1xuXG4gICAgICAgIC8vIEhhbmRsZSB1cGRhdGluZyB0aGUgc3RhdGUgb2YgdGhlIGF1ZGlvIGNvbnRleHQgYWZ0ZXIgc3VzcGVuZGluZy5cbiAgICAgICAgdmFyIGhhbmRsZVN1c3BlbnNpb24gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRlZCc7XG5cbiAgICAgICAgICBpZiAoc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kKSB7XG4gICAgICAgICAgICBkZWxldGUgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kO1xuICAgICAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBFaXRoZXIgdGhlIHN0YXRlIGdldHMgc3VzcGVuZGVkIG9yIGl0IGlzIGludGVycnVwdGVkLlxuICAgICAgICAvLyBFaXRoZXIgd2F5LCB3ZSBuZWVkIHRvIHVwZGF0ZSB0aGUgc3RhdGUgdG8gc3VzcGVuZGVkLlxuICAgICAgICBzZWxmLmN0eC5zdXNwZW5kKCkudGhlbihoYW5kbGVTdXNwZW5zaW9uLCBoYW5kbGVTdXNwZW5zaW9uKTtcbiAgICAgIH0sIDMwMDAwKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgcmVzdW1lIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IHdoZW4gYSBuZXcgc291bmQgaXMgcGxheWVkLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1Jlc3VtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJyAmJiBzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8IHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSA9PT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKS50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAncnVubmluZyc7XG5cbiAgICAgICAgICAvLyBFbWl0IHRvIGFsbCBIb3dscyB0aGF0IHRoZSBhdWRpbyBoYXMgcmVzdW1lZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCdyZXN1bWUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kaW5nJykge1xuICAgICAgICBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG4gIH07XG5cbiAgLy8gU2V0dXAgdGhlIGdsb2JhbCBhdWRpbyBjb250cm9sbGVyLlxuICB2YXIgSG93bGVyID0gbmV3IEhvd2xlckdsb2JhbCgpO1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYW4gYXVkaW8gZ3JvdXAgY29udHJvbGxlci5cbiAgICogQHBhcmFtIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAqL1xuICB2YXIgSG93bCA9IGZ1bmN0aW9uKG8pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBUaHJvdyBhbiBlcnJvciBpZiBubyBzb3VyY2UgaXMgcHJvdmlkZWQuXG4gICAgaWYgKCFvLnNyYyB8fCBvLnNyYy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0FuIGFycmF5IG9mIHNvdXJjZSBmaWxlcyBtdXN0IGJlIHBhc3NlZCB3aXRoIGFueSBuZXcgSG93bC4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzZWxmLmluaXQobyk7XG4gIH07XG4gIEhvd2wucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgSG93bCBncm91cCBvYmplY3QuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fYXV0b3BsYXkgPSBvLmF1dG9wbGF5IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fZm9ybWF0ID0gKHR5cGVvZiBvLmZvcm1hdCAhPT0gJ3N0cmluZycpID8gby5mb3JtYXQgOiBbby5mb3JtYXRdO1xuICAgICAgc2VsZi5faHRtbDUgPSBvLmh0bWw1IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBvLm11dGUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9sb29wID0gby5sb29wIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fcG9vbCA9IG8ucG9vbCB8fCA1O1xuICAgICAgc2VsZi5fcHJlbG9hZCA9ICh0eXBlb2Ygby5wcmVsb2FkID09PSAnYm9vbGVhbicgfHwgby5wcmVsb2FkID09PSAnbWV0YWRhdGEnKSA/IG8ucHJlbG9hZCA6IHRydWU7XG4gICAgICBzZWxmLl9yYXRlID0gby5yYXRlIHx8IDE7XG4gICAgICBzZWxmLl9zcHJpdGUgPSBvLnNwcml0ZSB8fCB7fTtcbiAgICAgIHNlbGYuX3NyYyA9ICh0eXBlb2Ygby5zcmMgIT09ICdzdHJpbmcnKSA/IG8uc3JjIDogW28uc3JjXTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IG8udm9sdW1lICE9PSB1bmRlZmluZWQgPyBvLnZvbHVtZSA6IDE7XG4gICAgICBzZWxmLl94aHIgPSB7XG4gICAgICAgIG1ldGhvZDogby54aHIgJiYgby54aHIubWV0aG9kID8gby54aHIubWV0aG9kIDogJ0dFVCcsXG4gICAgICAgIGhlYWRlcnM6IG8ueGhyICYmIG8ueGhyLmhlYWRlcnMgPyBvLnhoci5oZWFkZXJzIDogbnVsbCxcbiAgICAgICAgd2l0aENyZWRlbnRpYWxzOiBvLnhociAmJiBvLnhoci53aXRoQ3JlZGVudGlhbHMgPyBvLnhoci53aXRoQ3JlZGVudGlhbHMgOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGFsbCBvdGhlciBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IDA7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYuX2VuZFRpbWVycyA9IHt9O1xuICAgICAgc2VsZi5fcXVldWUgPSBbXTtcbiAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uZW5kID0gby5vbmVuZCA/IFt7Zm46IG8ub25lbmR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25mYWRlID0gby5vbmZhZGUgPyBbe2ZuOiBvLm9uZmFkZX1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWQgPSBvLm9ubG9hZCA/IFt7Zm46IG8ub25sb2FkfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZGVycm9yID0gby5vbmxvYWRlcnJvciA/IFt7Zm46IG8ub25sb2FkZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ZXJyb3IgPSBvLm9ucGxheWVycm9yID8gW3tmbjogby5vbnBsYXllcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBhdXNlID0gby5vbnBhdXNlID8gW3tmbjogby5vbnBhdXNlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheSA9IG8ub25wbGF5ID8gW3tmbjogby5vbnBsYXl9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zdG9wID0gby5vbnN0b3AgPyBbe2ZuOiBvLm9uc3RvcH1dIDogW107XG4gICAgICBzZWxmLl9vbm11dGUgPSBvLm9ubXV0ZSA/IFt7Zm46IG8ub25tdXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udm9sdW1lID0gby5vbnZvbHVtZSA/IFt7Zm46IG8ub252b2x1bWV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yYXRlID0gby5vbnJhdGUgPyBbe2ZuOiBvLm9ucmF0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnNlZWsgPSBvLm9uc2VlayA/IFt7Zm46IG8ub25zZWVrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udW5sb2NrID0gby5vbnVubG9jayA/IFt7Zm46IG8ub251bmxvY2t9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yZXN1bWUgPSBbXTtcblxuICAgICAgLy8gV2ViIEF1ZGlvIG9yIEhUTUw1IEF1ZGlvP1xuICAgICAgc2VsZi5fd2ViQXVkaW8gPSBIb3dsZXIudXNpbmdXZWJBdWRpbyAmJiAhc2VsZi5faHRtbDU7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgdHJ5IHRvIGVuYWJsZSBhdWRpby5cbiAgICAgIGlmICh0eXBlb2YgSG93bGVyLmN0eCAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eCAmJiBIb3dsZXIuYXV0b1VubG9jaykge1xuICAgICAgICBIb3dsZXIuX3VubG9ja0F1ZGlvKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEtlZXAgdHJhY2sgb2YgdGhpcyBIb3dsIGdyb3VwIGluIHRoZSBnbG9iYWwgY29udHJvbGxlci5cbiAgICAgIEhvd2xlci5faG93bHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gSWYgdGhleSBzZWxlY3RlZCBhdXRvcGxheSwgYWRkIGEgcGxheSBldmVudCB0byB0aGUgbG9hZCBxdWV1ZS5cbiAgICAgIGlmIChzZWxmLl9hdXRvcGxheSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VyY2UgZmlsZSB1bmxlc3Mgb3RoZXJ3aXNlIHNwZWNpZmllZC5cbiAgICAgIGlmIChzZWxmLl9wcmVsb2FkICYmIHNlbGYuX3ByZWxvYWQgIT09ICdub25lJykge1xuICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIGF1ZGlvIGZpbGUuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHVybCA9IG51bGw7XG5cbiAgICAgIC8vIElmIG5vIGF1ZGlvIGlzIGF2YWlsYWJsZSwgcXVpdCBpbW1lZGlhdGVseS5cbiAgICAgIGlmIChIb3dsZXIubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gYXVkaW8gc3VwcG9ydC4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgb3VyIHNvdXJjZSBpcyBpbiBhbiBhcnJheS5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5fc3JjID09PSAnc3RyaW5nJykge1xuICAgICAgICBzZWxmLl9zcmMgPSBbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIHRoZSBzb3VyY2VzIGFuZCBwaWNrIHRoZSBmaXJzdCBvbmUgdGhhdCBpcyBjb21wYXRpYmxlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NyYy5sZW5ndGg7IGkrKykge1xuICAgICAgICB2YXIgZXh0LCBzdHI7XG5cbiAgICAgICAgaWYgKHNlbGYuX2Zvcm1hdCAmJiBzZWxmLl9mb3JtYXRbaV0pIHtcbiAgICAgICAgICAvLyBJZiBhbiBleHRlbnNpb24gd2FzIHNwZWNpZmllZCwgdXNlIHRoYXQgaW5zdGVhZC5cbiAgICAgICAgICBleHQgPSBzZWxmLl9mb3JtYXRbaV07XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VyY2UgaXMgYSBzdHJpbmcuXG4gICAgICAgICAgc3RyID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGlmICh0eXBlb2Ygc3RyICE9PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vbi1zdHJpbmcgZm91bmQgaW4gc2VsZWN0ZWQgYXVkaW8gc291cmNlcyAtIGlnbm9yaW5nLicpO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gRXh0cmFjdCB0aGUgZmlsZSBleHRlbnNpb24gZnJvbSB0aGUgVVJMIG9yIGJhc2U2NCBkYXRhIFVSSS5cbiAgICAgICAgICBleHQgPSAvXmRhdGE6YXVkaW9cXC8oW147LF0rKTsvaS5leGVjKHN0cik7XG4gICAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IC9cXC4oW14uXSspJC8uZXhlYyhzdHIuc3BsaXQoJz8nLCAxKVswXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGV4dCkge1xuICAgICAgICAgICAgZXh0ID0gZXh0WzFdLnRvTG93ZXJDYXNlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9nIGEgd2FybmluZyBpZiBubyBleHRlbnNpb24gd2FzIGZvdW5kLlxuICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignTm8gZmlsZSBleHRlbnNpb24gd2FzIGZvdW5kLiBDb25zaWRlciB1c2luZyB0aGUgXCJmb3JtYXRcIiBwcm9wZXJ0eSBvciBzcGVjaWZ5IGFuIGV4dGVuc2lvbi4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoaXMgZXh0ZW5zaW9uIGlzIGF2YWlsYWJsZS5cbiAgICAgICAgaWYgKGV4dCAmJiBIb3dsZXIuY29kZWNzKGV4dCkpIHtcbiAgICAgICAgICB1cmwgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF1cmwpIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGNvZGVjIHN1cHBvcnQgZm9yIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fc3JjID0gdXJsO1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgIC8vIElmIHRoZSBob3N0aW5nIHBhZ2UgaXMgSFRUUFMgYW5kIHRoZSBzb3VyY2UgaXNuJ3QsXG4gICAgICAvLyBkcm9wIGRvd24gdG8gSFRNTDUgQXVkaW8gdG8gYXZvaWQgTWl4ZWQgQ29udGVudCBlcnJvcnMuXG4gICAgICBpZiAod2luZG93LmxvY2F0aW9uLnByb3RvY29sID09PSAnaHR0cHM6JyAmJiB1cmwuc2xpY2UoMCwgNSkgPT09ICdodHRwOicpIHtcbiAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgc291bmQgb2JqZWN0IGFuZCBhZGQgaXQgdG8gdGhlIHBvb2wuXG4gICAgICBuZXcgU291bmQoc2VsZik7XG5cbiAgICAgIC8vIExvYWQgYW5kIGRlY29kZSB0aGUgYXVkaW8gZGF0YSBmb3IgcGxheWJhY2suXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgbG9hZEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBsYXkgYSBzb3VuZCBvciByZXN1bWUgcHJldmlvdXMgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7U3RyaW5nL051bWJlcn0gc3ByaXRlICAgU3ByaXRlIG5hbWUgZm9yIHNwcml0ZSBwbGF5YmFjayBvciBzb3VuZCBpZCB0byBjb250aW51ZSBwcmV2aW91cy5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gICAgICAgICAgU291bmQgSUQuXG4gICAgICovXG4gICAgcGxheTogZnVuY3Rpb24oc3ByaXRlLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlkID0gbnVsbDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGlmIGEgc3ByaXRlLCBzb3VuZCBpZCBvciBub3RoaW5nIHdhcyBwYXNzZWRcbiAgICAgIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IHNwcml0ZTtcbiAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3N0cmluZycgJiYgc2VsZi5fc3RhdGUgPT09ICdsb2FkZWQnICYmICFzZWxmLl9zcHJpdGVbc3ByaXRlXSkge1xuICAgICAgICAvLyBJZiB0aGUgcGFzc2VkIHNwcml0ZSBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gVXNlIHRoZSBkZWZhdWx0IHNvdW5kIHNwcml0ZSAocGxheXMgdGhlIGZ1bGwgYXVkaW8gbGVuZ3RoKS5cbiAgICAgICAgc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBzaW5nbGUgcGF1c2VkIHNvdW5kIHRoYXQgaXNuJ3QgZW5kZWQuXG4gICAgICAgIC8vIElmIHRoZXJlIGlzLCBwbGF5IHRoYXQgc291bmQuIElmIG5vdCwgY29udGludWUgYXMgdXN1YWwuXG4gICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICB2YXIgbnVtID0gMDtcbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9wYXVzZWQgJiYgIXNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAgICAgbnVtKys7XG4gICAgICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzW2ldLl9pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAobnVtID09PSAxKSB7XG4gICAgICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZCA9IG51bGw7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc2VsZWN0ZWQgbm9kZSwgb3IgZ2V0IG9uZSBmcm9tIHRoZSBwb29sLlxuICAgICAgdmFyIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5faW5hY3RpdmVTb3VuZCgpO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgIGlmICghc291bmQpIHtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdCB0aGUgc3ByaXRlIGRlZmluaXRpb24uXG4gICAgICBpZiAoaWQgJiYgIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlIHx8ICdfX2RlZmF1bHQnO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgd2UgbXVzdCB3YWl0IHRvIGdldCB0aGUgYXVkaW8ncyBkdXJhdGlvbi5cbiAgICAgIC8vIFdlIGFsc28gbmVlZCB0byB3YWl0IHRvIG1ha2Ugc3VyZSB3ZSBkb24ndCBydW4gaW50byByYWNlIGNvbmRpdGlvbnMgd2l0aFxuICAgICAgLy8gdGhlIG9yZGVyIG9mIGZ1bmN0aW9uIGNhbGxzLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICAvLyBTZXQgdGhlIHNwcml0ZSB2YWx1ZSBvbiB0aGlzIHNvdW5kLlxuICAgICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAgIC8vIE1hcmsgdGhpcyBzb3VuZCBhcyBub3QgZW5kZWQgaW4gY2FzZSBhbm90aGVyIHNvdW5kIGlzIHBsYXllZCBiZWZvcmUgdGhpcyBvbmUgbG9hZHMuXG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEFkZCB0aGUgc291bmQgdG8gdGhlIHF1ZXVlIHRvIGJlIHBsYXllZCBvbiBsb2FkLlxuICAgICAgICB2YXIgc291bmRJZCA9IHNvdW5kLl9pZDtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KHNvdW5kSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kSWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIERvbid0IHBsYXkgdGhlIHNvdW5kIGlmIGFuIGlkIHdhcyBwYXNzZWQgYW5kIGl0IGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgIGlmIChpZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAvLyBUcmlnZ2VyIHRoZSBwbGF5IGV2ZW50LCBpbiBvcmRlciB0byBrZWVwIGl0ZXJhdGluZyB0aHJvdWdoIHF1ZXVlLlxuICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCdwbGF5Jyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIEF1ZGlvQ29udGV4dCBpc24ndCBzdXNwZW5kZWQsIGFuZCByZXN1bWUgaXQgaWYgaXQgaXMuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgSG93bGVyLl9hdXRvUmVzdW1lKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERldGVybWluZSBob3cgbG9uZyB0byBwbGF5IGZvciBhbmQgd2hlcmUgdG8gc3RhcnQgcGxheWluZy5cbiAgICAgIHZhciBzZWVrID0gTWF0aC5tYXgoMCwgc291bmQuX3NlZWsgPiAwID8gc291bmQuX3NlZWsgOiBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDApO1xuICAgICAgdmFyIGR1cmF0aW9uID0gTWF0aC5tYXgoMCwgKChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDApIC0gc2Vlayk7XG4gICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgdmFyIHN0YXJ0ID0gc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwO1xuICAgICAgdmFyIHN0b3AgPSAoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwO1xuICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgLy8gTWFyayB0aGUgc291bmQgYXMgZW5kZWQgaW5zdGFudGx5IHNvIHRoYXQgdGhpcyBhc3luYyBwbGF5YmFja1xuICAgICAgLy8gZG9lc24ndCBnZXQgZ3JhYmJlZCBieSBhbm90aGVyIGNhbGwgdG8gcGxheSB3aGlsZSB0aGlzIG9uZSB3YWl0cyB0byBzdGFydC5cbiAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBhcmFtZXRlcnMgb2YgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNldFBhcmFtcyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgc291bmQuX3N0YXJ0ID0gc3RhcnQ7XG4gICAgICAgIHNvdW5kLl9zdG9wID0gc3RvcDtcbiAgICAgICAgc291bmQuX2xvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG4gICAgICB9O1xuXG4gICAgICAvLyBFbmQgdGhlIHNvdW5kIGluc3RhbnRseSBpZiBzZWVrIGlzIGF0IHRoZSBlbmQuXG4gICAgICBpZiAoc2VlayA+PSBzdG9wKSB7XG4gICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBCZWdpbiB0aGUgYWN0dWFsIHBsYXliYWNrLlxuICAgICAgdmFyIG5vZGUgPSBzb3VuZC5fbm9kZTtcbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBXZWIgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5V2ViQXVkaW8gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgIHNlbGYuX3JlZnJlc2hCdWZmZXIoc291bmQpO1xuXG4gICAgICAgICAgLy8gU2V0dXAgdGhlIHBsYXliYWNrIHBhcmFtcy5cbiAgICAgICAgICB2YXIgdm9sID0gKHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCkgPyAwIDogc291bmQuX3ZvbHVtZTtcbiAgICAgICAgICBub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICAgIC8vIFBsYXkgdGhlIHNvdW5kIHVzaW5nIHRoZSBzdXBwb3J0ZWQgbWV0aG9kLlxuICAgICAgICAgIGlmICh0eXBlb2Ygbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3RhcnQgYSBuZXcgdGltZXIgaWYgbm9uZSBpcyBwcmVzZW50LlxuICAgICAgICAgIGlmICh0aW1lb3V0ICE9PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICB9LCAwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgaWYgKEhvd2xlci5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIEhvd2xlci5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgICBwbGF5V2ViQXVkaW8oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgYXVkaW8gY29udGV4dCB0byByZXN1bWUgYmVmb3JlIHBsYXlpbmcuXG4gICAgICAgICAgc2VsZi5vbmNlKCdyZXN1bWUnLCBwbGF5V2ViQXVkaW8pO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBIVE1MNSBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlIdG1sNSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIG5vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIG5vZGUubXV0ZWQgPSBzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgSG93bGVyLl9tdXRlZCB8fCBub2RlLm11dGVkO1xuICAgICAgICAgIG5vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgLy8gU29tZSBicm93c2VycyB3aWxsIHRocm93IGFuIGVycm9yIGlmIHRoaXMgaXMgY2FsbGVkIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHBsYXkgPSBub2RlLnBsYXkoKTtcblxuICAgICAgICAgICAgLy8gU3VwcG9ydCBvbGRlciBicm93c2VycyB0aGF0IGRvbid0IHN1cHBvcnQgcHJvbWlzZXMsIGFuZCB0aHVzIGRvbid0IGhhdmUgdGhpcyBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChwbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAocGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgICAgICAgLy8gSW1wbGVtZW50cyBhIGxvY2sgdG8gcHJldmVudCBET01FeGNlcHRpb246IFRoZSBwbGF5KCkgcmVxdWVzdCB3YXMgaW50ZXJydXB0ZWQgYnkgYSBjYWxsIHRvIHBhdXNlKCkuXG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgICAgICAvLyBTZXQgcGFyYW0gdmFsdWVzIGltbWVkaWF0ZWx5LlxuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcblxuICAgICAgICAgICAgICAvLyBSZWxlYXNlcyB0aGUgbG9jayBhbmQgZXhlY3V0ZXMgcXVldWVkIGFjdGlvbnMuXG4gICAgICAgICAgICAgIHBsYXlcbiAgICAgICAgICAgICAgICAudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG5cbiAgICAgICAgICAgICAgICAgIC8vIFJlc2V0IHRoZSBlbmRlZCBhbmQgcGF1c2VkIHZhbHVlcy5cbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dGluZyByYXRlIGJlZm9yZSBwbGF5aW5nIHdvbid0IHdvcmsgaW4gSUUsIHNvIHdlIHNldCBpdCBhZ2FpbiBoZXJlLlxuICAgICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgICAgLy8gSWYgdGhlIG5vZGUgaXMgc3RpbGwgcGF1c2VkLCB0aGVuIHdlIGNhbiBhc3N1bWUgdGhlcmUgd2FzIGEgcGxheWJhY2sgaXNzdWUuXG4gICAgICAgICAgICBpZiAobm9kZS5wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR1cCB0aGUgZW5kIHRpbWVyIG9uIHNwcml0ZXMgb3IgbGlzdGVuIGZvciB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICAgICAgICBpZiAoc3ByaXRlICE9PSAnX19kZWZhdWx0JyB8fCBzb3VuZC5fbG9vcCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAvLyBGaXJlIGVuZGVkIG9uIHRoaXMgYXVkaW8gbm9kZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gSWYgdGhpcyBpcyBzdHJlYW1pbmcgYXVkaW8sIG1ha2Ugc3VyZSB0aGUgc3JjIGlzIHNldCBhbmQgbG9hZCBhZ2Fpbi5cbiAgICAgICAgaWYgKG5vZGUuc3JjID09PSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnKSB7XG4gICAgICAgICAgbm9kZS5zcmMgPSBzZWxmLl9zcmM7XG4gICAgICAgICAgbm9kZS5sb2FkKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQbGF5IGltbWVkaWF0ZWx5IGlmIHJlYWR5LCBvciB3YWl0IGZvciB0aGUgJ2NhbnBsYXl0aHJvdWdoJ2UgdmVudC5cbiAgICAgICAgdmFyIGxvYWRlZE5vUmVhZHlTdGF0ZSA9ICh3aW5kb3cgJiYgd2luZG93LmVqZWN0YSkgfHwgKCFub2RlLnJlYWR5U3RhdGUgJiYgSG93bGVyLl9uYXZpZ2F0b3IuaXNDb2Nvb25KUyk7XG4gICAgICAgIGlmIChub2RlLnJlYWR5U3RhdGUgPj0gMyB8fCBsb2FkZWROb1JlYWR5U3RhdGUpIHtcbiAgICAgICAgICBwbGF5SHRtbDUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgICAgICB2YXIgbGlzdGVuZXIgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgICAgICBcbiAgICAgICAgICAgIC8vIEJlZ2luIHBsYXliYWNrLlxuICAgICAgICAgICAgcGxheUh0bWw1KCk7XG5cbiAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG4gICAgICAgICAgfTtcbiAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGF1c2UgcGxheWJhY2sgYW5kIHNhdmUgY3VycmVudCBwb3NpdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gcGF1c2UgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHBhdXNlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCBvciBhIHBsYXkoKSBwcm9taXNlIGlzIHBlbmRpbmcsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBwYXVzZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGF1c2UnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBwYXVzZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlbGYuc2VlayhpZHNbaV0pO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmICghc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXJlIHRoZSBwYXVzZSBldmVudCwgdW5sZXNzIGB0cnVlYCBpcyBwYXNzZWQgYXMgdGhlIDJuZCBhcmd1bWVudC5cbiAgICAgICAgaWYgKCFhcmd1bWVudHNbMV0pIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdwYXVzZScsIHNvdW5kID8gc291bmQuX2lkIDogbnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0b3AgcGxheWJhY2sgYW5kIHJlc2V0IHRvIHN0YXJ0LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBzdG9wIGFsbCBpbiBncm91cCkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKGlkLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHN0b3Agd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3N0b3AnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnN0b3AoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHN0b3BwZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQncyBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG5cbiAgICAgICAgICAgICAgLy8gSWYgdGhpcyBpcyBhIGxpdmUgc3RyZWFtLCBzdG9wIGRvd25sb2FkIG9uY2UgdGhlIGF1ZGlvIGlzIHN0b3BwZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0b3AnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTXV0ZS91bm11dGUgYSBzaW5nbGUgc291bmQgb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgU2V0IHRvIHRydWUgdG8gbXV0ZSBhbmQgZmFsc2UgdG8gdW5tdXRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgVGhlIHNvdW5kIElEIHRvIHVwZGF0ZSAob21pdCB0byBtdXRlL3VubXV0ZSBhbGwpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQsIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gbXV0ZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdtdXRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5tdXRlKG11dGVkLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgYXBwbHlpbmcgbXV0ZS91bm11dGUgdG8gYWxsIHNvdW5kcywgdXBkYXRlIHRoZSBncm91cCdzIHZhbHVlLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBtdXRlZCA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fbXV0ZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbXV0ZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIGFjdGl2ZSBmYWRlIGFuZCBzZXQgdGhlIHZvbHVtZSB0byB0aGUgZW5kIHZhbHVlLlxuICAgICAgICAgIGlmIChzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNvdW5kLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gSG93bGVyLl9tdXRlZCA/IHRydWUgOiBtdXRlZDtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdtdXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgdm9sdW1lIG9mIHRoaXMgc291bmQgb3Igb2YgdGhlIEhvd2wgZ3JvdXAuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHZvbHVtZSgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3Mgdm9sdW1lIHZhbHVlLlxuICAgICAqICAgdm9sdW1lKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqICAgdm9sdW1lKHZvbCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgdm9sdW1lKHZvbCwgaWQpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgdm9sLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgdmFsdWUgb2YgdGhlIGdyb3Vwcycgdm9sdW1lLlxuICAgICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSB8fCBhcmdzLmxlbmd0aCA9PT0gMiAmJiB0eXBlb2YgYXJnc1sxXSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHZvbHVtZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPj0gMikge1xuICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZvbHVtZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSB2b2x1bWUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAndm9sdW1lJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYudm9sdW1lLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHZvbHVtZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgICBpZiAoIWFyZ3NbMl0pIHtcbiAgICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRbaV0pO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gdm9sICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCd2b2x1bWUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9zb3VuZHNbMF07XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl92b2x1bWUgOiAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmFkZSBhIGN1cnJlbnRseSBwbGF5aW5nIHNvdW5kIGJldHdlZW4gdHdvIHZvbHVtZXMgKGlmIG5vIGlkIGlzIHBhc3NlZCwgYWxsIHNvdW5kcyB3aWxsIGZhZGUpLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIChvbWl0IHRvIGZhZGUgYWxsIHNvdW5kcykuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBmYWRlOiBmdW5jdGlvbihmcm9tLCB0bywgbGVuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGZhZGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ2ZhZGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLmZhZGUoZnJvbSwgdG8sIGxlbiwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdG8vZnJvbS9sZW4gdmFsdWVzIGFyZSBudW1iZXJzLlxuICAgICAgZnJvbSA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQoZnJvbSkpLCAxKTtcbiAgICAgIHRvID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdCh0bykpLCAxKTtcbiAgICAgIGxlbiA9IHBhcnNlRmxvYXQobGVuKTtcblxuICAgICAgLy8gU2V0IHRoZSB2b2x1bWUgdG8gdGhlIHN0YXJ0IHBvc2l0aW9uLlxuICAgICAgc2VsZi52b2x1bWUoZnJvbSwgaWQpO1xuXG4gICAgICAvLyBGYWRlIHRoZSB2b2x1bWUgb2Ygb25lIG9yIGFsbCBzb3VuZHMuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBsaW5lYXIgZmFkZSBvciBmYWxsIGJhY2sgdG8gdGltZW91dHMgd2l0aCBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gU3RvcCB0aGUgcHJldmlvdXMgZmFkZSBpZiBubyBzcHJpdGUgaXMgYmVpbmcgdXNlZCAob3RoZXJ3aXNlLCB2b2x1bWUgaGFuZGxlcyB0aGlzKS5cbiAgICAgICAgICBpZiAoIWlkKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8sIGxldCB0aGUgbmF0aXZlIG1ldGhvZHMgZG8gdGhlIGFjdHVhbCBmYWRlLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICB2YXIgY3VycmVudFRpbWUgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICAgICAgdmFyIGVuZCA9IGN1cnJlbnRUaW1lICsgKGxlbiAvIDEwMDApO1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IGZyb207XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKGZyb20sIGN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodG8sIGVuZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fc3RhcnRGYWRlSW50ZXJ2YWwoc291bmQsIGZyb20sIHRvLCBsZW4sIGlkc1tpXSwgdHlwZW9mIGlkID09PSAndW5kZWZpbmVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0YXJ0cyB0aGUgaW50ZXJuYWwgaW50ZXJ2YWwgdG8gZmFkZSBhIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gc291bmQgUmVmZXJlbmNlIHRvIHNvdW5kIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpc0dyb3VwICAgSWYgdHJ1ZSwgc2V0IHRoZSB2b2x1bWUgb24gdGhlIGdyb3VwLlxuICAgICAqL1xuICAgIF9zdGFydEZhZGVJbnRlcnZhbDogZnVuY3Rpb24oc291bmQsIGZyb20sIHRvLCBsZW4sIGlkLCBpc0dyb3VwKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdm9sID0gZnJvbTtcbiAgICAgIHZhciBkaWZmID0gdG8gLSBmcm9tO1xuICAgICAgdmFyIHN0ZXBzID0gTWF0aC5hYnMoZGlmZiAvIDAuMDEpO1xuICAgICAgdmFyIHN0ZXBMZW4gPSBNYXRoLm1heCg0LCAoc3RlcHMgPiAwKSA/IGxlbiAvIHN0ZXBzIDogbGVuKTtcbiAgICAgIHZhciBsYXN0VGljayA9IERhdGUubm93KCk7XG5cbiAgICAgIC8vIFN0b3JlIHRoZSB2YWx1ZSBiZWluZyBmYWRlZCB0by5cbiAgICAgIHNvdW5kLl9mYWRlVG8gPSB0bztcblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgdmFsdWUgb24gZWFjaCBpbnRlcnZhbCB0aWNrLlxuICAgICAgc291bmQuX2ludGVydmFsID0gc2V0SW50ZXJ2YWwoZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIGJhc2VkIG9uIHRoZSB0aW1lIHNpbmNlIHRoZSBsYXN0IHRpY2suXG4gICAgICAgIHZhciB0aWNrID0gKERhdGUubm93KCkgLSBsYXN0VGljaykgLyBsZW47XG4gICAgICAgIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcbiAgICAgICAgdm9sICs9IGRpZmYgKiB0aWNrO1xuXG4gICAgICAgIC8vIFJvdW5kIHRvIHdpdGhpbiAyIGRlY2ltYWwgcG9pbnRzLlxuICAgICAgICB2b2wgPSBNYXRoLnJvdW5kKHZvbCAqIDEwMCkgLyAxMDA7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSB2b2x1bWUgaXMgaW4gdGhlIHJpZ2h0IGJvdW5kcy5cbiAgICAgICAgaWYgKGRpZmYgPCAwKSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5tYXgodG8sIHZvbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5taW4odG8sIHZvbCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGFuZ2UgdGhlIHZvbHVtZS5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh2b2wsIHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwJ3Mgdm9sdW1lLlxuICAgICAgICBpZiAoaXNHcm91cCkge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdGhlIGZhZGUgaXMgY29tcGxldGUsIHN0b3AgaXQgYW5kIGZpcmUgZXZlbnQuXG4gICAgICAgIGlmICgodG8gPCBmcm9tICYmIHZvbCA8PSB0bykgfHwgKHRvID4gZnJvbSAmJiB2b2wgPj0gdG8pKSB7XG4gICAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgICAgc2VsZi52b2x1bWUodG8sIHNvdW5kLl9pZCk7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0sIHN0ZXBMZW4pO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBJbnRlcm5hbCBtZXRob2QgdGhhdCBzdG9wcyB0aGUgY3VycmVudGx5IHBsYXlpbmcgZmFkZSB3aGVuXG4gICAgICogYSBuZXcgZmFkZSBzdGFydHMsIHZvbHVtZSBpcyBjaGFuZ2VkIG9yIHRoZSBzb3VuZCBpcyBzdG9wcGVkLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3N0b3BGYWRlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgc2VsZi52b2x1bWUoc291bmQuX2ZhZGVUbywgaWQpO1xuICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIGlkKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGxvb3AgcGFyYW1ldGVyIG9uIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIGxvb3AoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGxvb3ApIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgZm9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgbG9vcChsb29wLCBpZCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9Cb29sZWFufSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBsb29wIHZhbHVlLlxuICAgICAqL1xuICAgIGxvb3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgbG9vcCwgaWQsIHNvdW5kO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBmb3IgbG9vcCBhbmQgaWQuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSBncm91J3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX2xvb3A7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgICAgc2VsZi5fbG9vcCA9IGxvb3A7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBsb29wIHZhbHVlLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX2xvb3AgOiBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIGxvb3BlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX2xvb3AgPSBsb29wO1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gbG9vcDtcbiAgICAgICAgICAgIGlmIChsb29wKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcDtcblxuICAgICAgICAgICAgICAvLyBJZiBwbGF5aW5nLCByZXN0YXJ0IHBsYXliYWNrIHRvIGVuc3VyZSBsb29waW5nIHVwZGF0ZXMuXG4gICAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRzW2ldKSkge1xuICAgICAgICAgICAgICAgIHNlbGYucGF1c2UoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgICBzZWxmLnBsYXkoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICByYXRlKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShyYXRlKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgcmF0ZShyYXRlLCBpZCkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqL1xuICAgIHJhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgcmF0ZSwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcmF0ZSBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgcmF0ZSB2YWx1ZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSBwbGF5YmFjayByYXRlIG9yIHJldHVybiB0aGUgY3VycmVudCB2YWx1ZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2YgcmF0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcGxheWJhY2sgcmF0ZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAncmF0ZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnJhdGUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgcmF0ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl9yYXRlID0gcmF0ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgLy8gS2VlcCB0cmFjayBvZiBvdXIgcG9zaXRpb24gd2hlbiB0aGUgcmF0ZSBjaGFuZ2VkIGFuZCB1cGRhdGUgdGhlIHBsYXliYWNrXG4gICAgICAgICAgICAvLyBzdGFydCBwb3NpdGlvbiBzbyB3ZSBjYW4gcHJvcGVybHkgYWRqdXN0IHRoZSBzZWVrIHBvc2l0aW9uIGZvciB0aW1lIGVsYXBzZWQuXG4gICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkW2ldKSkge1xuICAgICAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gc2VsZi5fd2ViQXVkaW8gPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIDogc291bmQuX3BsYXlTdGFydDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHNvdW5kLl9yYXRlID0gcmF0ZTtcblxuICAgICAgICAgICAgLy8gQ2hhbmdlIHRoZSBwbGF5YmFjayByYXRlLlxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHJhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wbGF5YmFja1JhdGUgPSByYXRlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXNldCB0aGUgdGltZXJzLlxuICAgICAgICAgICAgdmFyIHNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgdmFyIGR1cmF0aW9uID0gKChzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrO1xuICAgICAgICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcblxuICAgICAgICAgICAgLy8gU3RhcnQgYSBuZXcgZW5kIHRpbWVyIGlmIHNvdW5kIGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRbaV1dIHx8ICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRbaV0pO1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbaWRbaV1dID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3JhdGUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcmF0ZSA6IHNlbGYuX3JhdGU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBzZWVrIHBvc2l0aW9uIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHNlZWsoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKHNlZWspIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgdGhlIGZpcnN0IHNvdW5kIG5vZGUuXG4gICAgICogICBzZWVrKHNlZWssIGlkKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICovXG4gICAgc2VlazogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBzZWVrLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHNlZWsgcG9zaXRpb24uXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlcmUgaXMgbm8gSUQsIGJhaWwgb3V0LlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgcmV0dXJuIDA7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc2VlayB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc2VlaycsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc2Vlay5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgc2VlayA+PSAwKSB7XG4gICAgICAgICAgLy8gUGF1c2UgdGhlIHNvdW5kIGFuZCB1cGRhdGUgcG9zaXRpb24gZm9yIHJlc3RhcnRpbmcgcGxheWJhY2suXG4gICAgICAgICAgdmFyIHBsYXlpbmcgPSBzZWxmLnBsYXlpbmcoaWQpO1xuICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkLCB0cnVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBNb3ZlIHRoZSBwb3NpdGlvbiBvZiB0aGUgdHJhY2sgYW5kIGNhbmNlbCB0aW1lci5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHNlZWsgcG9zaXRpb24gZm9yIEhUTUw1IEF1ZGlvLlxuICAgICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFNlZWsgYW5kIGVtaXQgd2hlbiByZWFkeS5cbiAgICAgICAgICB2YXIgc2Vla0FuZEVtaXQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGlmIHRoZSBzb3VuZCB3YXMgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHNlbGYucGxheShpZCwgdHJ1ZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3NlZWsnLCBpZCk7XG4gICAgICAgICAgfTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBwbGF5IGxvY2sgdG8gYmUgdW5zZXQgYmVmb3JlIGVtaXR0aW5nIChIVE1MNSBBdWRpbykuXG4gICAgICAgICAgaWYgKHBsYXlpbmcgJiYgIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgZW1pdFNlZWsgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgcmVhbFRpbWUgPSBzZWxmLnBsYXlpbmcoaWQpID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSAtIHNvdW5kLl9wbGF5U3RhcnQgOiAwO1xuICAgICAgICAgICAgdmFyIHJhdGVTZWVrID0gc291bmQuX3JhdGVTZWVrID8gc291bmQuX3JhdGVTZWVrIC0gc291bmQuX3NlZWsgOiAwO1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9zZWVrICsgKHJhdGVTZWVrICsgcmVhbFRpbWUgKiBNYXRoLmFicyhzb3VuZC5fcmF0ZSkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX25vZGUuY3VycmVudFRpbWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBpZiBhIHNwZWNpZmljIHNvdW5kIGlzIGN1cnJlbnRseSBwbGF5aW5nIG9yIG5vdCAoaWYgaWQgaXMgcHJvdmlkZWQpLCBvciBjaGVjayBpZiBhdCBsZWFzdCBvbmUgb2YgdGhlIHNvdW5kcyBpbiB0aGUgZ3JvdXAgaXMgcGxheWluZyBvciBub3QuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgdGhlIHdob2xlIHNvdW5kIGdyb3VwIGlzIGNoZWNrZWQuXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn0gVHJ1ZSBpZiBwbGF5aW5nIGFuZCBmYWxzZSBpZiBub3QuXG4gICAgICovXG4gICAgcGxheWluZzogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gQ2hlY2sgdGhlIHBhc3NlZCBzb3VuZCBJRCAoaWYgYW55KS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICdudW1iZXInKSB7XG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/ICFzb3VuZC5fcGF1c2VkIDogZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSwgbG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoZWNrIGlmIGFueSBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IHRoZSBkdXJhdGlvbiBvZiB0aGlzIHNvdW5kLiBQYXNzaW5nIGEgc291bmQgaWQgd2lsbCByZXR1cm4gdGhlIHNwcml0ZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHJldHVybiBmdWxsIHNvdXJjZSBkdXJhdGlvbi5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9IEF1ZGlvIGR1cmF0aW9uIGluIHNlY29uZHMuXG4gICAgICovXG4gICAgZHVyYXRpb246IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZHVyYXRpb24gPSBzZWxmLl9kdXJhdGlvbjtcblxuICAgICAgLy8gSWYgd2UgcGFzcyBhbiBJRCwgZ2V0IHRoZSBzb3VuZCBhbmQgcmV0dXJuIHRoZSBzcHJpdGUgbGVuZ3RoLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBkdXJhdGlvbiA9IHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSAvIDEwMDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBkdXJhdGlvbjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJucyB0aGUgY3VycmVudCBsb2FkZWQgc3RhdGUgb2YgdGhpcyBIb3dsLlxuICAgICAqIEByZXR1cm4ge1N0cmluZ30gJ3VubG9hZGVkJywgJ2xvYWRpbmcnLCAnbG9hZGVkJ1xuICAgICAqL1xuICAgIHN0YXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB0aGlzLl9zdGF0ZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IHRoZSBjdXJyZW50IEhvd2wgb2JqZWN0LlxuICAgICAqIFRoaXMgd2lsbCBpbW1lZGlhdGVseSBzdG9wIGFsbCBzb3VuZCBpbnN0YW5jZXMgYXR0YWNoZWQgdG8gdGhpcyBncm91cC5cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTdG9wIHBsYXlpbmcgYW55IGFjdGl2ZSBzb3VuZHMuXG4gICAgICB2YXIgc291bmRzID0gc2VsZi5fc291bmRzO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPHNvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBTdG9wIHRoZSBzb3VuZCBpZiBpdCBpcyBjdXJyZW50bHkgcGxheWluZy5cbiAgICAgICAgaWYgKCFzb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHNlbGYuc3RvcChzb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlbW92ZSB0aGUgc291cmNlIG9yIGRpc2Nvbm5lY3QuXG4gICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBTZXQgdGhlIHNvdXJjZSB0byAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmRzW2ldLl9ub2RlKTtcblxuICAgICAgICAgIC8vIFJlbW92ZSBhbnkgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNvdW5kc1tpXS5fZXJyb3JGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzb3VuZHNbaV0uX2xvYWRGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNvdW5kc1tpXS5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAgIC8vIFJlbGVhc2UgdGhlIEF1ZGlvIG9iamVjdCBiYWNrIHRvIHRoZSBwb29sLlxuICAgICAgICAgIEhvd2xlci5fcmVsZWFzZUh0bWw1QXVkaW8oc291bmRzW2ldLl9ub2RlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEVtcHR5IG91dCBhbGwgb2YgdGhlIG5vZGVzLlxuICAgICAgICBkZWxldGUgc291bmRzW2ldLl9ub2RlO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSBhbGwgdGltZXJzIGFyZSBjbGVhcmVkIG91dC5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZHNbaV0uX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIHRoZSByZWZlcmVuY2VzIGluIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgIHZhciBpbmRleCA9IEhvd2xlci5faG93bHMuaW5kZXhPZihzZWxmKTtcbiAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgIEhvd2xlci5faG93bHMuc3BsaWNlKGluZGV4LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVsZXRlIHRoaXMgc291bmQgZnJvbSB0aGUgY2FjaGUgKGlmIG5vIG90aGVyIEhvd2wgaXMgdXNpbmcgaXQpLlxuICAgICAgdmFyIHJlbUNhY2hlID0gdHJ1ZTtcbiAgICAgIGZvciAoaT0wOyBpPEhvd2xlci5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKEhvd2xlci5faG93bHNbaV0uX3NyYyA9PT0gc2VsZi5fc3JjIHx8IHNlbGYuX3NyYy5pbmRleE9mKEhvd2xlci5faG93bHNbaV0uX3NyYykgPj0gMCkge1xuICAgICAgICAgIHJlbUNhY2hlID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNhY2hlICYmIHJlbUNhY2hlKSB7XG4gICAgICAgIGRlbGV0ZSBjYWNoZVtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciBnbG9iYWwgZXJyb3JzLlxuICAgICAgSG93bGVyLm5vQXVkaW8gPSBmYWxzZTtcblxuICAgICAgLy8gQ2xlYXIgb3V0IGBzZWxmYC5cbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZiA9IG51bGw7XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBvbmNlICAoSU5URVJOQUwpIE1hcmtzIGV2ZW50IHRvIGZpcmUgb25seSBvbmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb246IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQsIG9uY2UpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKG9uY2UgPyB7aWQ6IGlkLCBmbjogZm4sIG9uY2U6IG9uY2V9IDoge2lkOiBpZCwgZm46IGZufSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZW1vdmUgYSBjdXN0b20gZXZlbnQuIENhbGwgd2l0aG91dCBwYXJhbWV0ZXJzIHRvIHJlbW92ZSBhbGwgZXZlbnRzLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byByZW1vdmUuIExlYXZlIGVtcHR5IHRvIHJlbW92ZSBhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSByZW1vdmUgZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb2ZmOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gQWxsb3cgcGFzc2luZyBqdXN0IGFuIGV2ZW50IGFuZCBJRC5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gZm47XG4gICAgICAgIGZuID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKGZuIHx8IGlkKSB7XG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgcmVtb3ZlIHRoZSBwYXNzZWQgZnVuY3Rpb24uXG4gICAgICAgIGZvciAoaT0wOyBpPGV2ZW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIHZhciBpc0lkID0gKGlkID09PSBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIGlmIChmbiA9PT0gZXZlbnRzW2ldLmZuICYmIGlzSWQgfHwgIWZuICYmIGlzSWQpIHtcbiAgICAgICAgICAgIGV2ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXZlbnQpIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgdGhpcyB0eXBlLlxuICAgICAgICBzZWxmWydfb24nICsgZXZlbnRdID0gW107XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiBldmVyeSB0eXBlLlxuICAgICAgICB2YXIga2V5cyA9IE9iamVjdC5rZXlzKHNlbGYpO1xuICAgICAgICBmb3IgKGk9MDsgaTxrZXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKChrZXlzW2ldLmluZGV4T2YoJ19vbicpID09PSAwKSAmJiBBcnJheS5pc0FycmF5KHNlbGZba2V5c1tpXV0pKSB7XG4gICAgICAgICAgICBzZWxmW2tleXNbaV1dID0gW107XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQgYW5kIHJlbW92ZSBpdCBvbmNlIGZpcmVkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uY2U6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5vbihldmVudCwgZm4sIGlkLCAxKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEVtaXQgYWxsIGV2ZW50cyBvZiBhIHNwZWNpZmljIHR5cGUgYW5kIHBhc3MgdGhlIHNvdW5kIGlkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFNvdW5kIElELlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbXNnICAgTWVzc2FnZSB0byBnbyB3aXRoIGV2ZW50LlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VtaXQ6IGZ1bmN0aW9uKGV2ZW50LCBpZCwgbXNnKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCBmaXJlIGFsbCBmdW5jdGlvbnMuXG4gICAgICBmb3IgKHZhciBpPWV2ZW50cy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIC8vIE9ubHkgZmlyZSB0aGUgbGlzdGVuZXIgaWYgdGhlIGNvcnJlY3QgSUQgaXMgdXNlZC5cbiAgICAgICAgaWYgKCFldmVudHNbaV0uaWQgfHwgZXZlbnRzW2ldLmlkID09PSBpZCB8fCBldmVudCA9PT0gJ2xvYWQnKSB7XG4gICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbihmbikge1xuICAgICAgICAgICAgZm4uY2FsbCh0aGlzLCBpZCwgbXNnKTtcbiAgICAgICAgICB9LmJpbmQoc2VsZiwgZXZlbnRzW2ldLmZuKSwgMCk7XG5cbiAgICAgICAgICAvLyBJZiB0aGlzIGV2ZW50IHdhcyBzZXR1cCB3aXRoIGBvbmNlYCwgcmVtb3ZlIGl0LlxuICAgICAgICAgIGlmIChldmVudHNbaV0ub25jZSkge1xuICAgICAgICAgICAgc2VsZi5vZmYoZXZlbnQsIGV2ZW50c1tpXS5mbiwgZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGFzcyB0aGUgZXZlbnQgdHlwZSBpbnRvIGxvYWQgcXVldWUgc28gdGhhdCBpdCBjYW4gY29udGludWUgc3RlcHBpbmcuXG4gICAgICBzZWxmLl9sb2FkUXVldWUoZXZlbnQpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUXVldWUgb2YgYWN0aW9ucyBpbml0aWF0ZWQgYmVmb3JlIHRoZSBzb3VuZCBoYXMgbG9hZGVkLlxuICAgICAqIFRoZXNlIHdpbGwgYmUgY2FsbGVkIGluIHNlcXVlbmNlLCB3aXRoIHRoZSBuZXh0IG9ubHkgZmlyaW5nXG4gICAgICogYWZ0ZXIgdGhlIHByZXZpb3VzIGhhcyBmaW5pc2hlZCBleGVjdXRpbmcgKGV2ZW4gaWYgYXN5bmMgbGlrZSBwbGF5KS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9sb2FkUXVldWU6IGZ1bmN0aW9uKGV2ZW50KSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9xdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgIHZhciB0YXNrID0gc2VsZi5fcXVldWVbMF07XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoaXMgdGFzayBpZiBhIG1hdGNoaW5nIGV2ZW50IHdhcyBwYXNzZWQuXG4gICAgICAgIGlmICh0YXNrLmV2ZW50ID09PSBldmVudCkge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHRhc2sgaWYgbm8gZXZlbnQgdHlwZSBpcyBwYXNzZWQuXG4gICAgICAgIGlmICghZXZlbnQpIHtcbiAgICAgICAgICB0YXNrLmFjdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGaXJlZCB3aGVuIHBsYXliYWNrIGVuZHMgYXQgdGhlIGVuZCBvZiB0aGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VuZGVkOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGU7XG5cbiAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBJRSBhbmQgdGhlcmUgd2FzIG5ldHdvcmsgbGF0ZW5jeSB3ZSBtYXkgYmUgY2xpcHBpbmdcbiAgICAgIC8vIGF1ZGlvIGJlZm9yZSBpdCBjb21wbGV0ZXMgcGxheWluZy4gTGV0cyBjaGVjayB0aGUgbm9kZSB0byBtYWtlIHN1cmUgaXRcbiAgICAgIC8vIGJlbGlldmVzIGl0IGhhcyBjb21wbGV0ZWQsIGJlZm9yZSBlbmRpbmcgdGhlIHBsYXliYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUucGF1c2VkICYmICFzb3VuZC5fbm9kZS5lbmRlZCAmJiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA8IHNvdW5kLl9zdG9wKSB7XG4gICAgICAgIHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIDEwMCk7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBTaG91bGQgdGhpcyBzb3VuZCBsb29wP1xuICAgICAgdmFyIGxvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG5cbiAgICAgIC8vIEZpcmUgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgc2VsZi5fZW1pdCgnZW5kJywgc291bmQuX2lkKTtcblxuICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgZm9yIEhUTUw1IEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXN0YXJ0IHRoaXMgdGltZXIgaWYgb24gYSBXZWIgQXVkaW8gbG9vcC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICB2YXIgdGltZW91dCA9ICgoc291bmQuX3N0b3AgLSBzb3VuZC5fc3RhcnQpICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hcmsgdGhlIG5vZGUgYXMgcGF1c2VkLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG5cbiAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcblxuICAgICAgICAvLyBBdHRlbXB0IHRvIGF1dG8tc3VzcGVuZCBBdWRpb0NvbnRleHQgaWYgbm8gc291bmRzIGFyZSBzdGlsbCBwbGF5aW5nLlxuICAgICAgICBIb3dsZXIuX2F1dG9TdXNwZW5kKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFdoZW4gdXNpbmcgYSBzcHJpdGUsIGVuZCB0aGUgdHJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2xlYXIgdGhlIGVuZCB0aW1lciBmb3IgYSBzb3VuZCBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhclRpbWVyOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkXSkge1xuICAgICAgICAvLyBDbGVhciB0aGUgdGltZW91dCBvciByZW1vdmUgdGhlIGVuZGVkIGxpc3RlbmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuX2VuZFRpbWVyc1tpZF0gIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fZW5kVGltZXJzW2lkXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW2lkXSwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGRlbGV0ZSBzZWxmLl9lbmRUaW1lcnNbaWRdO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIHRoZSBzb3VuZCBpZGVudGlmaWVkIGJ5IHRoaXMgSUQsIG9yIHJldHVybiBudWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgU291bmQgSURcbiAgICAgKiBAcmV0dXJuIHtPYmplY3R9ICAgIFNvdW5kIG9iamVjdCBvciBudWxsLlxuICAgICAqL1xuICAgIF9zb3VuZEJ5SWQ6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBmaW5kIHRoZSBvbmUgd2l0aCB0aGlzIElELlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaWQgPT09IHNlbGYuX3NvdW5kc1tpXS5faWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gaW5hY3RpdmUgc291bmQgZnJvbSB0aGUgcG9vbCBvciBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfSBTb3VuZCBwbGF5YmFjayBvYmplY3QuXG4gICAgICovXG4gICAgX2luYWN0aXZlU291bmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBzZWxmLl9kcmFpbigpO1xuXG4gICAgICAvLyBGaW5kIHRoZSBmaXJzdCBpbmFjdGl2ZSBub2RlIHRvIHJlY3ljbGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXS5yZXNldCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGluYWN0aXZlIG5vZGUgd2FzIGZvdW5kLCBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAgcmV0dXJuIG5ldyBTb3VuZChzZWxmKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRHJhaW4gZXhjZXNzIGluYWN0aXZlIHNvdW5kcyBmcm9tIHRoZSBwb29sLlxuICAgICAqL1xuICAgIF9kcmFpbjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgbGltaXQgPSBzZWxmLl9wb29sO1xuICAgICAgdmFyIGNudCA9IDA7XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIElmIHRoZXJlIGFyZSBsZXNzIHNvdW5kcyB0aGFuIHRoZSBtYXggcG9vbCBzaXplLCB3ZSBhcmUgZG9uZS5cbiAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoIDwgbGltaXQpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDb3VudCB0aGUgbnVtYmVyIG9mIGluYWN0aXZlIHNvdW5kcy5cbiAgICAgIGZvciAoaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIGNudCsrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBleGNlc3MgaW5hY3RpdmUgc291bmRzLCBnb2luZyBpbiByZXZlcnNlIG9yZGVyLlxuICAgICAgZm9yIChpPXNlbGYuX3NvdW5kcy5sZW5ndGggLSAxOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgaWYgKGNudCA8PSBsaW1pdCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgYXVkaW8gc291cmNlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzZWxmLl9zb3VuZHNbaV0uX25vZGUpIHtcbiAgICAgICAgICAgIHNlbGYuX3NvdW5kc1tpXS5fbm9kZS5kaXNjb25uZWN0KDApO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFJlbW92ZSBzb3VuZHMgdW50aWwgd2UgaGF2ZSB0aGUgcG9vbCBzaXplLlxuICAgICAgICAgIHNlbGYuX3NvdW5kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY250LS07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFsbCBJRCdzIGZyb20gdGhlIHNvdW5kcyBwb29sLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgT25seSByZXR1cm4gb25lIElEIGlmIG9uZSBpcyBwYXNzZWQuXG4gICAgICogQHJldHVybiB7QXJyYXl9ICAgIEFycmF5IG9mIElEcy5cbiAgICAgKi9cbiAgICBfZ2V0U291bmRJZHM6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHZhciBpZHMgPSBbXTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlkcy5wdXNoKHNlbGYuX3NvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGlkcztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBbaWRdO1xuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBzb3VuZCBiYWNrIGludG8gdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3JlZnJlc2hCdWZmZXI6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBidWZmZXIgc291cmNlIGZvciBwbGF5YmFjay5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSA9IEhvd2xlci5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gY2FjaGVbc2VsZi5fc3JjXTtcblxuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgY29ycmVjdCBub2RlLlxuICAgICAgaWYgKHNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX3Bhbm5lcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fbm9kZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIGxvb3BpbmcgYW5kIHBsYXliYWNrIHJhdGUuXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IHNvdW5kLl9sb29wO1xuICAgICAgaWYgKHNvdW5kLl9sb29wKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcCB8fCAwO1xuICAgICAgfVxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQcmV2ZW50IG1lbW9yeSBsZWFrcyBieSBjbGVhbmluZyB1cCB0aGUgYnVmZmVyIHNvdXJjZSBhZnRlciBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgU291bmQncyBhdWRpbyBub2RlIGNvbnRhaW5pbmcgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYW5CdWZmZXI6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpc0lPUyA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnZlbmRvci5pbmRleE9mKCdBcHBsZScpID49IDA7XG5cbiAgICAgIGlmICghbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmIChIb3dsZXIuX3NjcmF0Y2hCdWZmZXIgJiYgbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2Uub25lbmRlZCA9IG51bGw7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIGlmIChpc0lPUykge1xuICAgICAgICAgIHRyeSB7IG5vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IEhvd2xlci5fc2NyYXRjaEJ1ZmZlcjsgfSBjYXRjaChlKSB7fVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmJ1ZmZlclNvdXJjZSA9IG51bGw7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXQgdGhlIHNvdXJjZSB0byBhIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIEF1ZGlvIG5vZGUgdG8gY2xlYXIuXG4gICAgICovXG4gICAgX2NsZWFyU291bmQ6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBjaGVja0lFID0gL01TSUUgfFRyaWRlbnRcXC8vLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50KTtcbiAgICAgIGlmICghY2hlY2tJRSkge1xuICAgICAgICBub2RlLnNyYyA9ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQSc7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogU2V0dXAgdGhlIHNvdW5kIG9iamVjdCwgd2hpY2ggZWFjaCBub2RlIGF0dGFjaGVkIHRvIGEgSG93bCBncm91cCBpcyBjb250YWluZWQgaW4uXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBob3dsIFRoZSBIb3dsIHBhcmVudCBncm91cC5cbiAgICovXG4gIHZhciBTb3VuZCA9IGZ1bmN0aW9uKGhvd2wpIHtcbiAgICB0aGlzLl9wYXJlbnQgPSBob3dsO1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBTb3VuZC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBTb3VuZCBvYmplY3QuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZGVmYXVsdCBwYXJhbWV0ZXJzLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIHVuaXF1ZSBJRCBmb3IgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIC8vIEFkZCBpdHNlbGYgdG8gdGhlIHBhcmVudCdzIHBvb2wuXG4gICAgICBwYXJlbnQuX3NvdW5kcy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBDcmVhdGUgdGhlIG5ldyBub2RlLlxuICAgICAgc2VsZi5jcmVhdGUoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENyZWF0ZSBhbmQgc2V0dXAgYSBuZXcgc291bmQgb2JqZWN0LCB3aGV0aGVyIEhUTUw1IEF1ZGlvIG9yIFdlYiBBdWRpby5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBjcmVhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcbiAgICAgIHZhciB2b2x1bWUgPSAoSG93bGVyLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBzZWxmLl9wYXJlbnQuX211dGVkKSA/IDAgOiBzZWxmLl92b2x1bWU7XG5cbiAgICAgIGlmIChwYXJlbnQuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIENyZWF0ZSB0aGUgZ2FpbiBub2RlIGZvciBjb250cm9sbGluZyB2b2x1bWUgKHRoZSBzb3VyY2Ugd2lsbCBjb25uZWN0IHRvIHRoaXMpLlxuICAgICAgICBzZWxmLl9ub2RlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzZWxmLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc2VsZi5fbm9kZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLl9ub2RlLmNvbm5lY3QoSG93bGVyLm1hc3RlckdhaW4pO1xuICAgICAgfSBlbHNlIGlmICghSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgLy8gR2V0IGFuIHVubG9ja2VkIEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLlxuICAgICAgICBzZWxmLl9ub2RlID0gSG93bGVyLl9vYnRhaW5IdG1sNUF1ZGlvKCk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciBlcnJvcnMgKGh0dHA6Ly9kZXYudzMub3JnL2h0bWw1L3NwZWMtYXV0aG9yLXZpZXcvc3BlYy5odG1sI21lZGlhZXJyb3IpLlxuICAgICAgICBzZWxmLl9lcnJvckZuID0gc2VsZi5fZXJyb3JMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgJ2NhbnBsYXl0aHJvdWdoJyBldmVudCB0byBsZXQgdXMga25vdyB0aGUgc291bmQgaXMgcmVhZHkuXG4gICAgICAgIHNlbGYuX2xvYWRGbiA9IHNlbGYuX2xvYWRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgdGhlICdlbmRlZCcgZXZlbnQgb24gdGhlIHNvdW5kIHRvIGFjY291bnQgZm9yIGVkZ2UtY2FzZSB3aGVyZVxuICAgICAgICAvLyBhIGZpbml0ZSBzb3VuZCBoYXMgYSBkdXJhdGlvbiBvZiBJbmZpbml0eS5cbiAgICAgICAgc2VsZi5fZW5kRm4gPSBzZWxmLl9lbmRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBTZXR1cCB0aGUgbmV3IGF1ZGlvIG5vZGUuXG4gICAgICAgIHNlbGYuX25vZGUuc3JjID0gcGFyZW50Ll9zcmM7XG4gICAgICAgIHNlbGYuX25vZGUucHJlbG9hZCA9IHBhcmVudC5fcHJlbG9hZCA9PT0gdHJ1ZSA/ICdhdXRvJyA6IHBhcmVudC5fcHJlbG9hZDtcbiAgICAgICAgc2VsZi5fbm9kZS52b2x1bWUgPSB2b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG5cbiAgICAgICAgLy8gQmVnaW4gbG9hZGluZyB0aGUgc291cmNlLlxuICAgICAgICBzZWxmLl9ub2RlLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlc2V0IHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQgdG8gdGhlIG9yaWdpbmFsIHN0YXRlIChmb3IgcmVjeWNsZSkuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgcmVzZXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIG9mIHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9yYXRlU2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgbmV3IElEIHNvIHRoYXQgaXQgaXNuJ3QgY29uZnVzZWQgd2l0aCB0aGUgcHJldmlvdXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZXJyb3IgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2Vycm9yTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBGaXJlIGFuIGVycm9yIGV2ZW50IGFuZCBwYXNzIGJhY2sgdGhlIGNvZGUuXG4gICAgICBzZWxmLl9wYXJlbnQuX2VtaXQoJ2xvYWRlcnJvcicsIHNlbGYuX2lkLCBzZWxmLl9ub2RlLmVycm9yID8gc2VsZi5fbm9kZS5lcnJvci5jb2RlIDogMCk7XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGNhbnBsYXl0aHJvdWdoIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9sb2FkTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgICAgaWYgKE9iamVjdC5rZXlzKHBhcmVudC5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgICAgcGFyZW50Ll9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBhcmVudC5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIHBhcmVudC5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgcGFyZW50Ll9lbWl0KCdsb2FkJyk7XG4gICAgICAgIHBhcmVudC5fbG9hZFF1ZXVlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVuZGVkIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lbmRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBPbmx5IGhhbmRsZSB0aGUgYGVuZGVkYGAgZXZlbnQgaWYgdGhlIGR1cmF0aW9uIGlzIEluZmluaXR5LlxuICAgICAgaWYgKHBhcmVudC5fZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyZW50IGR1cmF0aW9uIHRvIG1hdGNoIHRoZSByZWFsIGF1ZGlvIGR1cmF0aW9uLlxuICAgICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBzcHJpdGUgdGhhdCBjb3JyZXNwb25kcyB0byB0aGUgcmVhbCBkdXJhdGlvbi5cbiAgICAgICAgaWYgKHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICBwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPSBwYXJlbnQuX2R1cmF0aW9uICogMTAwMDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgcmVndWxhciBlbmRlZCBtZXRob2QuXG4gICAgICAgIHBhcmVudC5fZW5kZWQoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lciBzaW5jZSB0aGUgZHVyYXRpb24gaXMgbm93IGNvcnJlY3QuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIHZhciBjYWNoZSA9IHt9O1xuXG4gIC8qKlxuICAgKiBCdWZmZXIgYSBzb3VuZCBmcm9tIFVSTCwgRGF0YSBVUkkgb3IgY2FjaGUgYW5kIGRlY29kZSB0byBhdWRpbyBzb3VyY2UgKFdlYiBBdWRpbyBBUEkpLlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqL1xuICB2YXIgbG9hZEJ1ZmZlciA9IGZ1bmN0aW9uKHNlbGYpIHtcbiAgICB2YXIgdXJsID0gc2VsZi5fc3JjO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhlIGJ1ZmZlciBoYXMgYWxyZWFkeSBiZWVuIGNhY2hlZCBhbmQgdXNlIGl0IGluc3RlYWQuXG4gICAgaWYgKGNhY2hlW3VybF0pIHtcbiAgICAgIC8vIFNldCB0aGUgZHVyYXRpb24gZnJvbSB0aGUgY2FjaGUuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGNhY2hlW3VybF0uZHVyYXRpb247XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdW5kIGludG8gdGhpcyBIb3dsLlxuICAgICAgbG9hZFNvdW5kKHNlbGYpO1xuXG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKC9eZGF0YTpbXjtdKztiYXNlNjQsLy50ZXN0KHVybCkpIHtcbiAgICAgIC8vIERlY29kZSB0aGUgYmFzZTY0IGRhdGEgVVJJIHdpdGhvdXQgWEhSLCBzaW5jZSBzb21lIGJyb3dzZXJzIGRvbid0IHN1cHBvcnQgaXQuXG4gICAgICB2YXIgZGF0YSA9IGF0b2IodXJsLnNwbGl0KCcsJylbMV0pO1xuICAgICAgdmFyIGRhdGFWaWV3ID0gbmV3IFVpbnQ4QXJyYXkoZGF0YS5sZW5ndGgpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGRhdGEubGVuZ3RoOyArK2kpIHtcbiAgICAgICAgZGF0YVZpZXdbaV0gPSBkYXRhLmNoYXJDb2RlQXQoaSk7XG4gICAgICB9XG5cbiAgICAgIGRlY29kZUF1ZGlvRGF0YShkYXRhVmlldy5idWZmZXIsIHNlbGYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb2FkIHRoZSBidWZmZXIgZnJvbSB0aGUgVVJMLlxuICAgICAgdmFyIHhociA9IG5ldyBYTUxIdHRwUmVxdWVzdCgpO1xuICAgICAgeGhyLm9wZW4oc2VsZi5feGhyLm1ldGhvZCwgdXJsLCB0cnVlKTtcbiAgICAgIHhoci53aXRoQ3JlZGVudGlhbHMgPSBzZWxmLl94aHIud2l0aENyZWRlbnRpYWxzO1xuICAgICAgeGhyLnJlc3BvbnNlVHlwZSA9ICdhcnJheWJ1ZmZlcic7XG5cbiAgICAgIC8vIEFwcGx5IGFueSBjdXN0b20gaGVhZGVycyB0byB0aGUgcmVxdWVzdC5cbiAgICAgIGlmIChzZWxmLl94aHIuaGVhZGVycykge1xuICAgICAgICBPYmplY3Qua2V5cyhzZWxmLl94aHIuaGVhZGVycykuZm9yRWFjaChmdW5jdGlvbihrZXkpIHtcbiAgICAgICAgICB4aHIuc2V0UmVxdWVzdEhlYWRlcihrZXksIHNlbGYuX3hoci5oZWFkZXJzW2tleV0pO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgeGhyLm9ubG9hZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBNYWtlIHN1cmUgd2UgZ2V0IGEgc3VjY2Vzc2Z1bCByZXNwb25zZSBiYWNrLlxuICAgICAgICB2YXIgY29kZSA9ICh4aHIuc3RhdHVzICsgJycpWzBdO1xuICAgICAgICBpZiAoY29kZSAhPT0gJzAnICYmIGNvZGUgIT09ICcyJyAmJiBjb2RlICE9PSAnMycpIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRmFpbGVkIGxvYWRpbmcgYXVkaW8gZmlsZSB3aXRoIHN0YXR1czogJyArIHhoci5zdGF0dXMgKyAnLicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGRlY29kZUF1ZGlvRGF0YSh4aHIucmVzcG9uc2UsIHNlbGYpO1xuICAgICAgfTtcbiAgICAgIHhoci5vbmVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIElmIHRoZXJlIGlzIGFuIGVycm9yLCBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgICAgIGRlbGV0ZSBjYWNoZVt1cmxdO1xuICAgICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc2FmZVhoclNlbmQoeGhyKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNlbmQgdGhlIFhIUiByZXF1ZXN0IHdyYXBwZWQgaW4gYSB0cnkvY2F0Y2guXG4gICAqIEBwYXJhbSAge09iamVjdH0geGhyIFhIUiB0byBzZW5kLlxuICAgKi9cbiAgdmFyIHNhZmVYaHJTZW5kID0gZnVuY3Rpb24oeGhyKSB7XG4gICAgdHJ5IHtcbiAgICAgIHhoci5zZW5kKCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgeGhyLm9uZXJyb3IoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIERlY29kZSBhdWRpbyBkYXRhIGZyb20gYW4gYXJyYXkgYnVmZmVyLlxuICAgKiBAcGFyYW0gIHtBcnJheUJ1ZmZlcn0gYXJyYXlidWZmZXIgVGhlIGF1ZGlvIGRhdGEuXG4gICAqIEBwYXJhbSAge0hvd2x9ICAgICAgICBzZWxmXG4gICAqL1xuICB2YXIgZGVjb2RlQXVkaW9EYXRhID0gZnVuY3Rpb24oYXJyYXlidWZmZXIsIHNlbGYpIHtcbiAgICAvLyBGaXJlIGEgbG9hZCBlcnJvciBpZiBzb21ldGhpbmcgYnJva2UuXG4gICAgdmFyIGVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRGVjb2RpbmcgYXVkaW8gZGF0YSBmYWlsZWQuJyk7XG4gICAgfTtcblxuICAgIC8vIExvYWQgdGhlIHNvdW5kIG9uIHN1Y2Nlc3MuXG4gICAgdmFyIHN1Y2Nlc3MgPSBmdW5jdGlvbihidWZmZXIpIHtcbiAgICAgIGlmIChidWZmZXIgJiYgc2VsZi5fc291bmRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY2FjaGVbc2VsZi5fc3JjXSA9IGJ1ZmZlcjtcbiAgICAgICAgbG9hZFNvdW5kKHNlbGYsIGJ1ZmZlcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlcnJvcigpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBEZWNvZGUgdGhlIGJ1ZmZlciBpbnRvIGFuIGF1ZGlvIHNvdXJjZS5cbiAgICBpZiAodHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhLmxlbmd0aCA9PT0gMSkge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIpLnRoZW4oc3VjY2VzcykuY2F0Y2goZXJyb3IpO1xuICAgIH0gZWxzZSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlciwgc3VjY2VzcywgZXJyb3IpO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBTb3VuZCBpcyBub3cgbG9hZGVkLCBzbyBmaW5pc2ggc2V0dGluZyBldmVyeXRoaW5nIHVwIGFuZCBmaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICogQHBhcmFtICB7T2JqZWN0fSBidWZmZXIgVGhlIGRlY29kZWQgYnVmZmVyIHNvdW5kIHNvdXJjZS5cbiAgICovXG4gIHZhciBsb2FkU291bmQgPSBmdW5jdGlvbihzZWxmLCBidWZmZXIpIHtcbiAgICAvLyBTZXQgdGhlIGR1cmF0aW9uLlxuICAgIGlmIChidWZmZXIgJiYgIXNlbGYuX2R1cmF0aW9uKSB7XG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGJ1ZmZlci5kdXJhdGlvbjtcbiAgICB9XG5cbiAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgaWYgKE9iamVjdC5rZXlzKHNlbGYuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICBzZWxmLl9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgc2VsZi5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgfVxuXG4gICAgLy8gRmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkJyk7XG4gICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBhdWRpbyBjb250ZXh0IHdoZW4gYXZhaWxhYmxlLCBvciBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8gbW9kZS5cbiAgICovXG4gIHZhciBzZXR1cEF1ZGlvQ29udGV4dCA9IGZ1bmN0aW9uKCkge1xuICAgIC8vIElmIHdlIGhhdmUgYWxyZWFkeSBkZXRlY3RlZCB0aGF0IFdlYiBBdWRpbyBpc24ndCBzdXBwb3J0ZWQsIGRvbid0IHJ1biB0aGlzIHN0ZXAgYWdhaW4uXG4gICAgaWYgKCFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8gYW5kIHNldHVwIHRoZSBBdWRpb0NvbnRleHQgaWYgd2UgYXJlLlxuICAgIHRyeSB7XG4gICAgICBpZiAodHlwZW9mIEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHdlYmtpdEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyB3ZWJraXRBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBjYXRjaChlKSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBhdWRpbyBjb250ZXh0IGNyZWF0aW9uIHN0aWxsIGZhaWxlZCwgc2V0IHVzaW5nIHdlYiBhdWRpbyB0byBmYWxzZS5cbiAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYSB3ZWJ2aWV3IGlzIGJlaW5nIHVzZWQgb24gaU9TOCBvciBlYXJsaWVyIChyYXRoZXIgdGhhbiB0aGUgYnJvd3NlcikuXG4gICAgLy8gSWYgaXQgaXMsIGRpc2FibGUgV2ViIEF1ZGlvIGFzIGl0IGNhdXNlcyBjcmFzaGluZy5cbiAgICB2YXIgaU9TID0gKC9pUChob25lfG9kfGFkKS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5wbGF0Zm9ybSkpO1xuICAgIHZhciBhcHBWZXJzaW9uID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IuYXBwVmVyc2lvbi5tYXRjaCgvT1MgKFxcZCspXyhcXGQrKV8/KFxcZCspPy8pO1xuICAgIHZhciB2ZXJzaW9uID0gYXBwVmVyc2lvbiA/IHBhcnNlSW50KGFwcFZlcnNpb25bMV0sIDEwKSA6IG51bGw7XG4gICAgaWYgKGlPUyAmJiB2ZXJzaW9uICYmIHZlcnNpb24gPCA5KSB7XG4gICAgICB2YXIgc2FmYXJpID0gL3NhZmFyaS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQudG9Mb3dlckNhc2UoKSk7XG4gICAgICBpZiAoSG93bGVyLl9uYXZpZ2F0b3IgJiYgIXNhZmFyaSkge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSBhbmQgZXhwb3NlIHRoZSBtYXN0ZXIgR2Fpbk5vZGUgd2hlbiB1c2luZyBXZWIgQXVkaW8gKHVzZWZ1bCBmb3IgcGx1Z2lucyBvciBhZHZhbmNlZCB1c2FnZSkuXG4gICAgaWYgKEhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICBIb3dsZXIubWFzdGVyR2FpbiA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoSG93bGVyLl9tdXRlZCA/IDAgOiBIb3dsZXIuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5jb25uZWN0KEhvd2xlci5jdHguZGVzdGluYXRpb24pO1xuICAgIH1cblxuICAgIC8vIFJlLXJ1biB0aGUgc2V0dXAgb24gSG93bGVyLlxuICAgIEhvd2xlci5fc2V0dXAoKTtcbiAgfTtcblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQU1EIChBc3luY2hyb25vdXMgTW9kdWxlIERlZmluaXRpb24pIGxpYnJhcmllcyBzdWNoIGFzIHJlcXVpcmUuanMuXG4gIGlmICh0eXBlb2YgZGVmaW5lID09PSAnZnVuY3Rpb24nICYmIGRlZmluZS5hbWQpIHtcbiAgICBkZWZpbmUoW10sIGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgSG93bGVyOiBIb3dsZXIsXG4gICAgICAgIEhvd2w6IEhvd2xcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQ29tbW9uSlMgbGlicmFyaWVzIHN1Y2ggYXMgYnJvd3NlcmlmeS5cbiAgaWYgKHR5cGVvZiBleHBvcnRzICE9PSAndW5kZWZpbmVkJykge1xuICAgIGV4cG9ydHMuSG93bGVyID0gSG93bGVyO1xuICAgIGV4cG9ydHMuSG93bCA9IEhvd2w7XG4gIH1cblxuICAvLyBBZGQgdG8gZ2xvYmFsIGluIE5vZGUuanMgKGZvciB0ZXN0aW5nLCBldGMpLlxuICBpZiAodHlwZW9mIGdsb2JhbCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBnbG9iYWwuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIGdsb2JhbC5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZ2xvYmFsLkhvd2wgPSBIb3dsO1xuICAgIGdsb2JhbC5Tb3VuZCA9IFNvdW5kO1xuICB9IGVsc2UgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnKSB7ICAvLyBEZWZpbmUgZ2xvYmFsbHkgaW4gY2FzZSBBTUQgaXMgbm90IGF2YWlsYWJsZSBvciB1bnVzZWQuXG4gICAgd2luZG93Lkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICB3aW5kb3cuSG93bGVyID0gSG93bGVyO1xuICAgIHdpbmRvdy5Ib3dsID0gSG93bDtcbiAgICB3aW5kb3cuU291bmQgPSBTb3VuZDtcbiAgfVxufSkoKTtcblxuXG4vKiFcbiAqICBTcGF0aWFsIFBsdWdpbiAtIEFkZHMgc3VwcG9ydCBmb3Igc3RlcmVvIGFuZCAzRCBhdWRpbyB3aGVyZSBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkLlxuICogIFxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLy8gU2V0dXAgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9wb3MgPSBbMCwgMCwgMF07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX29yaWVudGF0aW9uID0gWzAsIDAsIC0xLCAwLCAxLCAwXTtcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEhlbHBlciBtZXRob2QgdG8gdXBkYXRlIHRoZSBzdGVyZW8gcGFubmluZyBwb3NpdGlvbiBvZiBhbGwgY3VycmVudCBIb3dscy5cbiAgICogRnV0dXJlIEhvd2xzIHdpbGwgbm90IHVzZSB0aGlzIHZhbHVlIHVubGVzcyBleHBsaWNpdGx5IHNldC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHJldHVybiB7SG93bGVyL051bWJlcn0gICAgIFNlbGYgb3IgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHVwZGF0ZSB0aGVpciBzdGVyZW8gcGFubmluZy5cbiAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgIHNlbGYuX2hvd2xzW2ldLnN0ZXJlbyhwYW4pO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIgaW4gM0QgY2FydGVzaWFuIHNwYWNlLiBTb3VuZHMgdXNpbmdcbiAgICogM0QgcG9zaXRpb24gd2lsbCBiZSByZWxhdGl2ZSB0byB0aGUgbGlzdGVuZXIncyBwb3NpdGlvbi5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4IFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5IFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6IFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgIFNlbGYgb3IgY3VycmVudCBsaXN0ZW5lciBwb3NpdGlvbi5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMl0gOiB6O1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWS5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblouc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldFBvc2l0aW9uKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gc3BhY2UuXG4gICAqIEEgZnJvbnQgYW5kIHVwIHZlY3RvciBtdXN0IGJlIHByb3ZpZGVkLiBUaGUgZnJvbnQgaXMgdGhlIGRpcmVjdGlvbiB0aGVcbiAgICogZmFjZSBvZiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcsIGFuZCB1cCBpcyB0aGUgZGlyZWN0aW9uIHRoZSB0b3Agb2YgdGhlXG4gICAqIGxpc3RlbmVyIGlzIHBvaW50aW5nLiBUaHVzLCB0aGVzZSB2YWx1ZXMgYXJlIGV4cGVjdGVkIHRvIGJlIGF0IHJpZ2h0IGFuZ2xlc1xuICAgKiBmcm9tIGVhY2ggb3RoZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geFVwIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHlVcCBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6VXAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBvcmllbnRhdGlvbiB2ZWN0b3JzLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHZhciBvciA9IHNlbGYuX29yaWVudGF0aW9uO1xuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IG9yWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBvclsyXSA6IHo7XG4gICAgeFVwID0gKHR5cGVvZiB4VXAgIT09ICdudW1iZXInKSA/IG9yWzNdIDogeFVwO1xuICAgIHlVcCA9ICh0eXBlb2YgeVVwICE9PSAnbnVtYmVyJykgPyBvcls0XSA6IHlVcDtcbiAgICB6VXAgPSAodHlwZW9mIHpVcCAhPT0gJ251bWJlcicpID8gb3JbNV0gOiB6VXA7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6LCB4VXAsIHlVcCwgelVwXTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFguc2V0VGFyZ2V0QXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRZLnNldFRhcmdldEF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWi5zZXRUYXJnZXRBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBYLnNldFRhcmdldEF0VGltZSh4VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWS5zZXRUYXJnZXRBdFRpbWUoeVVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFouc2V0VGFyZ2V0QXRUaW1lKHpVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gb3I7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge0hvd2x9XG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IG8ub3JpZW50YXRpb24gfHwgWzEsIDAsIDBdO1xuICAgICAgc2VsZi5fc3RlcmVvID0gby5zdGVyZW8gfHwgbnVsbDtcbiAgICAgIHNlbGYuX3BvcyA9IG8ucG9zIHx8IG51bGw7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogMCxcbiAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiAnaW52ZXJzZScsXG4gICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogMTAwMDAsXG4gICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogJ0hSVEYnLFxuICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IDEsXG4gICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogMVxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25zdGVyZW8gPSBvLm9uc3RlcmVvID8gW3tmbjogby5vbnN0ZXJlb31dIDogW107XG4gICAgICBzZWxmLl9vbnBvcyA9IG8ub25wb3MgPyBbe2ZuOiBvLm9ucG9zfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ub3JpZW50YXRpb24gPSBvLm9ub3JpZW50YXRpb24gPyBbe2ZuOiBvLm9ub3JpZW50YXRpb259XSA6IFtdO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMsIG8pO1xuICAgIH07XG4gIH0pKEhvd2wucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBzdGVyZW8gcGFubmluZyBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGFsbCBpbiB0aGUgZ3JvdXAuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuICBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBzdGVyZW8gcGFuIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdzdGVyZW8nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RlcmVvKHBhbiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZm9yIFBhbm5lclN0ZXJlb05vZGUgc3VwcG9ydCBhbmQgZmFsbGJhY2sgdG8gUGFubmVyTm9kZSBpZiBpdCBkb2Vzbid0IGV4aXN0LlxuICAgIHZhciBwYW5uZXJUeXBlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lciA9PT0gJ3VuZGVmaW5lZCcpID8gJ3NwYXRpYWwnIDogJ3N0ZXJlbyc7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fc3RlcmVvID0gcGFuO1xuICAgICAgICBzZWxmLl9wb3MgPSBbcGFuLCAwLCAwXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9zdGVyZW87XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzdHJlbyBwYW5uaW5nIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3BhbiwgMCwgMF07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIElmIHdlIGFyZSBmYWxsaW5nIGJhY2ssIG1ha2Ugc3VyZSB0aGUgcGFubmluZ01vZGVsIGlzIGVxdWFscG93ZXIuXG4gICAgICAgICAgICBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgPSAnZXF1YWxwb3dlcic7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCAhc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsIHBhbm5lclR5cGUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAocGFubmVyVHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHBhbiwgMCwgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnc3RlcmVvJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3N0ZXJlbztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSAzRCBzcGF0aWFsIHBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgZ3JvdXAgcmVsYXRpdmUgdG8gdGhlIGdsb2JhbCBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIHBvc2l0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBvc2l0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdwb3MnLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYucG9zKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyAwIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyAtMC41IDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIHBvc2l0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCBzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgncG9zJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3BvcztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGF1ZGlvIHNvdXJjZSBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIGNvb3JkaW5hdGVcbiAgICogc3BhY2UuIERlcGVuZGluZyBvbiBob3cgZGlyZWN0aW9uIHRoZSBzb3VuZCBpcywgYmFzZWQgb24gdGhlIGBjb25lYCBhdHRyaWJ1dGVzLFxuICAgKiBhIHNvdW5kIHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgbGlzdGVuZXIgY2FuIGJlIHF1aWV0IG9yIHNpbGVudC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIG9yaWVudGF0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugb3JpZW50YXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ29yaWVudGF0aW9uJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLm9yaWVudGF0aW9uKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMl0gOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fb3JpZW50YXRpb247XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIG9yaWVudGF0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnb3JpZW50YXRpb24nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fb3JpZW50YXRpb247XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcGFubmVyIG5vZGUncyBhdHRyaWJ1dGVzIGZvciBhIHNvdW5kIG9yIGdyb3VwIG9mIHNvdW5kcy5cbiAgICogVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbCB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAqICAgcGFubmVyQXR0cigpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIobykgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICogICBwYW5uZXJBdHRyKG8sIGlkKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICpcbiAgICogICBBdHRyaWJ1dGVzOlxuICAgKiAgICAgY29uZUlubmVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBpbnNpZGUgb2Ygd2hpY2ggdGhlcmUgd2lsbCBiZSBubyB2b2x1bWUgcmVkdWN0aW9uLlxuICAgKiAgICAgY29uZU91dGVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBvdXRzaWRlIG9mIHdoaWNoIHRoZSB2b2x1bWUgd2lsbCBiZSByZWR1Y2VkIHRvIGEgY29uc3RhbnQgdmFsdWUgb2YgYGNvbmVPdXRlckdhaW5gLlxuICAgKiAgICAgY29uZU91dGVyR2FpbiAtICgwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIHRoZSBnYWluIG91dHNpZGUgb2YgdGhlXG4gICAqICAgICAgICAgICAgICAgICAgICAgYGNvbmVPdXRlckFuZ2xlYC4gSXQgaXMgYSBsaW5lYXIgdmFsdWUgaW4gdGhlIHJhbmdlIGBbMCwgMV1gLlxuICAgKiAgICAgZGlzdGFuY2VNb2RlbCAtICgnaW52ZXJzZScgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyBhbGdvcml0aG0gdXNlZCB0byByZWR1Y2Ugdm9sdW1lIGFzIGF1ZGlvIG1vdmVzIGF3YXkgZnJvbVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGxpc3RlbmVyLiBDYW4gYmUgYGxpbmVhcmAsIGBpbnZlcnNlYCBvciBgZXhwb25lbnRpYWwuXG4gICAqICAgICBtYXhEaXN0YW5jZSAtICgxMDAwMCBieSBkZWZhdWx0KSBUaGUgbWF4aW11bSBkaXN0YW5jZSBiZXR3ZWVuIHNvdXJjZSBhbmQgbGlzdGVuZXIsIGFmdGVyIHdoaWNoIHRoZSB2b2x1bWVcbiAgICogICAgICAgICAgICAgICAgICAgd2lsbCBub3QgYmUgcmVkdWNlZCBhbnkgZnVydGhlci5cbiAgICogICAgIHJlZkRpc3RhbmNlIC0gKDEgYnkgZGVmYXVsdCkgQSByZWZlcmVuY2UgZGlzdGFuY2UgZm9yIHJlZHVjaW5nIHZvbHVtZSBhcyBzb3VyY2UgbW92ZXMgZnVydGhlciBmcm9tIHRoZSBsaXN0ZW5lci5cbiAgICogICAgICAgICAgICAgICAgICAgVGhpcyBpcyBzaW1wbHkgYSB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGhhcyBhIGRpZmZlcmVudCBlZmZlY3QgZGVwZW5kaW5nIG9uIHdoaWNoIG1vZGVsXG4gICAqICAgICAgICAgICAgICAgICAgIGlzIHVzZWQgYW5kIHRoZSBzY2FsZSBvZiB5b3VyIGNvb3JkaW5hdGVzLiBHZW5lcmFsbHksIHZvbHVtZSB3aWxsIGJlIGVxdWFsIHRvIDEgYXQgdGhpcyBkaXN0YW5jZS5cbiAgICogICAgIHJvbGxvZmZGYWN0b3IgLSAoMSBieSBkZWZhdWx0KSBIb3cgcXVpY2tseSB0aGUgdm9sdW1lIHJlZHVjZXMgYXMgc291cmNlIG1vdmVzIGZyb20gbGlzdGVuZXIuIFRoaXMgaXMgc2ltcGx5IGFcbiAgICogICAgICAgICAgICAgICAgICAgICB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGNhbiBiZSBpbiB0aGUgcmFuZ2Ugb2YgYFswLCAxXWAgd2l0aCBgbGluZWFyYCBhbmQgYFswLCBcdTIyMUVdYFxuICAgKiAgICAgICAgICAgICAgICAgICAgIHdpdGggYGludmVyc2VgIGFuZCBgZXhwb25lbnRpYWxgLlxuICAgKiAgICAgcGFubmluZ01vZGVsIC0gKCdIUlRGJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIHdoaWNoIHNwYXRpYWxpemF0aW9uIGFsZ29yaXRobSBpcyB1c2VkIHRvIHBvc2l0aW9uIGF1ZGlvLlxuICAgKiAgICAgICAgICAgICAgICAgICAgIENhbiBiZSBgSFJURmAgb3IgYGVxdWFscG93ZXJgLlxuICAgKlxuICAgKiBAcmV0dXJuIHtIb3dsL09iamVjdH0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgcGFubmVyIGF0dHJpYnV0ZXMuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wYW5uZXJBdHRyID0gZnVuY3Rpb24oKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgIHZhciBvLCBpZCwgc291bmQ7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICByZXR1cm4gc2VsZi5fcGFubmVyQXR0cjtcbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdvYmplY3QnKSB7XG4gICAgICAgIG8gPSBhcmdzWzBdO1xuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdSdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIGlmICghby5wYW5uZXJBdHRyKSB7XG4gICAgICAgICAgICBvLnBhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiBvLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogby5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyR2Fpbjogby5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiBvLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICAgIG1heERpc3RhbmNlOiBvLm1heERpc3RhbmNlLFxuICAgICAgICAgICAgICByZWZEaXN0YW5jZTogby5yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcm9sbG9mZkZhY3Rvcjogby5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgICBwYW5uaW5nTW9kZWw6IG8ucGFubmluZ01vZGVsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgOiBzZWxmLl9jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSA6IHNlbGYuX2NvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluIDogc2VsZi5fY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCA6IHNlbGYuX2Rpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgOiBzZWxmLl9tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSA6IHNlbGYuX3JlZkRpc3RhbmNlLFxuICAgICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yIDogc2VsZi5fcm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA6IHNlbGYuX3Bhbm5pbmdNb2RlbFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9wYW5uZXJBdHRyIDogc2VsZi5fcGFubmVyQXR0cjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICBvID0gYXJnc1swXTtcbiAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0aGUgdmFsdWVzIG9mIHRoZSBzcGVjaWZpZWQgc291bmRzLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIC8vIE1lcmdlIHRoZSBuZXcgdmFsdWVzIGludG8gdGhlIHNvdW5kLlxuICAgICAgICB2YXIgcGEgPSBzb3VuZC5fcGFubmVyQXR0cjtcbiAgICAgICAgcGEgPSB7XG4gICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiBwYS5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IHBhLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogcGEuY29uZU91dGVyR2FpbixcbiAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6IHBhLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiBwYS5tYXhEaXN0YW5jZSxcbiAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IHBhLnJlZkRpc3RhbmNlLFxuICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogcGEucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6IHBhLnBhbm5pbmdNb2RlbFxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBpZiBvbmUgZG9lc24ndCBhbHJlYWR5IGV4aXN0LlxuICAgICAgICB2YXIgcGFubmVyID0gc291bmQuX3Bhbm5lcjtcbiAgICAgICAgaWYgKCFwYW5uZXIpIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUuXG4gICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgcGFubmVyID0gc291bmQuX3Bhbm5lclxuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYW5uZXIgdmFsdWVzIG9yIGNyZWF0ZSBhIG5ldyBwYW5uZXIgaWYgbm9uZSBleGlzdHMuXG4gICAgICAgIHBhbm5lci5jb25lSW5uZXJBbmdsZSA9IHBhLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyQW5nbGUgPSBwYS5jb25lT3V0ZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckdhaW4gPSBwYS5jb25lT3V0ZXJHYWluO1xuICAgICAgICBwYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHBhLmRpc3RhbmNlTW9kZWw7XG4gICAgICAgIHBhbm5lci5tYXhEaXN0YW5jZSA9IHBhLm1heERpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucmVmRGlzdGFuY2UgPSBwYS5yZWZEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBwYS5yb2xsb2ZmRmFjdG9yO1xuICAgICAgICBwYW5uZXIucGFubmluZ01vZGVsID0gcGEucGFubmluZ01vZGVsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIFNvdW5kIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBTb3VuZCBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSBTb3VuZCdzIGluaXQgZnVuY3Rpb24uXG4gICAgICBfc3VwZXIuY2FsbCh0aGlzKTtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH1cbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIE92ZXJyaWRlIHRoZSBTb3VuZC5yZXNldCBtZXRob2QgdG8gY2xlYW4gdXAgcHJvcGVydGllcyBmcm9tIHRoZSBzcGF0aWFsIHBsdWdpbi5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBTb3VuZCByZXNldCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLnJlc2V0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBzcGF0aWFsIHBsdWdpbiBwcm9wZXJ0aWVzIG9uIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcGFubmVyKSB7XG4gICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIHBhbm5lci5cbiAgICAgICAgc2VsZi5fcGFubmVyLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIHNlbGYuX3Bhbm5lciA9IHVuZGVmaW5lZDtcbiAgICAgICAgcGFyZW50Ll9yZWZyZXNoQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wbGV0ZSByZXNldHRpbmcgb2YgdGhlIHNvdW5kLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMpO1xuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5yZXNldCk7XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgYW5kIHNhdmUgaXQgb24gdGhlIHNvdW5kLlxuICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgU3BlY2lmaWMgc291bmQgdG8gc2V0dXAgcGFubmluZyBvbi5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHR5cGUgVHlwZSBvZiBwYW5uZXIgdG8gY3JlYXRlOiAnc3RlcmVvJyBvciAnc3BhdGlhbCcuXG4gICAqL1xuICB2YXIgc2V0dXBQYW5uZXIgPSBmdW5jdGlvbihzb3VuZCwgdHlwZSkge1xuICAgIHR5cGUgPSB0eXBlIHx8ICdzcGF0aWFsJztcblxuICAgIC8vIENyZWF0ZSB0aGUgbmV3IHBhbm5lciBub2RlLlxuICAgIGlmICh0eXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVBhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lSW5uZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJHYWluID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyR2FpbjtcbiAgICAgIHNvdW5kLl9wYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWw7XG4gICAgICBzb3VuZC5fcGFubmVyLm1heERpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIubWF4RGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJlZkRpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIucmVmRGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBzb3VuZC5fcGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW5uaW5nTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWw7XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHNvdW5kLl9wb3NbMF0sIHNvdW5kLl9wb3NbMV0sIHNvdW5kLl9wb3NbMl0pO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbihzb3VuZC5fb3JpZW50YXRpb25bMF0sIHNvdW5kLl9vcmllbnRhdGlvblsxXSwgc291bmQuX29yaWVudGF0aW9uWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fc3RlcmVvLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICB9XG5cbiAgICBzb3VuZC5fcGFubmVyLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuXG4gICAgLy8gVXBkYXRlIHRoZSBjb25uZWN0aW9ucy5cbiAgICBpZiAoIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgIHNvdW5kLl9wYXJlbnQucGF1c2Uoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgfVxuICB9O1xufSkoKTtcbiIsICJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvLmpzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL2h1ZC5qcyc7XG5pbXBvcnQge1xuICBFTEVNRU5UX0JZX1NZTUJPTCxcbiAgU0VDVE9SUyxcbiAgZXZhbHVhdGVNb3ZlLFxuICBnZXRFbGVtZW50QXQsXG59IGZyb20gJy4vcGVyaW9kaWNEYXRhLmpzJztcbmltcG9ydCB7XG4gIGhhcHRpY1B1bHNlLFxuICBsb2FkUHJvZ3Jlc3MsXG4gIHJlZ2lzdGVyQXV0b1NhdmUsXG4gIHNhdmVQcm9ncmVzcyxcbn0gZnJvbSAnLi9wbGF0Zm9ybS5qcyc7XG5pbXBvcnQgeyB3YXJtdXBTaGFkZXJzIH0gZnJvbSAnLi9zaGFkZXJXYXJtdXAuanMnO1xuaW1wb3J0IHR5cGUge1xuICBHYW1lSGFuZGxlLFxuICBHYW1lU25hcHNob3QsXG4gIEdyaWREaXIsXG4gIFBlcnNpc3RlbnRQcm9ncmVzcyxcbiAgU2NyZWVuU3RhdGUsXG59IGZyb20gJy4vdHlwZXMuanMnO1xuaW1wb3J0IHsgUGVyaW9kaWNXb3JsZCB9IGZyb20gJy4vd29ybGQuanMnO1xuXG5jb25zdCBNQVhfU0hJRUxEID0gMTAwO1xuY29uc3QgU0hJRUxEX0JVUlNUX0RVUkFUSU9OID0gNC41O1xuY29uc3QgU0hJRUxEX0JVUlNUX0NPT0xET1dOID0gMTAuMDtcbmNvbnN0IElTT1RPUEVfRlVTRV9TRUNPTkRTID0gMi42O1xuY29uc3QgSVNPVE9QRV9SRVNQQVdOX1NFQ09ORFMgPSA2LjA7XG5jb25zdCBNT1ZFX0NPT0xET1dOID0gMC4xNjtcblxuY2xhc3MgUGVyaW9kaWNQZWFrR2FtZSB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSB3b3JsZDogUGVyaW9kaWNXb3JsZDtcbiAgcHJpdmF0ZSBodWQ6IEh1ZENvbnRyb2xsZXI7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcblxuICBwcml2YXRlIHByb2dyZXNzOiBQZXJzaXN0ZW50UHJvZ3Jlc3MgPSB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBoaWdoU2NvcmU6IDAsXG4gICAgaGlnaGVzdFNlY3RvcjogMCxcbiAgICBtdXRlZDogZmFsc2UsXG4gIH07XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByZWFkeSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgc2VjdG9ySW5kZXggPSAwO1xuICBwcml2YXRlIGN1cnJlbnRTeW1ib2wgPSAnUmInO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzaGllbGQgPSBNQVhfU0hJRUxEO1xuICBwcml2YXRlIGNyeXN0YWxzQ29sbGVjdGVkID0gMDtcbiAgcHJpdmF0ZSBjcnlzdGFsc1RvdGFsID0gNDtcbiAgcHJpdmF0ZSBzcGVjdHJvbWV0ZXJMZXZlbCA9IDA7XG4gIHByaXZhdGUgdG90YWxNb3ZlcyA9IDA7XG4gIHByaXZhdGUgbGVnYWxNb3ZlcyA9IDA7XG5cbiAgcHJpdmF0ZSBzaGllbGRCdXJzdFJlbWFpbmluZyA9IDA7XG4gIHByaXZhdGUgc2hpZWxkQnVyc3RDb29sZG93biA9IDA7XG4gIHByaXZhdGUgbW92ZUNvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBnYW1lcGFkQ29vbGRvd24gPSAwO1xuXG4gIC8vIFBvaW50ZXIgY2xpY2sgLyBzd2lwZSB0cmFja2luZ1xuICBwcml2YXRlIHBvaW50ZXJEb3duUG9zOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0aW1lciA9IG5ldyBUSFJFRS5UaW1lcigpO1xuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKSA9PiB2b2lkID0gKCkgPT4ge307XG5cbiAgcHVibGljIHJlYWRvbmx5IGhhbmRsZTogR2FtZUhhbmRsZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMud29ybGQgPSBuZXcgUGVyaW9kaWNXb3JsZCh0aGlzLmNhbnZhcyk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIoZmFsc2UpO1xuXG4gICAgdGhpcy5odWQgPSBuZXcgSHVkQ29udHJvbGxlcih7XG4gICAgICBvblN0YXJ0OiAoaWR4KSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICB0aGlzLnN0YXJ0U2VjdG9yKGlkeCwgdHJ1ZSk7XG4gICAgICB9LFxuICAgICAgb25OZXh0U2VjdG9yOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICBjb25zdCBuZXh0ID0gdGhpcy5zZWN0b3JJbmRleCArIDE7XG4gICAgICAgIGlmIChuZXh0ID49IFNFQ1RPUlMubGVuZ3RoKSB7XG4gICAgICAgICAgdGhpcy5zdGFydFNlY3RvcigwLCB0cnVlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0U2VjdG9yKG5leHQsIGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIG9uUmVwbGF5U2VjdG9yOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICB0aGlzLnN0YXJ0U2VjdG9yKHRoaXMuc2VjdG9ySW5kZXgsIGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBvblJldHVyblRpdGxlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgICAgICB0aGlzLndvcmxkLnNldFRpdGxlT3JiaXRNb2RlKHRydWUpO1xuICAgICAgICB0aGlzLmh1ZC5zZXRTY3JlZW4oJ3RpdGxlJyk7XG4gICAgICAgIHRoaXMuc3luY1NuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgb25TaGllbGRCdXJzdDogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMudHJpZ2dlclNoaWVsZEJ1cnN0KCk7XG4gICAgICB9LFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5wcm9ncmVzcy5tdXRlZCA9IG11dGVkO1xuICAgICAgICB0aGlzLmh1ZC5zZXRNdXRlVmlzdWFsKG11dGVkKTtcbiAgICAgICAgdm9pZCBzYXZlUHJvZ3Jlc3ModGhpcy5wcm9ncmVzcyk7XG4gICAgICB9LFxuICAgICAgb25Ub2dnbGVIZWxwOiAob3BlbikgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICAgIHRoaXMucGF1c2VkID0gb3BlbjtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLmhhbmRsZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLmJ1aWxkU25hcHNob3QoKSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4gdGhpcy5zaW1TdGVwKHNlY29uZHMpLFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0OiAoaWR4PzogbnVtYmVyKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhcnRTZWN0b3IoaWR4ID8/IDAsIHRydWUpO1xuICAgICAgfSxcbiAgICAgIG1vdmU6IChkaXI6IEdyaWREaXIpID0+IHRoaXMudHJ5TW92ZURpcihkaXIpLFxuICAgICAgdHJpZ2dlclNoaWVsZDogKCkgPT4gdGhpcy50cmlnZ2VyU2hpZWxkQnVyc3QoKSxcbiAgICAgIG1vdmVUb1RpbGU6IChzeW1ib2w6IHN0cmluZykgPT4gdGhpcy50cnlNb3ZlVG9TeW1ib2woc3ltYm9sKSxcbiAgICB9O1xuICAgIHdpbmRvdy5nYW1lID0gdGhpcy5oYW5kbGU7XG5cbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcbiAgICB2b2lkIHRoaXMuYm9vdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIC8vIFdhaXQgZm9yIGZvbnRzICYgbG9hZCAzRCBtb2RlbHMgKyBzYXZlZCBwcm9ncmVzcyBjb25jdXJyZW50bHlcbiAgICBjb25zdCBbc2F2ZWRdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgbG9hZFByb2dyZXNzKCksXG4gICAgICB0aGlzLndvcmxkLmxvYWRBc3NldHMoKSxcbiAgICAgIGRvY3VtZW50LmZvbnRzPy5yZWFkeS5jYXRjaCgoKSA9PiB7fSksXG4gICAgXSk7XG5cbiAgICB0aGlzLnByb2dyZXNzID0gc2F2ZWQ7XG4gICAgdGhpcy5hdWRpby5zZXRNdXRlZCh0aGlzLnByb2dyZXNzLm11dGVkKTtcbiAgICB0aGlzLmh1ZC5zZXRNdXRlVmlzdWFsKHRoaXMucHJvZ3Jlc3MubXV0ZWQpO1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5wcm9ncmVzcyk7XG5cbiAgICAvLyBTdGFnZSBTZWN0b3IgMSBiZWhpbmQgdGhlIGxpdmUgdGl0bGUgc2NyZWVuXG4gICAgdGhpcy5zZXR1cFNlY3RvclN0YXRlKDAsIHRydWUpO1xuICAgIHRoaXMud29ybGQuc2V0VGl0bGVPcmJpdE1vZGUodHJ1ZSk7XG4gICAgdGhpcy53b3JsZC51cGRhdGUoMC4wMTYsIHRoaXMuY3VycmVudFN5bWJvbCwgZmFsc2UpO1xuXG4gICAgLy8gQXN5bmMgV2ViR0wyIHNoYWRlciB3YXJtLXVwIGJlZm9yZSBlbmFibGluZyBTdGFydCBDVEFcbiAgICBhd2FpdCB3YXJtdXBTaGFkZXJzKHtcbiAgICAgIHJlbmRlcmVyOiB0aGlzLndvcmxkLnJlbmRlcmVyLFxuICAgICAgc2NlbmU6IHRoaXMud29ybGQuc2NlbmUsXG4gICAgICBjYW1lcmE6IHRoaXMud29ybGQuY2FtZXJhLFxuICAgICAgdGV4dHVyZXM6IHRoaXMud29ybGQuZ2V0V2FybXVwVGV4dHVyZXMoKSxcbiAgICB9KTtcblxuICAgIHRoaXMucmVhZHkgPSB0cnVlO1xuICAgIHRoaXMuaHVkLnNldFJlYWR5KCk7XG4gICAgdGhpcy5zeW5jU25hcHNob3QoKTtcblxuICAgIHRoaXMudGltZXIucmVzZXQoKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwU2VjdG9yU3RhdGUoaW5kZXg6IG51bWJlciwgcmVzZXRTY29yZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2VjdG9ySW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihTRUNUT1JTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgY29uc3Qgc2VjID0gU0VDVE9SU1t0aGlzLnNlY3RvckluZGV4XTtcbiAgICBpZiAocmVzZXRTY29yZSkge1xuICAgICAgdGhpcy5zY29yZSA9IDA7XG4gICAgICB0aGlzLnNwZWN0cm9tZXRlckxldmVsID0gaW5kZXggPj0gMiA/IDEgOiAwO1xuICAgIH1cbiAgICB0aGlzLnNoaWVsZCA9IE1BWF9TSElFTEQ7XG4gICAgdGhpcy5jcnlzdGFsc0NvbGxlY3RlZCA9IDA7XG4gICAgdGhpcy5jcnlzdGFsc1RvdGFsID0gc2VjLmNyeXN0YWxzLmxlbmd0aDtcbiAgICB0aGlzLnRvdGFsTW92ZXMgPSAwO1xuICAgIHRoaXMubGVnYWxNb3ZlcyA9IDA7XG4gICAgdGhpcy5zaGllbGRCdXJzdFJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5zaGllbGRCdXJzdENvb2xkb3duID0gMDtcbiAgICB0aGlzLm1vdmVDb29sZG93biA9IDA7XG4gICAgdGhpcy5jdXJyZW50U3ltYm9sID0gc2VjLnN0YXJ0U3ltYm9sO1xuXG4gICAgdGhpcy53b3JsZC5jb25maWd1cmVTZWN0b3IoXG4gICAgICBzZWMudHJlbmQsXG4gICAgICBzZWMuZGlyZWN0aW9uLFxuICAgICAgc2VjLmNyeXN0YWxzLFxuICAgICAgc2VjLmlzb3RvcGVzLFxuICAgICAgc2VjLnVwZ3JhZGVUaWxlLFxuICAgICAgdGhpcy5zY3JlZW4gPT09ICd0aXRsZSdcbiAgICApO1xuICAgIHRoaXMud29ybGQucGxhY2VSb3Zlckluc3RhbnQodGhpcy5jdXJyZW50U3ltYm9sKTtcbiAgICB0aGlzLndvcmxkLnJlZnJlc2hTcGVjdHJvbWV0ZXJCZWFjb25zKFxuICAgICAgdGhpcy5jdXJyZW50U3ltYm9sLFxuICAgICAgdGhpcy5zcGVjdHJvbWV0ZXJMZXZlbCxcbiAgICAgIGZhbHNlXG4gICAgKTtcbiAgICB0aGlzLnN5bmNTbmFwc2hvdCgpO1xuICAgIGNvbnN0IGVsID0gRUxFTUVOVF9CWV9TWU1CT0wuZ2V0KHRoaXMuY3VycmVudFN5bWJvbCk7XG4gICAgaWYgKGVsKSB7XG4gICAgICB0aGlzLmh1ZC51cGRhdGVIdWQodGhpcy5oYW5kbGUuc3RhdGUsIGVsKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRTZWN0b3IoaW5kZXg6IG51bWJlciwgcmVzZXRTY29yZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zZXR1cFNlY3RvclN0YXRlKGluZGV4LCByZXNldFNjb3JlKTtcbiAgICB0aGlzLndvcmxkLnNldFRpdGxlT3JiaXRNb2RlKGZhbHNlKTtcbiAgICAvLyBSZXNldCBjYW1lcmEgdG8gY3Jpc3AgaXNvbWV0cmljIG92ZXJ2aWV3IGFsaWduZWQgd2l0aCBQZXJpb2RpYyBUYWJsZSBheGVzXG4gICAgdGhpcy53b3JsZC5jYW1lcmEucG9zaXRpb24uc2V0KDQuMCwgMTQuOCwgMTYuNCk7XG4gICAgdGhpcy53b3JsZC5jb250cm9scy50YXJnZXQuc2V0KDAsIDAuNzUsIDAuMTUpO1xuICAgIHRoaXMud29ybGQuY29udHJvbHMudXBkYXRlKCk7XG5cbiAgICB0aGlzLmh1ZC5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICBjb25zdCBzZWMgPSBTRUNUT1JTW3RoaXMuc2VjdG9ySW5kZXhdO1xuICAgIHRoaXMuaHVkLnNob3dUb2FzdChcbiAgICAgIGBTRUNUT1IgJHtzZWMuaWR9OiAke3NlYy5uYW1lLnRvVXBwZXJDYXNlKCl9IFx1MjAxNCBDb2xsZWN0ICR7c2VjLmNyeXN0YWxzLmxlbmd0aH0gQ3J5c3RhbHMhYCxcbiAgICAgICdpbmZvJ1xuICAgICk7XG4gICAgdGhpcy5zeW5jU25hcHNob3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5vblJlc2l6ZSk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLnJhZklkKTtcbiAgICB9KTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICAgIHRoaXMudGltZXIucmVzZXQoKTtcbiAgICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5vbktleURvd24pO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdGhpcy5vblBvaW50ZXJEb3duKTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIHRoaXMub25Qb2ludGVyTW92ZSk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgdGhpcy5vblBvaW50ZXJVcCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2JlZm9yZXVubG9hZCcsICgpID0+IHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgb25SZXNpemUgPSAoKTogdm9pZCA9PiB7XG4gICAgY29uc3QgcGFyZW50ID0gdGhpcy5jYW52YXMucGFyZW50RWxlbWVudDtcbiAgICBjb25zdCB3ID0gcGFyZW50ID8gcGFyZW50LmNsaWVudFdpZHRoIDogd2luZG93LmlubmVyV2lkdGg7XG4gICAgY29uc3QgaCA9IHBhcmVudCA/IHBhcmVudC5jbGllbnRIZWlnaHQgOiB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy53b3JsZC5yZXNpemUodywgaCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBvbktleURvd24gPSAoZTogS2V5Ym9hcmRFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSB7XG4gICAgICBpZiAoZS5jb2RlID09PSAnRW50ZXInICYmIHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIHRoaXMucmVhZHkpIHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnN0YXJ0U2VjdG9yKDAsIHRydWUpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIHN3aXRjaCAoZS5jb2RlKSB7XG4gICAgICBjYXNlICdLZXlXJzpcbiAgICAgIGNhc2UgJ0Fycm93VXAnOlxuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudHJ5TW92ZURpcigndXAnKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdLZXlTJzpcbiAgICAgIGNhc2UgJ0Fycm93RG93bic6XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy50cnlNb3ZlRGlyKCdkb3duJyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnS2V5QSc6XG4gICAgICBjYXNlICdBcnJvd0xlZnQnOlxuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudHJ5TW92ZURpcignbGVmdCcpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ0tleUQnOlxuICAgICAgY2FzZSAnQXJyb3dSaWdodCc6XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy50cnlNb3ZlRGlyKCdyaWdodCcpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ1NwYWNlJzpcbiAgICAgIGNhc2UgJ0tleUUnOlxuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudHJpZ2dlclNoaWVsZEJ1cnN0KCk7XG4gICAgICAgIGJyZWFrO1xuICAgIH1cbiAgfTtcblxuICBwcml2YXRlIG9uUG9pbnRlckRvd24gPSAoZTogUG9pbnRlckV2ZW50KTogdm9pZCA9PiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5wb2ludGVyRG93blBvcyA9IHsgeDogZS5jbGllbnRYLCB5OiBlLmNsaWVudFkgfTtcbiAgfTtcblxuICBwcml2YXRlIG9uUG9pbnRlck1vdmUgPSAoZTogUG9pbnRlckV2ZW50KTogdm9pZCA9PiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBwaWNrZWQgPSB0aGlzLndvcmxkLnBpY2tUaWxlQXRDbGllbnRQb3MoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIHRoaXMud29ybGQuc2V0SG92ZXJlZFRpbGUocGlja2VkLCB0aGlzLmN1cnJlbnRTeW1ib2wpO1xuICAgIHRoaXMud29ybGQucmVmcmVzaFNwZWN0cm9tZXRlckJlYWNvbnMoXG4gICAgICB0aGlzLmN1cnJlbnRTeW1ib2wsXG4gICAgICB0aGlzLnNwZWN0cm9tZXRlckxldmVsLFxuICAgICAgdGhpcy5zaGllbGRCdXJzdFJlbWFpbmluZyA+IDBcbiAgICApO1xuICB9O1xuXG4gIHByaXZhdGUgb25Qb2ludGVyVXAgPSAoZTogUG9pbnRlckV2ZW50KTogdm9pZCA9PiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQgfHwgIXRoaXMucG9pbnRlckRvd25Qb3MpIHJldHVybjtcbiAgICBjb25zdCBkeCA9IGUuY2xpZW50WCAtIHRoaXMucG9pbnRlckRvd25Qb3MueDtcbiAgICBjb25zdCBkeSA9IGUuY2xpZW50WSAtIHRoaXMucG9pbnRlckRvd25Qb3MueTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgIHRoaXMucG9pbnRlckRvd25Qb3MgPSBudWxsO1xuXG4gICAgLy8gUXVpY2sgdGFwL2NsaWNrIC0+IG1vdmUgdG8gY2xpY2tlZCBhZGphY2VudCB0aWxlXG4gICAgaWYgKGRpc3QgPCAxNCkge1xuICAgICAgY29uc3QgcGlja2VkID0gdGhpcy53b3JsZC5waWNrVGlsZUF0Q2xpZW50UG9zKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIGlmIChwaWNrZWQgJiYgcGlja2VkICE9PSB0aGlzLmN1cnJlbnRTeW1ib2wpIHtcbiAgICAgICAgdGhpcy50cnlNb3ZlVG9TeW1ib2wocGlja2VkKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBUb3VjaCBzd2lwZSBnZXN0dXJlIChvbmx5IG9uIHRvdWNoIHBvaW50ZXJzIHNvIGRlc2t0b3AgbW91c2Ugb3JiaXQgc3RheXMgc21vb3RoKVxuICAgIGlmIChlLnBvaW50ZXJUeXBlID09PSAndG91Y2gnICYmIGRpc3QgPj0gMzYpIHtcbiAgICAgIGlmIChNYXRoLmFicyhkeCkgPiBNYXRoLmFicyhkeSkpIHtcbiAgICAgICAgdGhpcy50cnlNb3ZlRGlyKGR4ID4gMCA/ICdyaWdodCcgOiAnbGVmdCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50cnlNb3ZlRGlyKGR5ID4gMCA/ICdkb3duJyA6ICd1cCcpO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICBwdWJsaWMgdHJ5TW92ZURpcihkaXI6IEdyaWREaXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCB8fCB0aGlzLm1vdmVDb29sZG93biA+IDApIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjdXIgPSBFTEVNRU5UX0JZX1NZTUJPTC5nZXQodGhpcy5jdXJyZW50U3ltYm9sKTtcbiAgICBpZiAoIWN1cikgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgZENvbCA9IGRpciA9PT0gJ3JpZ2h0JyA/IDEgOiBkaXIgPT09ICdsZWZ0JyA/IC0xIDogMDtcbiAgICBjb25zdCBkUm93ID0gZGlyID09PSAnZG93bicgPyAxIDogZGlyID09PSAndXAnID8gLTEgOiAwO1xuICAgIGNvbnN0IHRhcmdldCA9IGdldEVsZW1lbnRBdChjdXIuY29sICsgZENvbCwgY3VyLnJvdyArIGRSb3cpO1xuICAgIGlmICghdGFyZ2V0KSByZXR1cm4gZmFsc2U7XG5cbiAgICByZXR1cm4gdGhpcy5leGVjdXRlTW92ZVRvKHRhcmdldC5zeW1ib2wpO1xuICB9XG5cbiAgcHVibGljIHRyeU1vdmVUb1N5bWJvbChzeW1ib2w6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkIHx8IHRoaXMubW92ZUNvb2xkb3duID4gMCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGN1ciA9IEVMRU1FTlRfQllfU1lNQk9MLmdldCh0aGlzLmN1cnJlbnRTeW1ib2wpO1xuICAgIGNvbnN0IHRhcmdldCA9IEVMRU1FTlRfQllfU1lNQk9MLmdldChzeW1ib2wpO1xuICAgIGlmICghY3VyIHx8ICF0YXJnZXQpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmFicyh0YXJnZXQuY29sIC0gY3VyLmNvbCkgKyBNYXRoLmFicyh0YXJnZXQucm93IC0gY3VyLnJvdyk7XG4gICAgaWYgKGRpc3QgIT09IDEpIHJldHVybiBmYWxzZTtcblxuICAgIHJldHVybiB0aGlzLmV4ZWN1dGVNb3ZlVG8odGFyZ2V0LnN5bWJvbCk7XG4gIH1cblxuICBwcml2YXRlIGV4ZWN1dGVNb3ZlVG8odGFyZ2V0U3ltYm9sOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBjb25zdCBjdXJFbCA9IEVMRU1FTlRfQllfU1lNQk9MLmdldCh0aGlzLmN1cnJlbnRTeW1ib2wpO1xuICAgIGNvbnN0IHRhcmdldEVsID0gRUxFTUVOVF9CWV9TWU1CT0wuZ2V0KHRhcmdldFN5bWJvbCk7XG4gICAgY29uc3QgdGFyZ2V0VGlsZSA9IHRoaXMud29ybGQuZ2V0VGlsZVJ1bnRpbWUodGFyZ2V0U3ltYm9sKTtcbiAgICBpZiAoIWN1ckVsIHx8ICF0YXJnZXRFbCB8fCAhdGFyZ2V0VGlsZSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgaWYgKHRhcmdldFRpbGUuaXNvdG9wZVN0YXRlID09PSAnY29sbGFwc2VkJykge1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KCdJc290b3BlIHRpbGUgY29sbGFwc2VkIFx1MjAxNCB3YWl0IGZvciByZWdlbmVyYXRpb24hJywgJ2JhZCcpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdtb3ZlX2JhZCcpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IHNlYyA9IFNFQ1RPUlNbdGhpcy5zZWN0b3JJbmRleF07XG4gICAgY29uc3QgZXZhbHVhdGlvbiA9IGV2YWx1YXRlTW92ZShjdXJFbCwgdGFyZ2V0RWwsIHNlYy50cmVuZCwgc2VjLmRpcmVjdGlvbik7XG4gICAgdGhpcy50b3RhbE1vdmVzKys7XG4gICAgdGhpcy5tb3ZlQ29vbGRvd24gPSBNT1ZFX0NPT0xET1dOO1xuXG4gICAgLy8gVXBkYXRlIHBvc2l0aW9uICYgaG9wIGFuaW1hdGlvblxuICAgIHRoaXMuY3VycmVudFN5bWJvbCA9IHRhcmdldFN5bWJvbDtcbiAgICB0aGlzLndvcmxkLmhvcFJvdmVyVG8odGFyZ2V0U3ltYm9sKTtcblxuICAgIGNvbnN0IHNoaWVsZGVkID0gdGhpcy5zaGllbGRCdXJzdFJlbWFpbmluZyA+IDA7XG4gICAgaWYgKGV2YWx1YXRpb24ubGVnYWwpIHtcbiAgICAgIHRoaXMubGVnYWxNb3ZlcysrO1xuICAgICAgdGhpcy5zY29yZSArPSA1MDtcbiAgICAgIHRoaXMuc2hpZWxkID0gTWF0aC5taW4oTUFYX1NISUVMRCwgdGhpcy5zaGllbGQgKyBldmFsdWF0aW9uLnNoaWVsZERlbHRhKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnbW92ZV9vaycpO1xuICAgICAgaGFwdGljUHVsc2UoMTApO1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KGV2YWx1YXRpb24ucmVhc29uLCAnZ29vZCcpO1xuICAgICAgdGhpcy53b3JsZC5zcGF3bkJ1cnN0KFxuICAgICAgICBuZXcgVEhSRUUuVmVjdG9yMyh0YXJnZXRUaWxlLndvcmxkWCwgdGFyZ2V0VGlsZS50YXJnZXRIZWlnaHQgKyAwLjI1LCB0YXJnZXRUaWxlLndvcmxkWiksXG4gICAgICAgICcjMzhlODllJyxcbiAgICAgICAgNlxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKHNoaWVsZGVkKSB7XG4gICAgICB0aGlzLmxlZ2FsTW92ZXMrKzsgLy8gU2hpZWxkZWQgc3RyYXRlZ2ljIG1vdmUgY291bnRzIGNsZWFubHlcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnbW92ZV9vaycpO1xuICAgICAgaGFwdGljUHVsc2UoMTIpO1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KCdTSElFTEQgQUJTT1JCRUQgXHUyMDIyIFRyZW5kIGRyYWluIG5ldXRyYWxpemVkIScsICdpbmZvJyk7XG4gICAgICB0aGlzLndvcmxkLnNwYXduQnVyc3QoXG4gICAgICAgIG5ldyBUSFJFRS5WZWN0b3IzKHRhcmdldFRpbGUud29ybGRYLCB0YXJnZXRUaWxlLnRhcmdldEhlaWdodCArIDAuMzUsIHRhcmdldFRpbGUud29ybGRaKSxcbiAgICAgICAgJyM0Y2YwZmYnLFxuICAgICAgICA4XG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNoaWVsZCA9IE1hdGgubWF4KDAsIHRoaXMuc2hpZWxkICsgZXZhbHVhdGlvbi5zaGllbGREZWx0YSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ21vdmVfYmFkJyk7XG4gICAgICBoYXB0aWNQdWxzZSgyOCk7XG4gICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoZXZhbHVhdGlvbi5yZWFzb24sICdiYWQnKTtcbiAgICAgIHRoaXMud29ybGQuc3Bhd25CdXJzdChcbiAgICAgICAgbmV3IFRIUkVFLlZlY3RvcjModGFyZ2V0VGlsZS53b3JsZFgsIHRhcmdldFRpbGUudGFyZ2V0SGVpZ2h0ICsgMC4zNSwgdGFyZ2V0VGlsZS53b3JsZFopLFxuICAgICAgICAnI2ZmNWI2OScsXG4gICAgICAgIDEyXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIFRyaWdnZXIgdW5zdGFibGUgaXNvdG9wZSBmdXNlIGlmIGludGFjdFxuICAgIGlmICh0YXJnZXRUaWxlLmlzSXNvdG9wZSAmJiB0YXJnZXRUaWxlLmlzb3RvcGVTdGF0ZSA9PT0gJ2ludGFjdCcpIHtcbiAgICAgIHRhcmdldFRpbGUuaXNvdG9wZVN0YXRlID0gJ2NyYWNraW5nJztcbiAgICAgIHRhcmdldFRpbGUuaXNvdG9wZVRpbWVyID0gSVNPVE9QRV9GVVNFX1NFQ09ORFM7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2lzb3RvcGVfY3JhY2snKTtcbiAgICB9XG5cbiAgICAvLyBDb2xsZWN0IFNwZWN0cm9tZXRlciBVcGdyYWRlIFBvZFxuICAgIGlmICh0YXJnZXRUaWxlLmhhc1VwZ3JhZGUgJiYgIXRhcmdldFRpbGUudXBncmFkZUNvbGxlY3RlZCkge1xuICAgICAgdGhpcy53b3JsZC5jb2xsZWN0VXBncmFkZVZpc3VhbCh0YXJnZXRTeW1ib2wpO1xuICAgICAgdGhpcy5zcGVjdHJvbWV0ZXJMZXZlbCA9IE1hdGgubWluKDIsIHRoaXMuc3BlY3Ryb21ldGVyTGV2ZWwgKyAxKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTUwO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1cGdyYWRlJyk7XG4gICAgICBoYXB0aWNQdWxzZSgxOCk7XG4gICAgICBjb25zdCBtc2cgPVxuICAgICAgICB0aGlzLnNwZWN0cm9tZXRlckxldmVsID09PSAxXG4gICAgICAgICAgPyAnU1BFQ1RST01FVEVSIE1rLkkgT05MSU5FIFx1MjAyMiBBZGphY2VudCB0cmVuZCBhcnJvd3MgZW5hYmxlZCEnXG4gICAgICAgICAgOiAnU1BFQ1RST01FVEVSIE1rLklJIE9OTElORSBcdTIwMjIgRXhhY3QgdHJlbmQgdmFsdWVzIHVubG9ja2VkISc7XG4gICAgICB0aGlzLmh1ZC5zaG93VG9hc3QobXNnLCAnaW5mbycpO1xuICAgIH1cblxuICAgIC8vIENvbGxlY3QgRW5lcmd5IENyeXN0YWxcbiAgICBpZiAodGFyZ2V0VGlsZS5oYXNDcnlzdGFsICYmICF0YXJnZXRUaWxlLmNyeXN0YWxDb2xsZWN0ZWQpIHtcbiAgICAgIHRoaXMud29ybGQuY29sbGVjdENyeXN0YWxWaXN1YWwodGFyZ2V0U3ltYm9sKTtcbiAgICAgIHRoaXMuY3J5c3RhbHNDb2xsZWN0ZWQrKztcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjUwO1xuICAgICAgdGhpcy5zaGllbGQgPSBNYXRoLm1pbihNQVhfU0hJRUxELCB0aGlzLnNoaWVsZCArIDEwKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY3J5c3RhbCcpO1xuICAgICAgaGFwdGljUHVsc2UoMjApO1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KFxuICAgICAgICBgRU5FUkdZIENSWVNUQUwgQ09MTEVDVEVEICgke3RoaXMuY3J5c3RhbHNDb2xsZWN0ZWR9LyR7dGhpcy5jcnlzdGFsc1RvdGFsfSkgXHUyMDIyICsyNTBgLFxuICAgICAgICAnZ29vZCdcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy53b3JsZC5yZWZyZXNoU3BlY3Ryb21ldGVyQmVhY29ucyhcbiAgICAgIHRoaXMuY3VycmVudFN5bWJvbCxcbiAgICAgIHRoaXMuc3BlY3Ryb21ldGVyTGV2ZWwsXG4gICAgICB0aGlzLnNoaWVsZEJ1cnN0UmVtYWluaW5nID4gMFxuICAgICk7XG5cbiAgICAvLyBDaGVjayBsb3NzIC8gd2luIGNvbmRpdGlvbnNcbiAgICBpZiAodGhpcy5zaGllbGQgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuY3J5c3RhbHNDb2xsZWN0ZWQgPj0gdGhpcy5jcnlzdGFsc1RvdGFsKSB7XG4gICAgICB0aGlzLnRyaWdnZXJTZWN0b3JDbGVhcigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN5bmNTbmFwc2hvdCgpO1xuICAgICAgdGhpcy5odWQudXBkYXRlSHVkKHRoaXMuaGFuZGxlLnN0YXRlLCB0YXJnZXRFbCk7XG4gICAgfVxuXG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclNoaWVsZEJ1cnN0KCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuc2hpZWxkQnVyc3RSZW1haW5pbmcgPiAwIHx8IHRoaXMuc2hpZWxkQnVyc3RDb29sZG93biA+IDApIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuc2hpZWxkQnVyc3RSZW1haW5pbmcgPSBTSElFTERfQlVSU1RfRFVSQVRJT047XG4gICAgdGhpcy5zaGllbGRCdXJzdENvb2xkb3duID0gU0hJRUxEX0JVUlNUX0NPT0xET1dOO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc2hpZWxkX2J1cnN0Jyk7XG4gICAgaGFwdGljUHVsc2UoMjIpO1xuICAgIHRoaXMuaHVkLnNob3dUb2FzdCgnU0hJRUxEIEJVUlNUIEFDVElWRSBcdTIwMjIgSW1tdW5lIHRvIHRyZW5kIGRyYWluIGZvciA0LjVzIScsICdpbmZvJyk7XG4gICAgdGhpcy53b3JsZC5zcGF3bkJ1cnN0KHRoaXMud29ybGQuZ2V0Um92ZXJXb3JsZFBvcygpLmNsb25lKCkuYWRkKG5ldyBUSFJFRS5WZWN0b3IzKDAsIDAuNSwgMCkpLCAnIzRjZjBmZicsIDE0KTtcbiAgICB0aGlzLndvcmxkLnJlZnJlc2hTcGVjdHJvbWV0ZXJCZWFjb25zKHRoaXMuY3VycmVudFN5bWJvbCwgdGhpcy5zcGVjdHJvbWV0ZXJMZXZlbCwgdHJ1ZSk7XG4gICAgdGhpcy5zeW5jU25hcHNob3QoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclNlY3RvckNsZWFyKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3NlY3Rvcl9jbGVhcic7XG4gICAgdGhpcy5zY29yZSArPSA1MDAgKyBNYXRoLnJvdW5kKHRoaXMuc2hpZWxkICogMyk7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLnByb2dyZXNzLmhpZ2hTY29yZSkge1xuICAgICAgdGhpcy5wcm9ncmVzcy5oaWdoU2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIH1cbiAgICBpZiAodGhpcy5zZWN0b3JJbmRleCArIDEgPiB0aGlzLnByb2dyZXNzLmhpZ2hlc3RTZWN0b3IpIHtcbiAgICAgIHRoaXMucHJvZ3Jlc3MuaGlnaGVzdFNlY3RvciA9IE1hdGgubWluKFNFQ1RPUlMubGVuZ3RoIC0gMSwgdGhpcy5zZWN0b3JJbmRleCArIDEpO1xuICAgIH1cbiAgICB2b2lkIHNhdmVQcm9ncmVzcyh0aGlzLnByb2dyZXNzKTtcblxuICAgIGNvbnN0IGFjYyA9IHRoaXMudG90YWxNb3ZlcyA+IDAgPyBNYXRoLnJvdW5kKCh0aGlzLmxlZ2FsTW92ZXMgLyB0aGlzLnRvdGFsTW92ZXMpICogMTAwKSA6IDEwMDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NlY3Rvcl9jbGVhcicpO1xuICAgIHRoaXMuc3luY1NuYXBzaG90KCk7XG4gICAgdGhpcy5odWQuc2hvd1NlY3RvckNsZWFyKFxuICAgICAgdGhpcy5zZWN0b3JJbmRleCxcbiAgICAgIHRoaXMuc2NvcmUsXG4gICAgICBhY2MsXG4gICAgICB0aGlzLnByb2dyZXNzLmhpZ2hTY29yZSxcbiAgICAgIFNFQ1RPUlNbdGhpcy5zZWN0b3JJbmRleF0udGFrZWF3YXlcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5wcm9ncmVzcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMucHJvZ3Jlc3MuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHZvaWQgc2F2ZVByb2dyZXNzKHRoaXMucHJvZ3Jlc3MpO1xuICAgIH1cbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2dhbWVfb3ZlcicpO1xuICAgIHRoaXMuc3luY1NuYXBzaG90KCk7XG4gICAgdGhpcy5odWQuc2hvd0dhbWVPdmVyKFxuICAgICAgdGhpcy5zY29yZSxcbiAgICAgIHRoaXMuY3J5c3RhbHNDb2xsZWN0ZWQsXG4gICAgICB0aGlzLmNyeXN0YWxzVG90YWwsXG4gICAgICB0aGlzLnByb2dyZXNzLmhpZ2hTY29yZVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmdhbWVwYWRDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5nYW1lcGFkQ29vbGRvd24gLSBkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmICghcGFkcykgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJTaGllbGRCdXJzdCgpO1xuICAgICAgfVxuICAgICAgY29uc3QgYXggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgY29uc3QgYXkgPSBwYWQuYXhlc1sxXSA/PyAwO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZCB8fCBheSA8IC0wLjU1KSB7XG4gICAgICAgIHRoaXMudHJ5TW92ZURpcigndXAnKTtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjIyO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMTNdPy5wcmVzc2VkIHx8IGF5ID4gMC41NSkge1xuICAgICAgICB0aGlzLnRyeU1vdmVEaXIoJ2Rvd24nKTtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjIyO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkIHx8IGF4IDwgLTAuNTUpIHtcbiAgICAgICAgdGhpcy50cnlNb3ZlRGlyKCdsZWZ0Jyk7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4yMjtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZCB8fCBheCA+IDAuNTUpIHtcbiAgICAgICAgdGhpcy50cnlNb3ZlRGlyKCdyaWdodCcpO1xuICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjI7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5tb3ZlQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLm1vdmVDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMubW92ZUNvb2xkb3duIC0gZHQpO1xuICAgIH1cblxuICAgIGNvbnN0IHdhc1NoaWVsZGVkID0gdGhpcy5zaGllbGRCdXJzdFJlbWFpbmluZyA+IDA7XG4gICAgaWYgKHRoaXMuc2hpZWxkQnVyc3RSZW1haW5pbmcgPiAwKSB7XG4gICAgICB0aGlzLnNoaWVsZEJ1cnN0UmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy5zaGllbGRCdXJzdFJlbWFpbmluZyAtIGR0KTtcbiAgICAgIGlmICh0aGlzLnNoaWVsZEJ1cnN0UmVtYWluaW5nID09PSAwICYmIHdhc1NoaWVsZGVkKSB7XG4gICAgICAgIHRoaXMud29ybGQucmVmcmVzaFNwZWN0cm9tZXRlckJlYWNvbnModGhpcy5jdXJyZW50U3ltYm9sLCB0aGlzLnNwZWN0cm9tZXRlckxldmVsLCBmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLnNoaWVsZEJ1cnN0Q29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLnNoaWVsZEJ1cnN0Q29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLnNoaWVsZEJ1cnN0Q29vbGRvd24gLSBkdCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHVuc3RhYmxlIGlzb3RvcGUgdGltZXJzXG4gICAgZm9yIChjb25zdCB0aWxlIG9mIHRoaXMud29ybGQuZ2V0QWxsVGlsZVJ1bnRpbWVzKCkpIHtcbiAgICAgIGlmICghdGlsZS5pc0lzb3RvcGUpIGNvbnRpbnVlO1xuICAgICAgaWYgKHRpbGUuaXNvdG9wZVN0YXRlID09PSAnY3JhY2tpbmcnKSB7XG4gICAgICAgIHRpbGUuaXNvdG9wZVRpbWVyIC09IGR0O1xuICAgICAgICBpZiAodGlsZS5pc290b3BlVGltZXIgPD0gMCkge1xuICAgICAgICAgIHRpbGUuaXNvdG9wZVN0YXRlID0gJ2NvbGxhcHNlZCc7XG4gICAgICAgICAgdGlsZS5pc290b3BlVGltZXIgPSBJU09UT1BFX1JFU1BBV05fU0VDT05EUztcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2lzb3RvcGVfY29sbGFwc2UnKTtcbiAgICAgICAgICB0aGlzLndvcmxkLnNwYXduQnVyc3QoXG4gICAgICAgICAgICBuZXcgVEhSRUUuVmVjdG9yMyh0aWxlLndvcmxkWCwgdGlsZS5jdXJyZW50SGVpZ2h0ICsgMC4xLCB0aWxlLndvcmxkWiksXG4gICAgICAgICAgICAnI2ZmN2IzYicsXG4gICAgICAgICAgICAxNFxuICAgICAgICAgICk7XG5cbiAgICAgICAgICAvLyBJZiByb3ZlciBpcyBzdGlsbCBzdGFuZGluZyBvbiB0aGUgY29sbGFwc2luZyBpc290b3BlLCBlbWVyZ2VuY3ktaG9wIHRvIGludGFjdCBuZWlnaGJvciFcbiAgICAgICAgICBpZiAodGhpcy5jdXJyZW50U3ltYm9sID09PSB0aWxlLmtleSkge1xuICAgICAgICAgICAgdGhpcy5zaGllbGQgPSBNYXRoLm1heCgwLCB0aGlzLnNoaWVsZCAtIDI1KTtcbiAgICAgICAgICAgIHRoaXMuaHVkLnNob3dUb2FzdCgnXHUyMjEyMjUgU2hpZWxkIFx1MjAyMiBVbnN0YWJsZSBpc290b3BlIGNvbGxhcHNlZCBiZW5lYXRoIHJvdmVyIScsICdiYWQnKTtcbiAgICAgICAgICAgIGhhcHRpY1B1bHNlKDM1KTtcbiAgICAgICAgICAgIGNvbnN0IGZhbGxiYWNrID0gdGhpcy5maW5kTmVhcmVzdEludGFjdE5laWdoYm9yKHRpbGUuZWxlbWVudC5jb2wsIHRpbGUuZWxlbWVudC5yb3cpO1xuICAgICAgICAgICAgaWYgKGZhbGxiYWNrKSB7XG4gICAgICAgICAgICAgIHRoaXMuY3VycmVudFN5bWJvbCA9IGZhbGxiYWNrO1xuICAgICAgICAgICAgICB0aGlzLndvcmxkLmhvcFJvdmVyVG8oZmFsbGJhY2spO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKHRoaXMuc2hpZWxkIDw9IDApIHtcbiAgICAgICAgICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLndvcmxkLnJlZnJlc2hTcGVjdHJvbWV0ZXJCZWFjb25zKFxuICAgICAgICAgICAgdGhpcy5jdXJyZW50U3ltYm9sLFxuICAgICAgICAgICAgdGhpcy5zcGVjdHJvbWV0ZXJMZXZlbCxcbiAgICAgICAgICAgIHRoaXMuc2hpZWxkQnVyc3RSZW1haW5pbmcgPiAwXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aWxlLmlzb3RvcGVTdGF0ZSA9PT0gJ2NvbGxhcHNlZCcpIHtcbiAgICAgICAgdGlsZS5pc290b3BlVGltZXIgLT0gZHQ7XG4gICAgICAgIGlmICh0aWxlLmlzb3RvcGVUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGlsZS5pc290b3BlU3RhdGUgPSAnaW50YWN0JztcbiAgICAgICAgICB0aWxlLmlzb3RvcGVUaW1lciA9IDA7XG4gICAgICAgICAgdGhpcy53b3JsZC5yZWZyZXNoU3BlY3Ryb21ldGVyQmVhY29ucyhcbiAgICAgICAgICAgIHRoaXMuY3VycmVudFN5bWJvbCxcbiAgICAgICAgICAgIHRoaXMuc3BlY3Ryb21ldGVyTGV2ZWwsXG4gICAgICAgICAgICB0aGlzLnNoaWVsZEJ1cnN0UmVtYWluaW5nID4gMFxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnBvbGxHYW1lcGFkKGR0KTtcbiAgICB0aGlzLnN5bmNTbmFwc2hvdCgpO1xuICAgIGNvbnN0IGN1ckVsID0gRUxFTUVOVF9CWV9TWU1CT0wuZ2V0KHRoaXMuY3VycmVudFN5bWJvbCk7XG4gICAgaWYgKGN1ckVsKSB7XG4gICAgICB0aGlzLmh1ZC51cGRhdGVIdWQodGhpcy5oYW5kbGUuc3RhdGUsIGN1ckVsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmROZWFyZXN0SW50YWN0TmVpZ2hib3IoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogc3RyaW5nIHwgbnVsbCB7XG4gICAgY29uc3QgZGlyczogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gICAgICBbMSwgMF0sXG4gICAgICBbLTEsIDBdLFxuICAgICAgWzAsIC0xXSxcbiAgICAgIFswLCAxXSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgW2RjLCBkcl0gb2YgZGlycykge1xuICAgICAgY29uc3QgZWwgPSBnZXRFbGVtZW50QXQoY29sICsgZGMsIHJvdyArIGRyKTtcbiAgICAgIGlmICghZWwpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcnQgPSB0aGlzLndvcmxkLmdldFRpbGVSdW50aW1lKGVsLnN5bWJvbCk7XG4gICAgICBpZiAocnQgJiYgcnQuaXNvdG9wZVN0YXRlICE9PSAnY29sbGFwc2VkJykge1xuICAgICAgICByZXR1cm4gZWwuc3ltYm9sO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gU0VDVE9SU1t0aGlzLnNlY3RvckluZGV4XS5zdGFydFN5bWJvbDtcbiAgfVxuXG4gIHByaXZhdGUgc2ltU3RlcChzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMC4wMDAxKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnVwZGF0ZVNpbXVsYXRpb24oZHQpO1xuICAgICAgdGhpcy53b3JsZC51cGRhdGUoZHQsIHRoaXMuY3VycmVudFN5bWJvbCwgdGhpcy5zaGllbGRCdXJzdFJlbWFpbmluZyA+IDApO1xuICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgIH1cbiAgICB0aGlzLnN5bmNTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNuYXBzaG90KCk6IEdhbWVTbmFwc2hvdCB7XG4gICAgY29uc3Qgc2VjID0gU0VDVE9SU1t0aGlzLnNlY3RvckluZGV4XTtcbiAgICBjb25zdCBlbCA9IEVMRU1FTlRfQllfU1lNQk9MLmdldCh0aGlzLmN1cnJlbnRTeW1ib2wpID8/IEVMRU1FTlRfQllfU1lNQk9MLmdldCgnUmInKSE7XG4gICAgY29uc3QgcG9zID0gdGhpcy53b3JsZC5nZXRSb3ZlcldvcmxkUG9zKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLmNlaWwodGhpcy5zaGllbGQgLyAyMCksXG4gICAgICBzaGllbGQ6IHRoaXMuc2hpZWxkLFxuICAgICAgbWF4U2hpZWxkOiBNQVhfU0hJRUxELFxuICAgICAgc2VjdG9ySW5kZXg6IHRoaXMuc2VjdG9ySW5kZXgsXG4gICAgICBzZWN0b3JOYW1lOiBzZWMubmFtZSxcbiAgICAgIHRyZW5kOiBzZWMudHJlbmQsXG4gICAgICBkaXJlY3Rpb246IHNlYy5kaXJlY3Rpb24sXG4gICAgICBjcnlzdGFsc0NvbGxlY3RlZDogdGhpcy5jcnlzdGFsc0NvbGxlY3RlZCxcbiAgICAgIGNyeXN0YWxzVG90YWw6IHRoaXMuY3J5c3RhbHNUb3RhbCxcbiAgICAgIHNwZWN0cm9tZXRlckxldmVsOiB0aGlzLnNwZWN0cm9tZXRlckxldmVsLFxuICAgICAgc2hpZWxkQnVyc3RBY3RpdmU6IHRoaXMuc2hpZWxkQnVyc3RSZW1haW5pbmcgPiAwLFxuICAgICAgc2hpZWxkQnVyc3RSZW1haW5pbmc6IHRoaXMuc2hpZWxkQnVyc3RSZW1haW5pbmcsXG4gICAgICBzaGllbGRCdXJzdENvb2xkb3duOiB0aGlzLnNoaWVsZEJ1cnN0Q29vbGRvd24sXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgc3ltYm9sOiBlbC5zeW1ib2wsXG4gICAgICAgIGNvbDogZWwuY29sLFxuICAgICAgICByb3c6IGVsLnJvdyxcbiAgICAgICAgeDogTWF0aC5yb3VuZChwb3MueCAqIDEwMCkgLyAxMDAsXG4gICAgICAgIHk6IE1hdGgucm91bmQocG9zLnkgKiAxMDApIC8gMTAwLFxuICAgICAgICB6OiBNYXRoLnJvdW5kKHBvcy56ICogMTAwKSAvIDEwMCxcbiAgICAgIH0sXG4gICAgICByZWFkeTogdGhpcy5yZWFkeSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU25hcHNob3QoKTogdm9pZCB7XG4gICAgT2JqZWN0LmFzc2lnbih0aGlzLmhhbmRsZS5zdGF0ZSwgdGhpcy5idWlsZFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wID0gKHRpbWU6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgICB0aGlzLnRpbWVyLnVwZGF0ZSh0aW1lKTtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKHRoaXMudGltZXIuZ2V0RGVsdGEoKSwgMC4wNSk7XG5cbiAgICB0aGlzLnVwZGF0ZVNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMud29ybGQudXBkYXRlKGR0LCB0aGlzLmN1cnJlbnRTeW1ib2wsIHRoaXMuc2hpZWxkQnVyc3RSZW1haW5pbmcgPiAwKTtcbiAgICB0aGlzLndvcmxkLnJlbmRlcigpO1xuICB9O1xufVxuXG5uZXcgUGVyaW9kaWNQZWFrR2FtZSgpO1xuIiwgImltcG9ydCB7IEhvd2wsIEhvd2xlciB9IGZyb20gJ2hvd2xlcic7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdtb3ZlX29rJ1xuICB8ICdtb3ZlX2JhZCdcbiAgfCAnY3J5c3RhbCdcbiAgfCAnc2hpZWxkX2J1cnN0J1xuICB8ICdpc290b3BlX2NyYWNrJ1xuICB8ICdpc290b3BlX2NvbGxhcHNlJ1xuICB8ICd1cGdyYWRlJ1xuICB8ICdzZWN0b3JfY2xlYXInXG4gIHwgJ2dhbWVfb3ZlcidcbiAgfCAndWlfY2xpY2snO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBiZ206IEhvd2wgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZnggPSBuZXcgTWFwPFNmeE5hbWUsIEhvd2w+KCk7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxNdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgICBIb3dsZXIubXV0ZSh0aGlzLm11dGVkKTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbSkgcmV0dXJuO1xuXG4gICAgdGhpcy5iZ20gPSBuZXcgSG93bCh7XG4gICAgICBzcmM6IFsnYXNzZXRzL2F1ZGlvL2JnbS5tcDMnXSxcbiAgICAgIGxvb3A6IHRydWUsXG4gICAgICB2b2x1bWU6IDAuMzQsXG4gICAgICBwcmVsb2FkOiB0cnVlLFxuICAgIH0pO1xuXG4gICAgY29uc3QgbWFuaWZlc3Q6IFJlY29yZDxTZnhOYW1lLCBbc3RyaW5nLCBudW1iZXJdPiA9IHtcbiAgICAgIG1vdmVfb2s6IFsnYXNzZXRzL2F1ZGlvL3NmeF9tb3ZlX29rLndhdicsIDAuNDVdLFxuICAgICAgbW92ZV9iYWQ6IFsnYXNzZXRzL2F1ZGlvL3NmeF9tb3ZlX2JhZC53YXYnLCAwLjUyXSxcbiAgICAgIGNyeXN0YWw6IFsnYXNzZXRzL2F1ZGlvL3NmeF9jcnlzdGFsLndhdicsIDAuNThdLFxuICAgICAgc2hpZWxkX2J1cnN0OiBbJ2Fzc2V0cy9hdWRpby9zZnhfc2hpZWxkX2J1cnN0LndhdicsIDAuNTVdLFxuICAgICAgaXNvdG9wZV9jcmFjazogWydhc3NldHMvYXVkaW8vc2Z4X2lzb3RvcGVfY3JhY2sud2F2JywgMC40OF0sXG4gICAgICBpc290b3BlX2NvbGxhcHNlOiBbJ2Fzc2V0cy9hdWRpby9zZnhfaXNvdG9wZV9jb2xsYXBzZS53YXYnLCAwLjU4XSxcbiAgICAgIHVwZ3JhZGU6IFsnYXNzZXRzL2F1ZGlvL3NmeF91cGdyYWRlLndhdicsIDAuNTVdLFxuICAgICAgc2VjdG9yX2NsZWFyOiBbJ2Fzc2V0cy9hdWRpby9zZnhfc2VjdG9yX2NsZWFyLndhdicsIDAuNjJdLFxuICAgICAgZ2FtZV9vdmVyOiBbJ2Fzc2V0cy9hdWRpby9zZnhfZ2FtZV9vdmVyLndhdicsIDAuNTVdLFxuICAgICAgdWlfY2xpY2s6IFsnYXNzZXRzL2F1ZGlvL3NmeF91aV9jbGljay53YXYnLCAwLjM4XSxcbiAgICB9O1xuXG4gICAgZm9yIChjb25zdCBba2V5LCBbc3JjLCB2b2x1bWVdXSBvZiBPYmplY3QuZW50cmllcyhtYW5pZmVzdCkgYXMgQXJyYXk8W1NmeE5hbWUsIFtzdHJpbmcsIG51bWJlcl1dPikge1xuICAgICAgdGhpcy5zZnguc2V0KFxuICAgICAgICBrZXksXG4gICAgICAgIG5ldyBIb3dsKHtcbiAgICAgICAgICBzcmM6IFtzcmNdLFxuICAgICAgICAgIHZvbHVtZSxcbiAgICAgICAgICBwcmVsb2FkOiB0cnVlLFxuICAgICAgICB9KVxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5pbml0KCk7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICAgIGlmIChIb3dsZXIuY3R4ICYmIEhvd2xlci5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHZvaWQgSG93bGVyLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20ucGxheWluZygpICYmICF0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkobmFtZTogU2Z4TmFtZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgY29uc3Qgc291bmQgPSB0aGlzLnNmeC5nZXQobmFtZSk7XG4gICAgaWYgKHNvdW5kKSB7XG4gICAgICBzb3VuZC5wbGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIEhvd2xlci5tdXRlKG11dGVkKTtcbiAgICBpZiAoIW11dGVkICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEVsZW1lbnREYXRhLCBNb3ZlRXZhbHVhdGlvbiwgU2VjdG9yQ29uZmlnLCBUcmVuZERpcmVjdGlvbiwgVHJlbmRUeXBlIH0gZnJvbSAnLi90eXBlcy5qcyc7XG5cbi8qKlxuICogMzQgUmVwcmVzZW50YXRpdmUgRWxlbWVudHMgKHMtYmxvY2sgJiBwLWJsb2NrOiBHcm91cHMgMSwgMiwgMTNcdTIwMTMxOCBhY3Jvc3MgUGVyaW9kcyAxXHUyMDEzNSlcbiAqIFJlYWwgSVVQQUMvTklTVCB2YWx1ZXMgZm9yIEZpcnN0IElvbml6YXRpb24gRW5lcmd5IChrSi9tb2wpLCBBdG9taWMgUmFkaXVzIChwbSksXG4gKiBhbmQgUGF1bGluZyBFbGVjdHJvbmVnYXRpdml0eS5cbiAqL1xuZXhwb3J0IGNvbnN0IEVMRU1FTlRTOiBFbGVtZW50RGF0YVtdID0gW1xuICAvLyBQZXJpb2QgMSAocm93IDApXG4gIHsgejogMSwgc3ltYm9sOiAnSCcsIG5hbWU6ICdIeWRyb2dlbicsIHBlcmlvZDogMSwgZ3JvdXA6IDEsIGNvbDogMCwgcm93OiAwLCBjYXRlZ29yeTogJ05vbm1ldGFsJywgaW9uaXphdGlvbjogMTMxMiwgcmFkaXVzOiA1MywgZWxlY3Ryb25lZ2F0aXZpdHk6IDIuMjAgfSxcbiAgeyB6OiAyLCBzeW1ib2w6ICdIZScsIG5hbWU6ICdIZWxpdW0nLCBwZXJpb2Q6IDEsIGdyb3VwOiAxOCwgY29sOiA3LCByb3c6IDAsIGNhdGVnb3J5OiAnTm9ibGUgR2FzJywgaW9uaXphdGlvbjogMjM3MiwgcmFkaXVzOiAzMSwgZWxlY3Ryb25lZ2F0aXZpdHk6IG51bGwgfSxcblxuICAvLyBQZXJpb2QgMiAocm93IDEpXG4gIHsgejogMywgc3ltYm9sOiAnTGknLCBuYW1lOiAnTGl0aGl1bScsIHBlcmlvZDogMiwgZ3JvdXA6IDEsIGNvbDogMCwgcm93OiAxLCBjYXRlZ29yeTogJ0Fsa2FsaSBNZXRhbCcsIGlvbml6YXRpb246IDUyMCwgcmFkaXVzOiAxNjcsIGVsZWN0cm9uZWdhdGl2aXR5OiAwLjk4IH0sXG4gIHsgejogNCwgc3ltYm9sOiAnQmUnLCBuYW1lOiAnQmVyeWxsaXVtJywgcGVyaW9kOiAyLCBncm91cDogMiwgY29sOiAxLCByb3c6IDEsIGNhdGVnb3J5OiAnQWxrYWxpbmUgRWFydGgnLCBpb25pemF0aW9uOiA4OTksIHJhZGl1czogMTEyLCBlbGVjdHJvbmVnYXRpdml0eTogMS41NyB9LFxuICB7IHo6IDUsIHN5bWJvbDogJ0InLCBuYW1lOiAnQm9yb24nLCBwZXJpb2Q6IDIsIGdyb3VwOiAxMywgY29sOiAyLCByb3c6IDEsIGNhdGVnb3J5OiAnTWV0YWxsb2lkJywgaW9uaXphdGlvbjogODAxLCByYWRpdXM6IDg3LCBlbGVjdHJvbmVnYXRpdml0eTogMi4wNCB9LFxuICB7IHo6IDYsIHN5bWJvbDogJ0MnLCBuYW1lOiAnQ2FyYm9uJywgcGVyaW9kOiAyLCBncm91cDogMTQsIGNvbDogMywgcm93OiAxLCBjYXRlZ29yeTogJ05vbm1ldGFsJywgaW9uaXphdGlvbjogMTA4NiwgcmFkaXVzOiA2NywgZWxlY3Ryb25lZ2F0aXZpdHk6IDIuNTUgfSxcbiAgeyB6OiA3LCBzeW1ib2w6ICdOJywgbmFtZTogJ05pdHJvZ2VuJywgcGVyaW9kOiAyLCBncm91cDogMTUsIGNvbDogNCwgcm93OiAxLCBjYXRlZ29yeTogJ05vbm1ldGFsJywgaW9uaXphdGlvbjogMTQwMiwgcmFkaXVzOiA1NiwgZWxlY3Ryb25lZ2F0aXZpdHk6IDMuMDQgfSxcbiAgeyB6OiA4LCBzeW1ib2w6ICdPJywgbmFtZTogJ094eWdlbicsIHBlcmlvZDogMiwgZ3JvdXA6IDE2LCBjb2w6IDUsIHJvdzogMSwgY2F0ZWdvcnk6ICdOb25tZXRhbCcsIGlvbml6YXRpb246IDEzMTQsIHJhZGl1czogNDgsIGVsZWN0cm9uZWdhdGl2aXR5OiAzLjQ0IH0sXG4gIHsgejogOSwgc3ltYm9sOiAnRicsIG5hbWU6ICdGbHVvcmluZScsIHBlcmlvZDogMiwgZ3JvdXA6IDE3LCBjb2w6IDYsIHJvdzogMSwgY2F0ZWdvcnk6ICdIYWxvZ2VuJywgaW9uaXphdGlvbjogMTY4MSwgcmFkaXVzOiA0MiwgZWxlY3Ryb25lZ2F0aXZpdHk6IDMuOTggfSxcbiAgeyB6OiAxMCwgc3ltYm9sOiAnTmUnLCBuYW1lOiAnTmVvbicsIHBlcmlvZDogMiwgZ3JvdXA6IDE4LCBjb2w6IDcsIHJvdzogMSwgY2F0ZWdvcnk6ICdOb2JsZSBHYXMnLCBpb25pemF0aW9uOiAyMDgxLCByYWRpdXM6IDM4LCBlbGVjdHJvbmVnYXRpdml0eTogbnVsbCB9LFxuXG4gIC8vIFBlcmlvZCAzIChyb3cgMilcbiAgeyB6OiAxMSwgc3ltYm9sOiAnTmEnLCBuYW1lOiAnU29kaXVtJywgcGVyaW9kOiAzLCBncm91cDogMSwgY29sOiAwLCByb3c6IDIsIGNhdGVnb3J5OiAnQWxrYWxpIE1ldGFsJywgaW9uaXphdGlvbjogNDk2LCByYWRpdXM6IDE5MCwgZWxlY3Ryb25lZ2F0aXZpdHk6IDAuOTMgfSxcbiAgeyB6OiAxMiwgc3ltYm9sOiAnTWcnLCBuYW1lOiAnTWFnbmVzaXVtJywgcGVyaW9kOiAzLCBncm91cDogMiwgY29sOiAxLCByb3c6IDIsIGNhdGVnb3J5OiAnQWxrYWxpbmUgRWFydGgnLCBpb25pemF0aW9uOiA3MzgsIHJhZGl1czogMTQ1LCBlbGVjdHJvbmVnYXRpdml0eTogMS4zMSB9LFxuICB7IHo6IDEzLCBzeW1ib2w6ICdBbCcsIG5hbWU6ICdBbHVtaW51bScsIHBlcmlvZDogMywgZ3JvdXA6IDEzLCBjb2w6IDIsIHJvdzogMiwgY2F0ZWdvcnk6ICdQb3N0LVRyYW5zaXRpb24nLCBpb25pemF0aW9uOiA1NzgsIHJhZGl1czogMTE4LCBlbGVjdHJvbmVnYXRpdml0eTogMS42MSB9LFxuICB7IHo6IDE0LCBzeW1ib2w6ICdTaScsIG5hbWU6ICdTaWxpY29uJywgcGVyaW9kOiAzLCBncm91cDogMTQsIGNvbDogMywgcm93OiAyLCBjYXRlZ29yeTogJ01ldGFsbG9pZCcsIGlvbml6YXRpb246IDc4NywgcmFkaXVzOiAxMTEsIGVsZWN0cm9uZWdhdGl2aXR5OiAxLjkwIH0sXG4gIHsgejogMTUsIHN5bWJvbDogJ1AnLCBuYW1lOiAnUGhvc3Bob3J1cycsIHBlcmlvZDogMywgZ3JvdXA6IDE1LCBjb2w6IDQsIHJvdzogMiwgY2F0ZWdvcnk6ICdOb25tZXRhbCcsIGlvbml6YXRpb246IDEwMTIsIHJhZGl1czogOTgsIGVsZWN0cm9uZWdhdGl2aXR5OiAyLjE5IH0sXG4gIHsgejogMTYsIHN5bWJvbDogJ1MnLCBuYW1lOiAnU3VsZnVyJywgcGVyaW9kOiAzLCBncm91cDogMTYsIGNvbDogNSwgcm93OiAyLCBjYXRlZ29yeTogJ05vbm1ldGFsJywgaW9uaXphdGlvbjogMTAwMCwgcmFkaXVzOiA4OCwgZWxlY3Ryb25lZ2F0aXZpdHk6IDIuNTggfSxcbiAgeyB6OiAxNywgc3ltYm9sOiAnQ2wnLCBuYW1lOiAnQ2hsb3JpbmUnLCBwZXJpb2Q6IDMsIGdyb3VwOiAxNywgY29sOiA2LCByb3c6IDIsIGNhdGVnb3J5OiAnSGFsb2dlbicsIGlvbml6YXRpb246IDEyNTEsIHJhZGl1czogNzksIGVsZWN0cm9uZWdhdGl2aXR5OiAzLjE2IH0sXG4gIHsgejogMTgsIHN5bWJvbDogJ0FyJywgbmFtZTogJ0FyZ29uJywgcGVyaW9kOiAzLCBncm91cDogMTgsIGNvbDogNywgcm93OiAyLCBjYXRlZ29yeTogJ05vYmxlIEdhcycsIGlvbml6YXRpb246IDE1MjEsIHJhZGl1czogNzEsIGVsZWN0cm9uZWdhdGl2aXR5OiBudWxsIH0sXG5cbiAgLy8gUGVyaW9kIDQgKHJvdyAzKVxuICB7IHo6IDE5LCBzeW1ib2w6ICdLJywgbmFtZTogJ1BvdGFzc2l1bScsIHBlcmlvZDogNCwgZ3JvdXA6IDEsIGNvbDogMCwgcm93OiAzLCBjYXRlZ29yeTogJ0Fsa2FsaSBNZXRhbCcsIGlvbml6YXRpb246IDQxOSwgcmFkaXVzOiAyNDMsIGVsZWN0cm9uZWdhdGl2aXR5OiAwLjgyIH0sXG4gIHsgejogMjAsIHN5bWJvbDogJ0NhJywgbmFtZTogJ0NhbGNpdW0nLCBwZXJpb2Q6IDQsIGdyb3VwOiAyLCBjb2w6IDEsIHJvdzogMywgY2F0ZWdvcnk6ICdBbGthbGluZSBFYXJ0aCcsIGlvbml6YXRpb246IDU5MCwgcmFkaXVzOiAxOTQsIGVsZWN0cm9uZWdhdGl2aXR5OiAxLjAwIH0sXG4gIHsgejogMzEsIHN5bWJvbDogJ0dhJywgbmFtZTogJ0dhbGxpdW0nLCBwZXJpb2Q6IDQsIGdyb3VwOiAxMywgY29sOiAyLCByb3c6IDMsIGNhdGVnb3J5OiAnUG9zdC1UcmFuc2l0aW9uJywgaW9uaXphdGlvbjogNTc5LCByYWRpdXM6IDEzNiwgZWxlY3Ryb25lZ2F0aXZpdHk6IDEuODEgfSxcbiAgeyB6OiAzMiwgc3ltYm9sOiAnR2UnLCBuYW1lOiAnR2VybWFuaXVtJywgcGVyaW9kOiA0LCBncm91cDogMTQsIGNvbDogMywgcm93OiAzLCBjYXRlZ29yeTogJ01ldGFsbG9pZCcsIGlvbml6YXRpb246IDc2MiwgcmFkaXVzOiAxMjUsIGVsZWN0cm9uZWdhdGl2aXR5OiAyLjAxIH0sXG4gIHsgejogMzMsIHN5bWJvbDogJ0FzJywgbmFtZTogJ0Fyc2VuaWMnLCBwZXJpb2Q6IDQsIGdyb3VwOiAxNSwgY29sOiA0LCByb3c6IDMsIGNhdGVnb3J5OiAnTWV0YWxsb2lkJywgaW9uaXphdGlvbjogOTQ3LCByYWRpdXM6IDExNCwgZWxlY3Ryb25lZ2F0aXZpdHk6IDIuMTggfSxcbiAgeyB6OiAzNCwgc3ltYm9sOiAnU2UnLCBuYW1lOiAnU2VsZW5pdW0nLCBwZXJpb2Q6IDQsIGdyb3VwOiAxNiwgY29sOiA1LCByb3c6IDMsIGNhdGVnb3J5OiAnTm9ubWV0YWwnLCBpb25pemF0aW9uOiA5NDEsIHJhZGl1czogMTAzLCBlbGVjdHJvbmVnYXRpdml0eTogMi41NSB9LFxuICB7IHo6IDM1LCBzeW1ib2w6ICdCcicsIG5hbWU6ICdCcm9taW5lJywgcGVyaW9kOiA0LCBncm91cDogMTcsIGNvbDogNiwgcm93OiAzLCBjYXRlZ29yeTogJ0hhbG9nZW4nLCBpb25pemF0aW9uOiAxMTQwLCByYWRpdXM6IDk0LCBlbGVjdHJvbmVnYXRpdml0eTogMi45NiB9LFxuICB7IHo6IDM2LCBzeW1ib2w6ICdLcicsIG5hbWU6ICdLcnlwdG9uJywgcGVyaW9kOiA0LCBncm91cDogMTgsIGNvbDogNywgcm93OiAzLCBjYXRlZ29yeTogJ05vYmxlIEdhcycsIGlvbml6YXRpb246IDEzNTEsIHJhZGl1czogODgsIGVsZWN0cm9uZWdhdGl2aXR5OiBudWxsIH0sXG5cbiAgLy8gUGVyaW9kIDUgKHJvdyA0KVxuICB7IHo6IDM3LCBzeW1ib2w6ICdSYicsIG5hbWU6ICdSdWJpZGl1bScsIHBlcmlvZDogNSwgZ3JvdXA6IDEsIGNvbDogMCwgcm93OiA0LCBjYXRlZ29yeTogJ0Fsa2FsaSBNZXRhbCcsIGlvbml6YXRpb246IDQwMywgcmFkaXVzOiAyNjUsIGVsZWN0cm9uZWdhdGl2aXR5OiAwLjgyIH0sXG4gIHsgejogMzgsIHN5bWJvbDogJ1NyJywgbmFtZTogJ1N0cm9udGl1bScsIHBlcmlvZDogNSwgZ3JvdXA6IDIsIGNvbDogMSwgcm93OiA0LCBjYXRlZ29yeTogJ0Fsa2FsaW5lIEVhcnRoJywgaW9uaXphdGlvbjogNTQ5LCByYWRpdXM6IDIxOSwgZWxlY3Ryb25lZ2F0aXZpdHk6IDAuOTUgfSxcbiAgeyB6OiA0OSwgc3ltYm9sOiAnSW4nLCBuYW1lOiAnSW5kaXVtJywgcGVyaW9kOiA1LCBncm91cDogMTMsIGNvbDogMiwgcm93OiA0LCBjYXRlZ29yeTogJ1Bvc3QtVHJhbnNpdGlvbicsIGlvbml6YXRpb246IDU1OCwgcmFkaXVzOiAxNTYsIGVsZWN0cm9uZWdhdGl2aXR5OiAxLjc4IH0sXG4gIHsgejogNTAsIHN5bWJvbDogJ1NuJywgbmFtZTogJ1RpbicsIHBlcmlvZDogNSwgZ3JvdXA6IDE0LCBjb2w6IDMsIHJvdzogNCwgY2F0ZWdvcnk6ICdQb3N0LVRyYW5zaXRpb24nLCBpb25pemF0aW9uOiA3MDksIHJhZGl1czogMTQ1LCBlbGVjdHJvbmVnYXRpdml0eTogMS45NiB9LFxuICB7IHo6IDUxLCBzeW1ib2w6ICdTYicsIG5hbWU6ICdBbnRpbW9ueScsIHBlcmlvZDogNSwgZ3JvdXA6IDE1LCBjb2w6IDQsIHJvdzogNCwgY2F0ZWdvcnk6ICdNZXRhbGxvaWQnLCBpb25pemF0aW9uOiA4MzQsIHJhZGl1czogMTMzLCBlbGVjdHJvbmVnYXRpdml0eTogMi4wNSB9LFxuICB7IHo6IDUyLCBzeW1ib2w6ICdUZScsIG5hbWU6ICdUZWxsdXJpdW0nLCBwZXJpb2Q6IDUsIGdyb3VwOiAxNiwgY29sOiA1LCByb3c6IDQsIGNhdGVnb3J5OiAnTWV0YWxsb2lkJywgaW9uaXphdGlvbjogODY5LCByYWRpdXM6IDEyMywgZWxlY3Ryb25lZ2F0aXZpdHk6IDIuMTAgfSxcbiAgeyB6OiA1Mywgc3ltYm9sOiAnSScsIG5hbWU6ICdJb2RpbmUnLCBwZXJpb2Q6IDUsIGdyb3VwOiAxNywgY29sOiA2LCByb3c6IDQsIGNhdGVnb3J5OiAnSGFsb2dlbicsIGlvbml6YXRpb246IDEwMDgsIHJhZGl1czogMTE1LCBlbGVjdHJvbmVnYXRpdml0eTogMi42NiB9LFxuICB7IHo6IDU0LCBzeW1ib2w6ICdYZScsIG5hbWU6ICdYZW5vbicsIHBlcmlvZDogNSwgZ3JvdXA6IDE4LCBjb2w6IDcsIHJvdzogNCwgY2F0ZWdvcnk6ICdOb2JsZSBHYXMnLCBpb25pemF0aW9uOiAxMTcwLCByYWRpdXM6IDEwOCwgZWxlY3Ryb25lZ2F0aXZpdHk6IG51bGwgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBFTEVNRU5UX0JZX1NZTUJPTCA9IG5ldyBNYXA8c3RyaW5nLCBFbGVtZW50RGF0YT4oXG4gIEVMRU1FTlRTLm1hcCgoZWwpID0+IFtlbC5zeW1ib2wsIGVsXSlcbik7XG5cbmV4cG9ydCBjb25zdCBFTEVNRU5UX0JZX0NPT1JEID0gbmV3IE1hcDxzdHJpbmcsIEVsZW1lbnREYXRhPihcbiAgRUxFTUVOVFMubWFwKChlbCkgPT4gW2Ake2VsLmNvbH0sJHtlbC5yb3d9YCwgZWxdKVxuKTtcblxuZXhwb3J0IGNvbnN0IEdST1VQX0xBQkVMUyA9IFsnMScsICcyJywgJzEzJywgJzE0JywgJzE1JywgJzE2JywgJzE3JywgJzE4J107XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRFbGVtZW50QXQoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogRWxlbWVudERhdGEgfCB1bmRlZmluZWQge1xuICByZXR1cm4gRUxFTUVOVF9CWV9DT09SRC5nZXQoYCR7Y29sfSwke3Jvd31gKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFRyZW5kRGlzcGxheVZhbHVlKGVsOiBFbGVtZW50RGF0YSwgdHJlbmQ6IFRyZW5kVHlwZSk6IHN0cmluZyB7XG4gIGlmICh0cmVuZCA9PT0gJ2lvbml6YXRpb24nKSByZXR1cm4gYCR7ZWwuaW9uaXphdGlvbn0ga0ovbW9sYDtcbiAgaWYgKHRyZW5kID09PSAncmFkaXVzJykgcmV0dXJuIGAke2VsLnJhZGl1c30gcG1gO1xuICByZXR1cm4gZWwuZWxlY3Ryb25lZ2F0aXZpdHkgIT09IG51bGwgPyBgJHtlbC5lbGVjdHJvbmVnYXRpdml0eS50b0ZpeGVkKDIpfSBFTmAgOiAnSW5lcnQgKFx1MjAxNCknO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VHJlbmRTaG9ydFZhbHVlKGVsOiBFbGVtZW50RGF0YSwgdHJlbmQ6IFRyZW5kVHlwZSk6IHN0cmluZyB7XG4gIGlmICh0cmVuZCA9PT0gJ2lvbml6YXRpb24nKSByZXR1cm4gYCR7ZWwuaW9uaXphdGlvbn1gO1xuICBpZiAodHJlbmQgPT09ICdyYWRpdXMnKSByZXR1cm4gYCR7ZWwucmFkaXVzfXBtYDtcbiAgcmV0dXJuIGVsLmVsZWN0cm9uZWdhdGl2aXR5ICE9PSBudWxsID8gYCR7ZWwuZWxlY3Ryb25lZ2F0aXZpdHkudG9GaXhlZCgxKX1gIDogJ0lORVJUJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFRyZW5kTGFiZWwodHJlbmQ6IFRyZW5kVHlwZSk6IHN0cmluZyB7XG4gIGlmICh0cmVuZCA9PT0gJ2lvbml6YXRpb24nKSByZXR1cm4gJ0lPTklaQVRJT04gRU5FUkdZJztcbiAgaWYgKHRyZW5kID09PSAncmFkaXVzJykgcmV0dXJuICdBVE9NSUMgUkFESVVTJztcbiAgcmV0dXJuICdFTEVDVFJPTkVHQVRJVklUWSc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRUcmVuZFJ1bGVIaW50KHRyZW5kOiBUcmVuZFR5cGUsIGRpcmVjdGlvbjogVHJlbmREaXJlY3Rpb24pOiBzdHJpbmcge1xuICBjb25zdCBjbGltYnNSaWdodEFuZFVwID0gdHJlbmQgPT09ICdpb25pemF0aW9uJyB8fCB0cmVuZCA9PT0gJ2VsZWN0cm9uZWdhdGl2aXR5JztcbiAgY29uc3Qgd2FudFJpZ2h0QW5kVXAgPSAoY2xpbWJzUmlnaHRBbmRVcCAmJiBkaXJlY3Rpb24gPT09ICdhc2NlbmQnKSB8fCAoIWNsaW1ic1JpZ2h0QW5kVXAgJiYgZGlyZWN0aW9uID09PSAnZGVzY2VuZCcpO1xuICBpZiAod2FudFJpZ2h0QW5kVXApIHtcbiAgICByZXR1cm4gdHJlbmQgPT09ICdlbGVjdHJvbmVnYXRpdml0eSdcbiAgICAgID8gJ0xlZ2FsOiBSaWdodCBcdTIxOTIgJiBVcCBcdTIxOTEgKEF2b2lkIEluZXJ0IEdyb3VwIDE4KSdcbiAgICAgIDogJ0xlZ2FsOiBSaWdodCBcdTIxOTIgYWNyb3NzIHBlcmlvZCBcdTIwMjIgVXAgXHUyMTkxIGdyb3VwJztcbiAgfVxuICByZXR1cm4gJ0xlZ2FsOiBMZWZ0IFx1MjE5MCBhY3Jvc3MgcGVyaW9kIFx1MjAyMiBEb3duIFx1MjE5MyBncm91cCc7XG59XG5cbi8qKlxuICogUmV0dXJucyBub3JtYWxpemVkIGVsZXZhdGlvbiBpbiBbMCwgMV0gZm9yIDNEIHRlcnJhaW4gaGVpZ2h0ICYgY29sb3IgcmFtcC5cbiAqIFVzZXMgdHJ1ZSBzY2llbnRpZmljIHZhbHVlcyBibGVuZGVkIHNsaWdodGx5IHdpdGggZ3JpZCBzbW9vdGhuZXNzIHNvIHBsYXRlYXVzXG4gKiBmb3JtIGFuIHVubWlzdGFrYWJseSByZWFkYWJsZSB0b3BvZ3JhcGhpYyBtb3VudGFpbiByYW5nZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldE5vcm1hbGl6ZWRFbGV2YXRpb24oZWw6IEVsZW1lbnREYXRhLCB0cmVuZDogVHJlbmRUeXBlKTogbnVtYmVyIHtcbiAgaWYgKHRyZW5kID09PSAnaW9uaXphdGlvbicpIHtcbiAgICBjb25zdCByYXcgPSAoZWwuaW9uaXphdGlvbiAtIDQwMykgLyAoMjM3MiAtIDQwMyk7XG4gICAgcmV0dXJuIE1hdGgubWF4KDAuMDUsIE1hdGgubWluKDEuMCwgcmF3KSk7XG4gIH1cbiAgaWYgKHRyZW5kID09PSAncmFkaXVzJykge1xuICAgIGNvbnN0IHJhdyA9IChlbC5yYWRpdXMgLSAzMSkgLyAoMjY1IC0gMzEpO1xuICAgIHJldHVybiBNYXRoLm1heCgwLjA1LCBNYXRoLm1pbigxLjAsIHJhdykpO1xuICB9XG4gIC8vIEVsZWN0cm9uZWdhdGl2aXR5OiBOb2JsZSBnYXNlcyBzaXQgbG93IGFzIGluZXJ0IHN1bmtlbiBtb25vbGl0aHNcbiAgaWYgKGVsLmVsZWN0cm9uZWdhdGl2aXR5ID09PSBudWxsKSByZXR1cm4gMC4wODtcbiAgY29uc3QgcmF3ID0gKGVsLmVsZWN0cm9uZWdhdGl2aXR5IC0gMC44MikgLyAoMy45OCAtIDAuODIpO1xuICByZXR1cm4gTWF0aC5tYXgoMC4xMiwgTWF0aC5taW4oMS4wLCByYXcpKTtcbn1cblxuLyoqXG4gKiBFdmFsdWF0ZXMgYSBzdGVwIGZyb20gYGZyb21gIHRvIGFkamFjZW50IGB0b2AgYWNjb3JkaW5nIHRvIHRoZSBhY3RpdmUgcGVyaW9kaWMgdHJlbmQgcnVsZS5cbiAqIFVzZXMgdGhlIGNhbm9uaWNhbCBIUyBDaGVtaXN0cnkgcGVyaW9kaWMgdHJlbmQgZGlyZWN0aW9ucyAoYWNyb3NzIHBlcmlvZHMgJiBkb3duIGdyb3VwcylcbiAqIHNvIHBsYXllcnMgbGVhcm4gcmVsaWFibGUgcGVyaW9kaWMgcnVsZXMgd2l0aCBjbGVhciBzY2llbnRpZmljIGZlZWRiYWNrLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVNb3ZlKFxuICBmcm9tOiBFbGVtZW50RGF0YSxcbiAgdG86IEVsZW1lbnREYXRhLFxuICB0cmVuZDogVHJlbmRUeXBlLFxuICBkaXJlY3Rpb246IFRyZW5kRGlyZWN0aW9uXG4pOiBNb3ZlRXZhbHVhdGlvbiB7XG4gIC8vIFNwZWNpYWwgY2FzZTogTm9ibGUgZ2FzZXMgZHVyaW5nIEVsZWN0cm9uZWdhdGl2aXR5IG1pc3Npb25zXG4gIGlmICh0cmVuZCA9PT0gJ2VsZWN0cm9uZWdhdGl2aXR5JyAmJiB0by5lbGVjdHJvbmVnYXRpdml0eSA9PT0gbnVsbCkge1xuICAgIHJldHVybiB7XG4gICAgICBsZWdhbDogZmFsc2UsXG4gICAgICBpc0luZXJ0SGF6YXJkOiB0cnVlLFxuICAgICAgc2hpZWxkRGVsdGE6IC0yMCxcbiAgICAgIHJlYXNvbjogJ0Z1bGwgdmFsZW5jZSBzaGVsbCBcdTIwMTQgTm9ibGUgZ2FzZXMgYXJlIGluZXJ0IScsXG4gICAgfTtcbiAgfVxuXG4gIGNvbnN0IGRDb2wgPSB0by5jb2wgLSBmcm9tLmNvbDsgLy8gKzEgcmlnaHQgYWNyb3NzIHBlcmlvZCwgLTEgbGVmdFxuICBjb25zdCBkUm93ID0gdG8ucm93IC0gZnJvbS5yb3c7IC8vICsxIGRvd24gZ3JvdXAsIC0xIHVwIGdyb3VwXG5cbiAgLy8gQ2Fub25pY2FsIHRyZW5kIGRpcmVjdGlvbjpcbiAgLy8gSW9uaXphdGlvbiBFbmVyZ3kgJiBFbGVjdHJvbmVnYXRpdml0eSBJTkNSRUFTRSBtb3ZpbmcgUmlnaHQgKCtjb2wpIG9yIFVwICgtcm93KS5cbiAgLy8gQXRvbWljIFJhZGl1cyBJTkNSRUFTRVMgbW92aW5nIExlZnQgKC1jb2wpIG9yIERvd24gKCtyb3cpLlxuICBsZXQgdHJlbmRJbmNyZWFzZWQgPSBmYWxzZTtcbiAgaWYgKHRyZW5kID09PSAnaW9uaXphdGlvbicgfHwgdHJlbmQgPT09ICdlbGVjdHJvbmVnYXRpdml0eScpIHtcbiAgICB0cmVuZEluY3JlYXNlZCA9IGRDb2wgPiAwIHx8IGRSb3cgPCAwO1xuICB9IGVsc2Uge1xuICAgIHRyZW5kSW5jcmVhc2VkID0gZENvbCA8IDAgfHwgZFJvdyA+IDA7XG4gIH1cblxuICBjb25zdCBpc0xlZ2FsID0gZGlyZWN0aW9uID09PSAnYXNjZW5kJyA/IHRyZW5kSW5jcmVhc2VkIDogIXRyZW5kSW5jcmVhc2VkO1xuXG4gIGlmIChpc0xlZ2FsKSB7XG4gICAgaWYgKHRyZW5kID09PSAnaW9uaXphdGlvbicpIHtcbiAgICAgIGlmIChkaXJlY3Rpb24gPT09ICdhc2NlbmQnKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgbGVnYWw6IHRydWUsXG4gICAgICAgICAgc2hpZWxkRGVsdGE6IDIsXG4gICAgICAgICAgcmVhc29uOiBkQ29sID4gMFxuICAgICAgICAgICAgPyAnK1pfZWZmIFx1MjAyMiBTdHJvbmdlciBudWNsZWFyIHB1bGwgYWNyb3NzIHBlcmlvZCEnXG4gICAgICAgICAgICA6ICdcdTIyMTJTaGVsbHMgXHUyMDIyIExlc3MgZWxlY3Ryb24gc2hpZWxkaW5nIHVwIGdyb3VwIScsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICByZXR1cm4ge1xuICAgICAgICBsZWdhbDogdHJ1ZSxcbiAgICAgICAgc2hpZWxkRGVsdGE6IDIsXG4gICAgICAgIHJlYXNvbjogZENvbCA8IDBcbiAgICAgICAgICA/ICdcdTIyMTJaX2VmZiBcdTIwMjIgV2Vha2VyIG51Y2xlYXIgcHVsbCBtb3ZpbmcgbGVmdCEnXG4gICAgICAgICAgOiAnK1NoZWxscyBcdTIwMjIgTW9yZSBlbGVjdHJvbiBzaGllbGRpbmcgZG93biBncm91cCEnLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBpZiAodHJlbmQgPT09ICdyYWRpdXMnKSB7XG4gICAgICBpZiAoZGlyZWN0aW9uID09PSAnYXNjZW5kJykge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIGxlZ2FsOiB0cnVlLFxuICAgICAgICAgIHNoaWVsZERlbHRhOiAyLFxuICAgICAgICAgIHJlYXNvbjogZENvbCA8IDBcbiAgICAgICAgICAgID8gJ1x1MjIxMlpfZWZmIFx1MjAyMiBXZWFrZXIgcHVsbCBleHBhbmRzIGF0b21pYyByYWRpdXMhJ1xuICAgICAgICAgICAgOiAnK1NoZWxscyBcdTIwMjIgTmV3IGVuZXJneSBsZXZlbCBlbmxhcmdlcyBhdG9tIScsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICByZXR1cm4ge1xuICAgICAgICBsZWdhbDogdHJ1ZSxcbiAgICAgICAgc2hpZWxkRGVsdGE6IDIsXG4gICAgICAgIHJlYXNvbjogZENvbCA+IDBcbiAgICAgICAgICA/ICcrWl9lZmYgXHUyMDIyIFN0cm9uZ2VyIG51Y2xlYXIgcHVsbCBjb250cmFjdHMgcmFkaXVzISdcbiAgICAgICAgICA6ICdcdTIyMTJTaGVsbHMgXHUyMDIyIEZld2VyIGVuZXJneSBsZXZlbHMgc2hyaW5rIGF0b20hJyxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgLy8gRWxlY3Ryb25lZ2F0aXZpdHlcbiAgICBpZiAoZGlyZWN0aW9uID09PSAnYXNjZW5kJykge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgbGVnYWw6IHRydWUsXG4gICAgICAgIHNoaWVsZERlbHRhOiAyLFxuICAgICAgICByZWFzb246IGRDb2wgPiAwXG4gICAgICAgICAgPyAnK1pfZWZmIFx1MjAyMiBTdHJvbmdlciBwdWxsIG9uIGJvbmRpbmcgZWxlY3Ryb25zISdcbiAgICAgICAgICA6ICdcdTIyMTJSYWRpdXMgXHUyMDIyIE51Y2xldXMgYXR0cmFjdHMgZWxlY3Ryb25zIHRpZ2h0ZXIhJyxcbiAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICBsZWdhbDogdHJ1ZSxcbiAgICAgIHNoaWVsZERlbHRhOiAyLFxuICAgICAgcmVhc29uOiBkQ29sIDwgMFxuICAgICAgICA/ICdcdTIyMTJaX2VmZiBcdTIwMjIgV2Vha2VyIGF0dHJhY3Rpb24gZm9yIGJvbmRpbmcgZWxlY3Ryb25zISdcbiAgICAgICAgOiAnK1NoaWVsZGluZyBcdTIwMjIgT3V0ZXIgZWxlY3Ryb25zIGhlbGQgbW9yZSBsb29zZWx5IScsXG4gICAgfTtcbiAgfVxuXG4gIC8vIElsbGVnYWwgbW92ZSAoYWdhaW5zdCBhY3RpdmUgdHJlbmQpXG4gIGNvbnN0IGRyYWluID0gLTIwO1xuICBpZiAodHJlbmQgPT09ICdpb25pemF0aW9uJykge1xuICAgIGlmIChkaXJlY3Rpb24gPT09ICdhc2NlbmQnKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBsZWdhbDogZmFsc2UsXG4gICAgICAgIHNoaWVsZERlbHRhOiBkcmFpbixcbiAgICAgICAgcmVhc29uOiBkUm93ID4gMFxuICAgICAgICAgID8gJ1x1MjIxMjIwIFNoaWVsZCBcdTIwMjIgRWxlY3Ryb24gc2hpZWxkaW5nIGluY3JlYXNlZCEnXG4gICAgICAgICAgOiAnXHUyMjEyMjAgU2hpZWxkIFx1MjAyMiBXZWFrZXIgbnVjbGVhciBwdWxsIG1vdmluZyBsZWZ0IScsXG4gICAgICB9O1xuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgbGVnYWw6IGZhbHNlLFxuICAgICAgc2hpZWxkRGVsdGE6IGRyYWluLFxuICAgICAgcmVhc29uOiBkUm93IDwgMFxuICAgICAgICA/ICdcdTIyMTIyMCBTaGllbGQgXHUyMDIyIExlc3Mgc2hpZWxkaW5nIHJhaXNlZCBpb25pemF0aW9uIGVuZXJneSEnXG4gICAgICAgIDogJ1x1MjIxMjIwIFNoaWVsZCBcdTIwMjIgU3Ryb25nZXIgbnVjbGVhciBwdWxsIG1vdmluZyByaWdodCEnLFxuICAgIH07XG4gIH1cblxuICBpZiAodHJlbmQgPT09ICdyYWRpdXMnKSB7XG4gICAgaWYgKGRpcmVjdGlvbiA9PT0gJ2FzY2VuZCcpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGxlZ2FsOiBmYWxzZSxcbiAgICAgICAgc2hpZWxkRGVsdGE6IGRyYWluLFxuICAgICAgICByZWFzb246IGRDb2wgPiAwXG4gICAgICAgICAgPyAnXHUyMjEyMjAgU2hpZWxkIFx1MjAyMiBIaWdoZXIgbnVjbGVhciBjaGFyZ2Ugc2hyaW5rcyByYWRpdXMhJ1xuICAgICAgICAgIDogJ1x1MjIxMjIwIFNoaWVsZCBcdTIwMjIgRmV3ZXIgZWxlY3Ryb24gc2hlbGxzIHNocmluayByYWRpdXMhJyxcbiAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICBsZWdhbDogZmFsc2UsXG4gICAgICBzaGllbGREZWx0YTogZHJhaW4sXG4gICAgICByZWFzb246IGRDb2wgPCAwXG4gICAgICAgID8gJ1x1MjIxMjIwIFNoaWVsZCBcdTIwMjIgV2Vha2VyIHB1bGwgZXhwYW5kZWQgYXRvbWljIHJhZGl1cyEnXG4gICAgICAgIDogJ1x1MjIxMjIwIFNoaWVsZCBcdTIwMjIgQWRkZWQgZWxlY3Ryb24gc2hlbGwgZXhwYW5kZWQgcmFkaXVzIScsXG4gICAgfTtcbiAgfVxuXG4gIC8vIEVsZWN0cm9uZWdhdGl2aXR5IGlsbGVnYWxcbiAgcmV0dXJuIHtcbiAgICBsZWdhbDogZmFsc2UsXG4gICAgc2hpZWxkRGVsdGE6IGRyYWluLFxuICAgIHJlYXNvbjogZFJvdyA+IDBcbiAgICAgID8gJ1x1MjIxMjIwIFNoaWVsZCBcdTIwMjIgR3JlYXRlciBzaGllbGRpbmcgd2Vha2VucyBlbGVjdHJvbiBwdWxsISdcbiAgICAgIDogJ1x1MjIxMjIwIFNoaWVsZCBcdTIwMjIgTG93ZXIgbnVjbGVhciBjaGFyZ2UgcmVkdWNlcyBFTiEnLFxuICB9O1xufVxuXG4vKipcbiAqIDYgQ3JhZnRlZCBFeHBlZGl0aW9uIFNlY3RvcnMgY292ZXJpbmcgSW9uaXphdGlvbiBFbmVyZ3ksIEF0b21pYyBSYWRpdXMsIGFuZCBFbGVjdHJvbmVnYXRpdml0eVxuICogaW4gYm90aCBBc2NlbmRpbmcgYW5kIERlc2NlbmRpbmcgbWlzc2lvbnMuIEV2ZXJ5IGNyeXN0YWwgY2hhaW4gaXMgcmVhY2hhYmxlIGFsb25nIGxlZ2FsIHBhdGhzIVxuICovXG5leHBvcnQgY29uc3QgU0VDVE9SUzogU2VjdG9yQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnSW9uaXphdGlvbiBBc2NlbnQnLFxuICAgIHNob3J0TGFiZWw6ICdTMTogSUUgXHUyMTkxJyxcbiAgICB0cmVuZDogJ2lvbml6YXRpb24nLFxuICAgIGRpcmVjdGlvbjogJ2FzY2VuZCcsXG4gICAgc3RhcnRTeW1ib2w6ICdSYicsXG4gICAgLy8gTGVnYWwgcGF0aDogcmlnaHQgKCtjb2wpIG9yIHVwICgtcm93KVxuICAgIC8vIFJiKDAsNCktPksoMCwzKS0+Q2EoMSwzKS0+TWcoMSwyKS0+U2koMywyKS0+UCg0LDIpLT5PKDUsMSktPkYoNiwxKS0+TmUoNywxKS0+SGUoNywwKVxuICAgIGNyeXN0YWxzOiBbJ0NhJywgJ1NpJywgJ08nLCAnTmUnXSxcbiAgICBpc290b3BlczogWydNZycsICdQJ10sXG4gICAgdXBncmFkZVRpbGU6ICdLJyxcbiAgICB0YWtlYXdheTogJ0lvbml6YXRpb24gZW5lcmd5IGNsaW1icyBcdTIxOTIgcmlnaHQgYWNyb3NzIHBlcmlvZHMgKHN0cm9uZ2VyIG51Y2xlYXIgY2hhcmdlKSBhbmQgXHUyMTkxIHVwIGdyb3VwcyAobGVzcyBlbGVjdHJvbiBzaGllbGRpbmcpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnQXRvbWljIFN3ZWxsJyxcbiAgICBzaG9ydExhYmVsOiAnUzI6IFJhZGl1cyBcdTIxOTEnLFxuICAgIHRyZW5kOiAncmFkaXVzJyxcbiAgICBkaXJlY3Rpb246ICdhc2NlbmQnLFxuICAgIHN0YXJ0U3ltYm9sOiAnTmUnLFxuICAgIC8vIExlZ2FsIHBhdGg6IGxlZnQgKC1jb2wpIG9yIGRvd24gKCtyb3cpXG4gICAgLy8gTmUoNywxKS0+Rig2LDEpLT5TKDUsMiktPlAoNCwyKS0+R2UoMywzKS0+R2EoMiwzKS0+U3IoMSw0KS0+UmIoMCw0KVxuICAgIGNyeXN0YWxzOiBbJ0YnLCAnUCcsICdHYScsICdTcicsICdSYiddLFxuICAgIGlzb3RvcGVzOiBbJ1MnLCAnR2UnLCAnQ2EnXSxcbiAgICB1cGdyYWRlVGlsZTogJ08nLFxuICAgIHRha2Vhd2F5OiAnQXRvbWljIHJhZGl1cyBzd2VsbHMgXHUyMTkwIGxlZnQgYWNyb3NzIHBlcmlvZHMgKHdlYWtlciBudWNsZWFyIHB1bGwpIGFuZCBcdTIxOTMgZG93biBncm91cHMgKGFkZGl0aW9uYWwgZWxlY3Ryb24gc2hlbGxzKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ0VsZWN0cm9uZWdhdGl2aXR5IFJpZGdlJyxcbiAgICBzaG9ydExhYmVsOiAnUzM6IEVOIFx1MjE5MScsXG4gICAgdHJlbmQ6ICdlbGVjdHJvbmVnYXRpdml0eScsXG4gICAgZGlyZWN0aW9uOiAnYXNjZW5kJyxcbiAgICBzdGFydFN5bWJvbDogJ1JiJyxcbiAgICAvLyBMZWdhbCBwYXRoOiByaWdodCAoK2NvbCkgb3IgdXAgKC1yb3cpLCBhdm9pZGluZyBHcm91cCAxOCBub2JsZSBnYXNlc1xuICAgIGNyeXN0YWxzOiBbJ1NyJywgJ0FsJywgJ1AnLCAnTycsICdGJ10sXG4gICAgaXNvdG9wZXM6IFsnQ2EnLCAnU2knLCAnUycsICdDbCddLFxuICAgIHVwZ3JhZGVUaWxlOiAnTWcnLFxuICAgIHRha2Vhd2F5OiAnRWxlY3Ryb25lZ2F0aXZpdHkgcGVha3MgYXQgRmx1b3JpbmUgKDMuOTgpIFx1MjAxNCBzbWFsbCByYWRpdXMgKyBzdHJvbmcgbnVjbGVhciBjaGFyZ2UuIE5vYmxlIGdhc2VzIGhhdmUgZnVsbCBzaGVsbHMgYW5kIHN0YXkgaW5lcnQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIG5hbWU6ICdJb25pemF0aW9uIERlc2NlbnQnLFxuICAgIHNob3J0TGFiZWw6ICdTNDogSUUgXHUyMTkzJyxcbiAgICB0cmVuZDogJ2lvbml6YXRpb24nLFxuICAgIGRpcmVjdGlvbjogJ2Rlc2NlbmQnLFxuICAgIHN0YXJ0U3ltYm9sOiAnSGUnLFxuICAgIC8vIExlZ2FsIHBhdGg6IGxlZnQgKC1jb2wpIG9yIGRvd24gKCtyb3cpXG4gICAgLy8gSGUoNywwKS0+TmUoNywxKS0+Q2woNiwyKS0+Uyg1LDIpLT5Bcyg0LDMpLT5HZSgzLDMpLT5JbigyLDQpLT5TcigxLDQpLT5SYigwLDQpXG4gICAgY3J5c3RhbHM6IFsnQ2wnLCAnQXMnLCAnSW4nLCAnU3InLCAnUmInXSxcbiAgICBpc290b3BlczogWydBcicsICdTZScsICdTbicsICdLJ10sXG4gICAgdGFrZWF3YXk6ICdEZXNjZW5kaW5nIGlvbml6YXRpb24gZW5lcmd5IG1vdmVzIFx1MjE5MyBkb3duIGdyb3VwcyAobW9yZSBzaGllbGRpbmcpIGFuZCBcdTIxOTAgbGVmdCBhY3Jvc3MgcGVyaW9kcyAod2Vha2VyIG51Y2xlYXIgcHVsbCkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIG5hbWU6ICdSYWRpdXMgQ29udHJhY3Rpb24nLFxuICAgIHNob3J0TGFiZWw6ICdTNTogUmFkaXVzIFx1MjE5MycsXG4gICAgdHJlbmQ6ICdyYWRpdXMnLFxuICAgIGRpcmVjdGlvbjogJ2Rlc2NlbmQnLFxuICAgIHN0YXJ0U3ltYm9sOiAnUmInLFxuICAgIC8vIExlZ2FsIHBhdGg6IHJpZ2h0ICgrY29sKSBvciB1cCAoLXJvdylcbiAgICBjcnlzdGFsczogWydLJywgJ01nJywgJ1NpJywgJ04nLCAnRicsICdIZSddLFxuICAgIGlzb3RvcGVzOiBbJ0NhJywgJ0FsJywgJ1AnLCAnTycsICdOZSddLFxuICAgIHRha2Vhd2F5OiAnQXRvbWljIHJhZGl1cyBjb250cmFjdHMgXHUyMTkyIHJpZ2h0IGFjcm9zcyBhIHBlcmlvZCBhcyBwcm90b25zIHB1bGwgZWxlY3Ryb25zIGNsb3NlciwgYW5kIFx1MjE5MSB1cCBhIGdyb3VwIHdpdGggZmV3ZXIgc2hlbGxzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBuYW1lOiAnTWFzdGVyIFBlYWsgRXhwZWRpdGlvbicsXG4gICAgc2hvcnRMYWJlbDogJ1M2OiBNYXN0ZXIgRU4gXHUyMTkxJyxcbiAgICB0cmVuZDogJ2VsZWN0cm9uZWdhdGl2aXR5JyxcbiAgICBkaXJlY3Rpb246ICdhc2NlbmQnLFxuICAgIHN0YXJ0U3ltYm9sOiAnUmInLFxuICAgIC8vIFRvdWdoZXIgaXNvdG9wZSBsYXlvdXQsIDYgY3J5c3RhbHMgYWNyb3NzIHRoZSB3aG9sZSB0YWJsZVxuICAgIGNyeXN0YWxzOiBbJ0snLCAnR2EnLCAnU2knLCAnTicsICdPJywgJ0YnXSxcbiAgICBpc290b3BlczogWydOYScsICdDYScsICdHZScsICdQJywgJ1MnLCAnQycsICdDbCddLFxuICAgIHRha2Vhd2F5OiAnTWFzdGVyeSBhY2hpZXZlZCEgWW91IG5hdmlnYXRlZCBhbGwgdGhyZWUgcGVyaW9kaWMgdHJlbmRzIGFjcm9zcyBzLWJsb2NrIGFuZCBwLWJsb2NrIHBlYWtzLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB0eXBlIHsgUGVyc2lzdGVudFByb2dyZXNzIH0gZnJvbSAnLi90eXBlcy5qcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3BlcmlvZGljX3BlYWtfcHJvZ3Jlc3NfdjEnO1xuXG5jb25zdCBERUZBVUxUX1BST0dSRVNTOiBQZXJzaXN0ZW50UHJvZ3Jlc3MgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgaGlnaGVzdFNlY3RvcjogMCxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5mdW5jdGlvbiByZWFkTG9jYWxGYWxsYmFjayhrZXk6IHN0cmluZyk6IHVua25vd24ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICAgIHJldHVybiByYXcgPyBKU09OLnBhcnNlKHJhdykgOiBudWxsO1xuICB9IGNhdGNoIHtcbiAgICBjb25zdCByYXcgPSBtZW1vcnlGYWxsYmFjay5nZXQoa2V5KTtcbiAgICByZXR1cm4gcmF3ID8gSlNPTi5wYXJzZShyYXcpIDogbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsRmFsbGJhY2soa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gIH0gY2F0Y2gge1xuICAgIG1lbW9yeUZhbGxiYWNrLnNldChrZXksIHNlcmlhbGl6ZWQpO1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUHJvZ3Jlc3MoKTogUHJvbWlzZTxQZXJzaXN0ZW50UHJvZ3Jlc3M+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgY29uc3QgcmF3ID0gc3RvcmFnZVxuICAgICAgPyBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICAgIHN0b3JhZ2UuZ2V0PFBhcnRpYWw8UGVyc2lzdGVudFByb2dyZXNzPj4oU1RPUkFHRV9LRVksIHVuZGVmaW5lZCksXG4gICAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICAgIF0pXG4gICAgICA6IChyZWFkTG9jYWxGYWxsYmFjayhTVE9SQUdFX0tFWSkgYXMgUGFydGlhbDxQZXJzaXN0ZW50UHJvZ3Jlc3M+IHwgbnVsbCk7XG5cbiAgICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgICAgcmV0dXJuIHsgLi4uREVGQVVMVF9QUk9HUkVTUyB9O1xuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5oaWdoU2NvcmUpKSA6IDAsXG4gICAgICBoaWdoZXN0U2VjdG9yOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hlc3RTZWN0b3IpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5oaWdoZXN0U2VjdG9yKSkgOiAwLFxuICAgICAgbXV0ZWQ6IEJvb2xlYW4ocmF3Lm11dGVkKSxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1BST0dSRVNTIH07XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVQcm9ncmVzcyhwcm9ncmVzczogUGVyc2lzdGVudFByb2dyZXNzKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChzdG9yYWdlKSB7XG4gICAgICBhd2FpdCBzdG9yYWdlLnNldChTVE9SQUdFX0tFWSwgcHJvZ3Jlc3MpO1xuICAgIH0gZWxzZSB7XG4gICAgICB3cml0ZUxvY2FsRmFsbGJhY2soU1RPUkFHRV9LRVksIHByb2dyZXNzKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE5ldmVyIGJyZWFrIGdhbWVwbGF5IG9uIHN0b3JhZ2UgZXJyb3JcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXRQcm9ncmVzczogKCkgPT4gUGVyc2lzdGVudFByb2dyZXNzKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHsgW1NUT1JBR0VfS0VZXTogZ2V0UHJvZ3Jlc3MoKSB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaGFwdGljUHVsc2UobXMgPSAxNCk6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiB0eXBlb2YgbmF2aWdhdG9yLnZpYnJhdGUgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlKG1zKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBvbiB1bnN1cHBvcnRlZCBwbGF0Zm9ybXNcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNDb2Fyc2VQb2ludGVyKCk6IGJvb2xlYW4ge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGdldFRyZW5kRGlzcGxheVZhbHVlLCBnZXRUcmVuZExhYmVsLCBnZXRUcmVuZFJ1bGVIaW50LCBTRUNUT1JTIH0gZnJvbSAnLi9wZXJpb2RpY0RhdGEuanMnO1xuaW1wb3J0IHsgaXNDb2Fyc2VQb2ludGVyIH0gZnJvbSAnLi9wbGF0Zm9ybS5qcyc7XG5pbXBvcnQgdHlwZSB7IEVsZW1lbnREYXRhLCBHYW1lU25hcHNob3QsIFNjcmVlblN0YXRlIH0gZnJvbSAnLi90eXBlcy5qcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKHNlY3RvckluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uTmV4dFNlY3RvcjogKCkgPT4gdm9pZDtcbiAgb25SZXBsYXlTZWN0b3I6ICgpID0+IHZvaWQ7XG4gIG9uUmV0dXJuVGl0bGU6ICgpID0+IHZvaWQ7XG4gIG9uU2hpZWxkQnVyc3Q6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVIZWxwOiAob3BlbjogYm9vbGVhbikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQm90dG9tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ib3R0b20nKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsZWFyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGVhci1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2FtZW92ZXJPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoZWxwT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoZWxwLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZFNlY3RvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2VjdG9yJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTWlzc2lvblRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taXNzaW9uLXRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkTWlzc2lvblJ1bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1pc3Npb24tcnVsZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZENyeXN0YWxzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jcnlzdGFscycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkRWxaID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1lbC16JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkRWxTeW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWVsLXN5bScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEVsTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZWwtbmFtZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEVsVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1lbC12YWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRFbFNwZWMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWVsLXNwZWMnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZFNoaWVsZFBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2hpZWxkLXBjdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNoaWVsZEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNoaWVsZC1maWxsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnVyc3RCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hpZWxkLWJ1cnN0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ1cnN0TGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnVyc3QtbGFiZWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidXJzdFN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidXJzdC1zdWInKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGZlZWRiYWNrVG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stdG9hc3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSGVscCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGVscCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNsb3NlSGVscCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtaGVscCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHRTZWN0b3IgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtc2VjdG9yJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVwbGF5U2VjdG9yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXktc2VjdG9yJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmV0cnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJldHJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTWVudSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWVudScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHNlY3RvclBpbGxzQ29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlY3Rvci1waWxscycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlQ29udHJvbHNIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvbnRyb2xzLWhpbnQnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGNsZWFyS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLWtpY2tlcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsZWFyVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xlYXItdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbGVhclRha2Vhd2F5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLXRha2Vhd2F5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2xlYXJTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGVhci1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsZWFyQWNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLWFjYycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsZWFyQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGVhci1iZXN0JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnb1Njb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ29DcnlzdGFscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1jcnlzdGFscycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdvQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1iZXN0JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzZWxlY3RlZFNlY3RvciA9IDA7XG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpc1JlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBIdWRDYWxsYmFja3M7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmJ1aWxkU2VjdG9yUGlsbHMoKTtcbiAgICB0aGlzLnVwZGF0ZVBvaW50ZXJDb3B5KCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBvaW50ZXJDb3B5KCk6IHZvaWQge1xuICAgIGlmIChpc0NvYXJzZVBvaW50ZXIoKSkge1xuICAgICAgdGhpcy50aXRsZUNvbnRyb2xzSGludC5pbm5lckhUTUwgPVxuICAgICAgICAnPHNwYW4+PHN0cm9uZz5UYXAgVGlsZSAvIFN3aXBlPC9zdHJvbmc+IE1vdmUgUm92ZXI8L3NwYW4+PHNwYW4+PHN0cm9uZz5TaGllbGQgQnV0dG9uPC9zdHJvbmc+IEJsb2NrIERyYWluPC9zcGFuPic7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNlY3RvclBpbGxzKCk6IHZvaWQge1xuICAgIHRoaXMuc2VjdG9yUGlsbHNDb250YWluZXIuaW5uZXJIVE1MID0gJyc7XG4gICAgU0VDVE9SUy5mb3JFYWNoKChzZWMsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBzZWN0b3ItcGlsbCR7aWR4ID09PSB0aGlzLnNlbGVjdGVkU2VjdG9yID8gJyBzZWxlY3RlZCcgOiAnJ31gO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gc2VjLnNob3J0TGFiZWw7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRTZWN0b3IgPSBpZHg7XG4gICAgICAgIHRoaXMucmVmcmVzaFNlY3RvclBpbGxzKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuc2VjdG9yUGlsbHNDb250YWluZXIuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFNlY3RvclBpbGxzKCk6IHZvaWQge1xuICAgIGNvbnN0IGNoaWxkcmVuID0gQXJyYXkuZnJvbSh0aGlzLnNlY3RvclBpbGxzQ29udGFpbmVyLmNoaWxkcmVuKTtcbiAgICBjaGlsZHJlbi5mb3JFYWNoKChlbCwgaWR4KSA9PiB7XG4gICAgICBlbC5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIGlkeCA9PT0gdGhpcy5zZWxlY3RlZFNlY3Rvcik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc1JlYWR5KSByZXR1cm47XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KHRoaXMuc2VsZWN0ZWRTZWN0b3IpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXJzdEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2hpZWxkQnVyc3QoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5IZWxwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oZWxwT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdodWQtaGlkZGVuJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZUhlbHAodHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNsb3NlSGVscC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGVscE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVIZWxwKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTmV4dFNlY3Rvci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTmV4dFNlY3RvcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXBsYXlTZWN0b3IuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlcGxheVNlY3RvcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXRyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVwbGF5U2VjdG9yKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk1lbnUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJldHVyblRpdGxlKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0UmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5pc1JlYWR5ID0gdHJ1ZTtcbiAgICB0aGlzLmJ0blN0YXJ0LnNldEF0dHJpYnV0ZSgnZGF0YS1nYXRlJywgJ3JlYWR5Jyk7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdMQVVOQ0ggUk9WRVInO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVWaXN1YWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBwdWJsaWMgc2V0U2NyZWVuKHNjcmVlbjogU2NyZWVuU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBwbGF5aW5nID0gc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgnaHVkLWhpZGRlbicsICFwbGF5aW5nKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgIXBsYXlpbmcpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCBzY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMuY2xlYXJPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCBzY3JlZW4gIT09ICdzZWN0b3JfY2xlYXInKTtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgc2NyZWVuICE9PSAnZ2FtZW92ZXInKTtcbiAgICBpZiAoc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuaGVscE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVIdWQoc3RhdGU6IEdhbWVTbmFwc2hvdCwgZWxlbWVudDogRWxlbWVudERhdGEpOiB2b2lkIHtcbiAgICBjb25zdCBhcnJvdyA9IHN0YXRlLmRpcmVjdGlvbiA9PT0gJ2FzY2VuZCcgPyAnXHUyMTkxJyA6ICdcdTIxOTMnO1xuICAgIGNvbnN0IHZlcmIgPSBzdGF0ZS5kaXJlY3Rpb24gPT09ICdhc2NlbmQnID8gJ0NMSU1CJyA6ICdERVNDRU5EJztcbiAgICB0aGlzLmh1ZFNlY3Rvci50ZXh0Q29udGVudCA9IGBTRUNUT1IgJHtzdGF0ZS5zZWN0b3JJbmRleCArIDF9LyR7U0VDVE9SUy5sZW5ndGh9YDtcbiAgICB0aGlzLmh1ZE1pc3Npb25UaXRsZS50ZXh0Q29udGVudCA9IGAke3ZlcmJ9ICR7Z2V0VHJlbmRMYWJlbChzdGF0ZS50cmVuZCl9ICR7YXJyb3d9YDtcbiAgICB0aGlzLmh1ZE1pc3Npb25SdWxlLnRleHRDb250ZW50ID0gZ2V0VHJlbmRSdWxlSGludChzdGF0ZS50cmVuZCwgc3RhdGUuZGlyZWN0aW9uKTtcbiAgICB0aGlzLmh1ZENyeXN0YWxzLnRleHRDb250ZW50ID0gYFx1MjVDNiAke3N0YXRlLmNyeXN0YWxzQ29sbGVjdGVkfSAvICR7c3RhdGUuY3J5c3RhbHNUb3RhbH1gO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5zY29yZX1gO1xuXG4gICAgdGhpcy5odWRFbFoudGV4dENvbnRlbnQgPSBgJHtlbGVtZW50Lnp9YDtcbiAgICB0aGlzLmh1ZEVsU3ltLnRleHRDb250ZW50ID0gZWxlbWVudC5zeW1ib2w7XG4gICAgdGhpcy5odWRFbE5hbWUudGV4dENvbnRlbnQgPSBgJHtlbGVtZW50Lm5hbWV9YDtcbiAgICBjb25zdCB0cmVuZFByZWZpeCA9XG4gICAgICBzdGF0ZS50cmVuZCA9PT0gJ2lvbml6YXRpb24nID8gJ0lFJyA6IHN0YXRlLnRyZW5kID09PSAncmFkaXVzJyA/ICdSYWRpdXMnIDogJ0VOJztcbiAgICB0aGlzLmh1ZEVsVmFsLnRleHRDb250ZW50ID0gYCR7dHJlbmRQcmVmaXh9OiAke2dldFRyZW5kRGlzcGxheVZhbHVlKGVsZW1lbnQsIHN0YXRlLnRyZW5kKX1gO1xuICAgIHRoaXMuaHVkRWxTcGVjLnRleHRDb250ZW50ID1cbiAgICAgIHN0YXRlLnNwZWN0cm9tZXRlckxldmVsID09PSAwXG4gICAgICAgID8gJ1NQRUNUUk9NRVRFUiBNay4wJ1xuICAgICAgICA6IHN0YXRlLnNwZWN0cm9tZXRlckxldmVsID09PSAxXG4gICAgICAgICAgPyAnU1BFQ1RST01FVEVSIE1rLkkgXHUyMDIyIEFSUk9XUydcbiAgICAgICAgICA6ICdTUEVDVFJPTUVURVIgTWsuSUkgXHUyMDIyIEZVTEwgU0NBTic7XG5cbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKHN0YXRlLnNoaWVsZCAvIHN0YXRlLm1heFNoaWVsZCkgKiAxMDApKSk7XG4gICAgdGhpcy5odWRTaGllbGRQY3QudGV4dENvbnRlbnQgPSBgJHtwY3R9JWA7XG4gICAgdGhpcy5odWRTaGllbGRGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgIGlmIChwY3QgPD0gMzApIHtcbiAgICAgIHRoaXMuaHVkU2hpZWxkRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2ZmNGI1YywgI2ZmOGYzZiknO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUuc2hpZWxkQnVyc3RBY3RpdmUpIHtcbiAgICAgIHRoaXMuaHVkU2hpZWxkRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2ZmYmYzYywgI2ZmZjE5OSknO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZFNoaWVsZEZpbGwuc3R5bGUuYmFja2dyb3VuZCA9ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICMyN2M4ZmYsICMzOGU4OWUpJztcbiAgICB9XG5cbiAgICBjb25zdCB0b3VjaCA9IGlzQ29hcnNlUG9pbnRlcigpO1xuICAgIGlmIChzdGF0ZS5zaGllbGRCdXJzdEFjdGl2ZSkge1xuICAgICAgdGhpcy5idXJzdEJ0bi5jbGFzc05hbWUgPSAnYWN0aXZlJztcbiAgICAgIHRoaXMuYnVyc3RMYWJlbC50ZXh0Q29udGVudCA9ICdTSElFTEQgQUNUSVZFJztcbiAgICAgIHRoaXMuYnVyc3RTdWIudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5zaGllbGRCdXJzdFJlbWFpbmluZy50b0ZpeGVkKDEpfXMgSU1NVU5FYDtcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnNoaWVsZEJ1cnN0Q29vbGRvd24gPiAwLjA1KSB7XG4gICAgICB0aGlzLmJ1cnN0QnRuLmNsYXNzTmFtZSA9ICdjb29sZG93bic7XG4gICAgICB0aGlzLmJ1cnN0TGFiZWwudGV4dENvbnRlbnQgPSAnUkVDSEFSR0lORyc7XG4gICAgICB0aGlzLmJ1cnN0U3ViLnRleHRDb250ZW50ID0gYCR7TWF0aC5jZWlsKHN0YXRlLnNoaWVsZEJ1cnN0Q29vbGRvd24pfXNgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJ1cnN0QnRuLmNsYXNzTmFtZSA9ICdyZWFkeSc7XG4gICAgICB0aGlzLmJ1cnN0TGFiZWwudGV4dENvbnRlbnQgPSAnU0hJRUxEIEJVUlNUJztcbiAgICAgIHRoaXMuYnVyc3RTdWIudGV4dENvbnRlbnQgPSB0b3VjaCA/ICdUQVAgUkVBRFknIDogJ1tTUEFDRV0gUkVBRFknO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCB0b25lOiAnZ29vZCcgfCAnYmFkJyB8ICdpbmZvJyA9ICdpbmZvJyk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tUb2FzdC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5mZWVkYmFja1RvYXN0LmNsYXNzTmFtZSA9IGBodWQtcGxhdGUgc2hvdyAke3RvbmV9YDtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuZmVlZGJhY2tUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgfSwgMjIwMCk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1NlY3RvckNsZWFyKFxuICAgIHNlY3RvckluZGV4OiBudW1iZXIsXG4gICAgc2NvcmU6IG51bWJlcixcbiAgICBhY2N1cmFjeVBjdDogbnVtYmVyLFxuICAgIGJlc3RTY29yZTogbnVtYmVyLFxuICAgIHRha2Vhd2F5OiBzdHJpbmdcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgaXNGaW5hbCA9IHNlY3RvckluZGV4ID49IFNFQ1RPUlMubGVuZ3RoIC0gMTtcbiAgICB0aGlzLmNsZWFyS2lja2VyLnRleHRDb250ZW50ID0gaXNGaW5hbCA/ICdFWFBFRElUSU9OIENPTVBMRVRFJyA6IGBTRUNUT1IgJHtzZWN0b3JJbmRleCArIDF9IENMRUFSRURgO1xuICAgIHRoaXMuY2xlYXJUaXRsZS50ZXh0Q29udGVudCA9IGlzRmluYWwgPyAnTUFTVEVSIE5BVklHQVRPUicgOiBTRUNUT1JTW3NlY3RvckluZGV4XS5uYW1lLnRvVXBwZXJDYXNlKCk7XG4gICAgdGhpcy5jbGVhclRha2Vhd2F5LnRleHRDb250ZW50ID0gdGFrZWF3YXk7XG4gICAgdGhpcy5jbGVhclNjb3JlLnRleHRDb250ZW50ID0gYCR7c2NvcmV9YDtcbiAgICB0aGlzLmNsZWFyQWNjLnRleHRDb250ZW50ID0gYCR7YWNjdXJhY3lQY3R9JWA7XG4gICAgdGhpcy5jbGVhckJlc3QudGV4dENvbnRlbnQgPSBgJHtiZXN0U2NvcmV9YDtcbiAgICB0aGlzLmJ0bk5leHRTZWN0b3IudGV4dENvbnRlbnQgPSBpc0ZpbmFsID8gJ1BMQVkgQUdBSU4nIDogJ05FWFQgU0VDVE9SJztcbiAgICB0aGlzLnNldFNjcmVlbignc2VjdG9yX2NsZWFyJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVPdmVyKHNjb3JlOiBudW1iZXIsIGNyeXN0YWxzQ29sbGVjdGVkOiBudW1iZXIsIGNyeXN0YWxzVG90YWw6IG51bWJlciwgYmVzdFNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmdvU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzY29yZX1gO1xuICAgIHRoaXMuZ29DcnlzdGFscy50ZXh0Q29udGVudCA9IGAke2NyeXN0YWxzQ29sbGVjdGVkfS8ke2NyeXN0YWxzVG90YWx9YDtcbiAgICB0aGlzLmdvQmVzdC50ZXh0Q29udGVudCA9IGAke2Jlc3RTY29yZX1gO1xuICAgIHRoaXMuc2V0U2NyZWVuKCdnYW1lb3ZlcicpO1xuICB9XG59XG4iLCAiaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFdhcm11cE9wdGlvbnMge1xuICByZW5kZXJlcjogVEhSRUUuV2ViR0xSZW5kZXJlcjtcbiAgc2NlbmU6IFRIUkVFLlNjZW5lO1xuICBjYW1lcmE6IFRIUkVFLkNhbWVyYTtcbiAgdGV4dHVyZXM/OiBUSFJFRS5UZXh0dXJlW107XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiB3YXJtdXBTaGFkZXJzKHtcbiAgcmVuZGVyZXIsXG4gIHNjZW5lLFxuICBjYW1lcmEsXG4gIHRleHR1cmVzID0gW10sXG59OiBXYXJtdXBPcHRpb25zKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHNhdmVkU3RhdGU6IEFycmF5PHtcbiAgICBvYmo6IFRIUkVFLk9iamVjdDNEO1xuICAgIHZpc2libGU6IGJvb2xlYW47XG4gICAgZnJ1c3R1bUN1bGxlZDogYm9vbGVhbjtcbiAgfT4gPSBbXTtcblxuICBjb25zdCBsaXZlVmlzaWJsZUxpZ2h0cyA9IG5ldyBTZXQ8VEhSRUUuTGlnaHQ+KCk7XG4gIHNjZW5lLnRyYXZlcnNlVmlzaWJsZSgob2JqKSA9PiB7XG4gICAgaWYgKG9iaiBpbnN0YW5jZW9mIFRIUkVFLkxpZ2h0KSBsaXZlVmlzaWJsZUxpZ2h0cy5hZGQob2JqKTtcbiAgfSk7XG5cbiAgdHJ5IHtcbiAgICBzY2VuZS50cmF2ZXJzZSgob2JqKSA9PiB7XG4gICAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuTGlnaHQpIHtcbiAgICAgICAgaWYgKG9iai52aXNpYmxlICYmICFsaXZlVmlzaWJsZUxpZ2h0cy5oYXMob2JqKSkge1xuICAgICAgICAgIHNhdmVkU3RhdGUucHVzaCh7IG9iaiwgdmlzaWJsZTogb2JqLnZpc2libGUsIGZydXN0dW1DdWxsZWQ6IG9iai5mcnVzdHVtQ3VsbGVkIH0pO1xuICAgICAgICAgIG9iai52aXNpYmxlID0gZmFsc2U7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKG9iaiBpbnN0YW5jZW9mIFRIUkVFLkNhbWVyYSkgcmV0dXJuO1xuICAgICAgaWYgKCFvYmoudmlzaWJsZSB8fCBvYmouZnJ1c3R1bUN1bGxlZCkge1xuICAgICAgICBzYXZlZFN0YXRlLnB1c2goeyBvYmosIHZpc2libGU6IG9iai52aXNpYmxlLCBmcnVzdHVtQ3VsbGVkOiBvYmouZnJ1c3R1bUN1bGxlZCB9KTtcbiAgICAgICAgb2JqLnZpc2libGUgPSB0cnVlO1xuICAgICAgICBvYmouZnJ1c3R1bUN1bGxlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCB0ZXggb2YgdGV4dHVyZXMpIHtcbiAgICAgIHJlbmRlcmVyLmluaXRUZXh0dXJlKHRleCk7XG4gICAgfVxuXG4gICAgYXdhaXQgcmVuZGVyZXIuY29tcGlsZUFzeW5jKHNjZW5lLCBjYW1lcmEpO1xuICAgIHJlbmRlcmVyLnJlbmRlcihzY2VuZSwgY2FtZXJhKTtcbiAgICBhd2FpdCBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHJlc29sdmUoKSkpO1xuICB9IGZpbmFsbHkge1xuICAgIGZvciAoY29uc3QgZW50cnkgb2Ygc2F2ZWRTdGF0ZSkge1xuICAgICAgZW50cnkub2JqLnZpc2libGUgPSBlbnRyeS52aXNpYmxlO1xuICAgICAgZW50cnkub2JqLmZydXN0dW1DdWxsZWQgPSBlbnRyeS5mcnVzdHVtQ3VsbGVkO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB7IE9yYml0Q29udHJvbHMgfSBmcm9tICd0aHJlZS9hZGRvbnMvY29udHJvbHMvT3JiaXRDb250cm9scy5qcyc7XG5pbXBvcnQgeyBHTFRGTG9hZGVyIH0gZnJvbSAndGhyZWUvYWRkb25zL2xvYWRlcnMvR0xURkxvYWRlci5qcyc7XG5pbXBvcnQge1xuICBFTEVNRU5UUyxcbiAgR1JPVVBfTEFCRUxTLFxuICBldmFsdWF0ZU1vdmUsXG4gIGdldE5vcm1hbGl6ZWRFbGV2YXRpb24sXG4gIGdldFRyZW5kU2hvcnRWYWx1ZSxcbn0gZnJvbSAnLi9wZXJpb2RpY0RhdGEuanMnO1xuaW1wb3J0IHR5cGUgeyBFbGVtZW50RGF0YSwgVGlsZVJ1bnRpbWUsIFRyZW5kRGlyZWN0aW9uLCBUcmVuZFR5cGUgfSBmcm9tICcuL3R5cGVzLmpzJztcblxuY29uc3QgVElMRV9TUEFDSU5HID0gMS42MjtcbmNvbnN0IEJMT0NLX0dBUCA9IDAuNDQ7IC8vIFZpc3VhbCBzLWJsb2NrIC8gcC1ibG9jayBQZXJpb2RpYyBUYWJsZSBzZXBhcmF0aW9uXG5jb25zdCBCQVNFX1kgPSAwLjA7XG5jb25zdCBNSU5fSEVJR0hUID0gMC40NTtcbmNvbnN0IE1BWF9IRUlHSFQgPSAzLjE1O1xuXG5pbnRlcmZhY2UgVGlsZVZpc3VhbCB7XG4gIHJ1bnRpbWU6IFRpbGVSdW50aW1lO1xuICBncm91cDogVEhSRUUuR3JvdXA7XG4gIHBpbGxhck1lc2g6IFRIUkVFLk1lc2g7XG4gIHBpbGxhck1hdDogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWw7XG4gIGNhcE1lc2g6IFRIUkVFLk1lc2g7XG4gIGlzb3RvcGVSaW5nOiBUSFJFRS5NZXNoO1xuICBpc290b3BlUmluZ01hdDogVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWw7XG4gIGJlYWNvblNwcml0ZTogVEhSRUUuU3ByaXRlO1xuICBiZWFjb25DYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBiZWFjb25UZXg6IFRIUkVFLkNhbnZhc1RleHR1cmU7XG4gIGNyeXN0YWxNZXNoOiBUSFJFRS5PYmplY3QzRCB8IG51bGw7XG4gIGNyeXN0YWxCZWFtOiBUSFJFRS5NZXNoIHwgbnVsbDtcbiAgdXBncmFkZU1lc2g6IFRIUkVFLk9iamVjdDNEIHwgbnVsbDtcbiAgYmFzZUNvbG9yOiBUSFJFRS5Db2xvcjtcbiAgdGFyZ2V0Q29sb3I6IFRIUkVFLkNvbG9yO1xufVxuXG5pbnRlcmZhY2UgQnVyc3RQYXJ0aWNsZSB7XG4gIG1lc2g6IFRIUkVFLk1lc2g7XG4gIHZlbDogVEhSRUUuVmVjdG9yMztcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIFBlcmlvZGljV29ybGQge1xuICBwdWJsaWMgcmVhZG9ubHkgc2NlbmU6IFRIUkVFLlNjZW5lO1xuICBwdWJsaWMgcmVhZG9ubHkgY2FtZXJhOiBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYTtcbiAgcHVibGljIHJlYWRvbmx5IHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICBwdWJsaWMgcmVhZG9ubHkgY29udHJvbHM6IE9yYml0Q29udHJvbHM7XG5cbiAgcHJpdmF0ZSB0aWxlcyA9IG5ldyBNYXA8c3RyaW5nLCBUaWxlVmlzdWFsPigpO1xuICBwcml2YXRlIHRpbGVQaWNrTWVzaGVzOiBUSFJFRS5NZXNoW10gPSBbXTtcbiAgcHJpdmF0ZSByb3ZlclJvb3QgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgcHJpdmF0ZSBzcGVjdHJvbWV0ZXJEaXNoOiBUSFJFRS5PYmplY3QzRCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNoaWVsZERvbWU6IFRIUkVFLk1lc2g7XG4gIHByaXZhdGUgc2hpZWxkRG9tZU1hdDogVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWw7XG4gIHByaXZhdGUgaG92ZXJSaW5nOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIGFtYmllbnRNb3RlczogVEhSRUUuUG9pbnRzO1xuXG4gIHByaXZhdGUgY3J5c3RhbFRlbXBsYXRlOiBUSFJFRS5PYmplY3QzRCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVwZ3JhZGVUZW1wbGF0ZTogVEhSRUUuT2JqZWN0M0QgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0aWxlU3VyZmFjZVRleDogVEhSRUUuVGV4dHVyZTtcblxuICBwcml2YXRlIHBhcnRpY2xlczogQnVyc3RQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgcmF5Y2FzdGVyID0gbmV3IFRIUkVFLlJheWNhc3RlcigpO1xuICBwcml2YXRlIHBvaW50ZXJOZGMgPSBuZXcgVEhSRUUuVmVjdG9yMigpO1xuXG4gIC8vIFJvdmVyIGhvcCBhbmltYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSByb3ZlckZyb20gPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuICBwcml2YXRlIHJvdmVyVG8gPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuICBwcml2YXRlIHJvdmVySG9wVCA9IDEuMDtcbiAgcHJpdmF0ZSByb3ZlckhvcER1ciA9IDAuMjI7XG4gIHByaXZhdGUgcm92ZXJGYWNpbmcgPSAwO1xuICBwcml2YXRlIHJvdmVyVGFyZ2V0RmFjaW5nID0gMDtcblxuICBwcml2YXRlIGN1cnJlbnRUcmVuZDogVHJlbmRUeXBlID0gJ2lvbml6YXRpb24nO1xuICBwcml2YXRlIGN1cnJlbnREaXJlY3Rpb246IFRyZW5kRGlyZWN0aW9uID0gJ2FzY2VuZCc7XG4gIHByaXZhdGUgaG92ZXJlZFN5bWJvbDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgdGl0bGVPcmJpdE1vZGUgPSB0cnVlO1xuXG4gIC8vIENlbnRlciBvZiB0aGUgUGVyaW9kaWMgVGFibGUgcGxhdGZvcm1cbiAgcHJpdmF0ZSByZWFkb25seSBib2FyZENlbnRlciA9IG5ldyBUSFJFRS5WZWN0b3IzKDAsIDAuOSwgMCk7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgVEhSRUUuV2ViR0xSZW5kZXJlcih7XG4gICAgICBjYW52YXMsXG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBwb3dlclByZWZlcmVuY2U6ICdoaWdoLXBlcmZvcm1hbmNlJyxcbiAgICB9KTtcbiAgICB0aGlzLnJlbmRlcmVyLnNldFBpeGVsUmF0aW8oTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMikpO1xuICAgIHRoaXMucmVuZGVyZXIub3V0cHV0Q29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHRoaXMucmVuZGVyZXIudG9uZU1hcHBpbmcgPSBUSFJFRS5BQ0VTRmlsbWljVG9uZU1hcHBpbmc7XG4gICAgdGhpcy5yZW5kZXJlci50b25lTWFwcGluZ0V4cG9zdXJlID0gMS4xMjtcbiAgICB0aGlzLnJlbmRlcmVyLnNoYWRvd01hcC5lbmFibGVkID0gdHJ1ZTtcbiAgICB0aGlzLnJlbmRlcmVyLnNoYWRvd01hcC50eXBlID0gVEhSRUUuUENGU2hhZG93TWFwO1xuXG4gICAgdGhpcy5zY2VuZSA9IG5ldyBUSFJFRS5TY2VuZSgpO1xuICAgIHRoaXMuc2NlbmUuYmFja2dyb3VuZCA9IG5ldyBUSFJFRS5Db2xvcignIzEzMjIzYycpO1xuICAgIHRoaXMuc2NlbmUuZm9nID0gbmV3IFRIUkVFLkZvZ0V4cDIoJyMxMzIyM2MnLCAwLjAxNyk7XG5cbiAgICBjb25zdCB3ID0gY2FudmFzLmNsaWVudFdpZHRoIHx8IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIGNvbnN0IGggPSBjYW52YXMuY2xpZW50SGVpZ2h0IHx8IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICB0aGlzLmNhbWVyYSA9IG5ldyBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYSgzOCwgdyAvIE1hdGgubWF4KDEsIGgpLCAwLjUsIDE2MCk7XG4gICAgdGhpcy5jYW1lcmEucG9zaXRpb24uc2V0KDQuMCwgMTQuOCwgMTYuNCk7XG5cbiAgICB0aGlzLmNvbnRyb2xzID0gbmV3IE9yYml0Q29udHJvbHModGhpcy5jYW1lcmEsIGNhbnZhcyk7XG4gICAgdGhpcy5jb250cm9scy5lbmFibGVEYW1waW5nID0gdHJ1ZTtcbiAgICB0aGlzLmNvbnRyb2xzLmRhbXBpbmdGYWN0b3IgPSAwLjA3O1xuICAgIHRoaXMuY29udHJvbHMuZW5hYmxlUGFuID0gZmFsc2U7XG4gICAgdGhpcy5jb250cm9scy5taW5EaXN0YW5jZSA9IDEyO1xuICAgIHRoaXMuY29udHJvbHMubWF4RGlzdGFuY2UgPSAyODtcbiAgICB0aGlzLmNvbnRyb2xzLm1pblBvbGFyQW5nbGUgPSBNYXRoLlBJICogMC4xNjtcbiAgICB0aGlzLmNvbnRyb2xzLm1heFBvbGFyQW5nbGUgPSBNYXRoLlBJICogMC40MjtcbiAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5jb3B5KHRoaXMuYm9hcmRDZW50ZXIpO1xuXG4gICAgY29uc3QgdGV4TG9hZGVyID0gbmV3IFRIUkVFLlRleHR1cmVMb2FkZXIoKTtcbiAgICB0aGlzLnRpbGVTdXJmYWNlVGV4ID0gdGV4TG9hZGVyLmxvYWQoJ2Fzc2V0cy90ZXh0dXJlcy90aWxlX3N1cmZhY2UuanBnJyk7XG4gICAgdGhpcy50aWxlU3VyZmFjZVRleC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgdGhpcy50aWxlU3VyZmFjZVRleC53cmFwUyA9IFRIUkVFLlJlcGVhdFdyYXBwaW5nO1xuICAgIHRoaXMudGlsZVN1cmZhY2VUZXgud3JhcFQgPSBUSFJFRS5SZXBlYXRXcmFwcGluZztcbiAgICB0aGlzLnRpbGVTdXJmYWNlVGV4LnJlcGVhdC5zZXQoMSwgMSk7XG5cbiAgICB0aGlzLnNldHVwTGlnaHRpbmdBbmRCYWNrZHJvcCgpO1xuICAgIHRoaXMuYnVpbGRQbGF0Zm9ybUZyYW1lKCk7XG5cbiAgICAvLyBTaGllbGQgQnVyc3QgRG9tZVxuICAgIGNvbnN0IGRvbWVHZW8gPSBuZXcgVEhSRUUuSWNvc2FoZWRyb25HZW9tZXRyeSgwLjg2LCAxKTtcbiAgICB0aGlzLnNoaWVsZERvbWVNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6ICcjNGNmMGZmJyxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC4wLFxuICAgICAgd2lyZWZyYW1lOiBmYWxzZSxcbiAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgICAgc2lkZTogVEhSRUUuRG91YmxlU2lkZSxcbiAgICB9KTtcbiAgICB0aGlzLnNoaWVsZERvbWUgPSBuZXcgVEhSRUUuTWVzaChkb21lR2VvLCB0aGlzLnNoaWVsZERvbWVNYXQpO1xuICAgIHRoaXMuc2hpZWxkRG9tZS5wb3NpdGlvbi55ID0gMC40NTtcbiAgICB0aGlzLnNoaWVsZERvbWUudmlzaWJsZSA9IHRydWU7XG4gICAgdGhpcy5yb3ZlclJvb3QuYWRkKHRoaXMuc2hpZWxkRG9tZSk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5yb3ZlclJvb3QpO1xuXG4gICAgLy8gSG92ZXIgaGlnaGxpZ2h0IHJpbmdcbiAgICBjb25zdCByaW5nR2VvID0gbmV3IFRIUkVFLlJpbmdHZW9tZXRyeSgwLjU2LCAwLjcyLCA2KTtcbiAgICByaW5nR2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICByaW5nR2VvLnJvdGF0ZVkoTWF0aC5QSSAvIDYpO1xuICAgIGNvbnN0IHJpbmdNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6ICcjM2VlNmZmJyxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC44NSxcbiAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgfSk7XG4gICAgdGhpcy5ob3ZlclJpbmcgPSBuZXcgVEhSRUUuTWVzaChyaW5nR2VvLCByaW5nTWF0KTtcbiAgICB0aGlzLmhvdmVyUmluZy52aXNpYmxlID0gZmFsc2U7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5ob3ZlclJpbmcpO1xuXG4gICAgdGhpcy5hbWJpZW50TW90ZXMgPSB0aGlzLmNyZWF0ZUFtYmllbnRQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmFtYmllbnRNb3Rlcyk7XG4gICAgdGhpcy5pbml0QnVyc3RQYXJ0aWNsZVBvb2woKTtcblxuICAgIHRoaXMucmVzaXplKHcsIGgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cExpZ2h0aW5nQW5kQmFja2Ryb3AoKTogdm9pZCB7XG4gICAgLy8gU2t5IGhlbWlzcGhlcmUgZmlsbCBcdTIwMTQgYnJpZ2h0LCBjbGVhbiBzY2llbnRpZmljIGRheWxpZ2h0LXR3aWxpZ2h0IGNvbnRyYXN0XG4gICAgY29uc3QgaGVtaSA9IG5ldyBUSFJFRS5IZW1pc3BoZXJlTGlnaHQoJyM5YWQ4ZmYnLCAnIzJjM2Q1ZScsIDEuNjUpO1xuICAgIHRoaXMuc2NlbmUuYWRkKGhlbWkpO1xuXG4gICAgLy8gTWFpbiBzdW5saXQgZGlyZWN0aW9uYWwga2V5IGxpZ2h0XG4gICAgY29uc3QgZGlyID0gbmV3IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQoJyNmZmY0ZGUnLCAyLjgpO1xuICAgIGRpci5wb3NpdGlvbi5zZXQoMTIsIDIyLCAxNCk7XG4gICAgZGlyLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgIGRpci5zaGFkb3cubWFwU2l6ZS5zZXQoMTAyNCwgMTAyNCk7XG4gICAgZGlyLnNoYWRvdy5jYW1lcmEubmVhciA9IDI7XG4gICAgZGlyLnNoYWRvdy5jYW1lcmEuZmFyID0gNTU7XG4gICAgZGlyLnNoYWRvdy5jYW1lcmEubGVmdCA9IC0xNDtcbiAgICBkaXIuc2hhZG93LmNhbWVyYS5yaWdodCA9IDE0O1xuICAgIGRpci5zaGFkb3cuY2FtZXJhLnRvcCA9IDEyO1xuICAgIGRpci5zaGFkb3cuY2FtZXJhLmJvdHRvbSA9IC0xMjtcbiAgICBkaXIuc2hhZG93LmJpYXMgPSAtMC4wMDA1O1xuICAgIHRoaXMuc2NlbmUuYWRkKGRpcik7XG5cbiAgICAvLyBDb29sIHJpbSBmaWxsIGZyb20gYmFjay1sZWZ0IHRvIG1ha2UgZmFjZXRlZCBiZXZlbHMgcG9wXG4gICAgY29uc3QgcmltID0gbmV3IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQoJyM1NWMyZmYnLCAxLjA1KTtcbiAgICByaW0ucG9zaXRpb24uc2V0KC0xNCwgMTAsIC0xMik7XG4gICAgdGhpcy5zY2VuZS5hZGQocmltKTtcblxuICAgIC8vIEF0bW9zcGhlcmljIGdyYWRpZW50IHNreSBkb21lXG4gICAgY29uc3Qgc2t5R2VvID0gbmV3IFRIUkVFLlNwaGVyZUdlb21ldHJ5KDc1LCAyNCwgMTYpO1xuICAgIGNvbnN0IHBvcyA9IHNreUdlby5hdHRyaWJ1dGVzLnBvc2l0aW9uO1xuICAgIGNvbnN0IGNvbG9yczogbnVtYmVyW10gPSBbXTtcbiAgICBjb25zdCB0b3BDb2wgPSBuZXcgVEhSRUUuQ29sb3IoJyMwYzE4MzAnKTtcbiAgICBjb25zdCBtaWRDb2wgPSBuZXcgVEhSRUUuQ29sb3IoJyMxYzMzNTcnKTtcbiAgICBjb25zdCBib3RDb2wgPSBuZXcgVEhSRUUuQ29sb3IoJyMxMTIwMzgnKTtcbiAgICBjb25zdCB0bXAgPSBuZXcgVEhSRUUuQ29sb3IoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBvcy5jb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCB5ID0gcG9zLmdldFkoaSkgLyA3NTtcbiAgICAgIGlmICh5ID49IDApIHtcbiAgICAgICAgdG1wLmNvcHkobWlkQ29sKS5sZXJwKHRvcENvbCwgTWF0aC5taW4oMSwgeSAqIDEuNCkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdG1wLmNvcHkobWlkQ29sKS5sZXJwKGJvdENvbCwgTWF0aC5taW4oMSwgLXkgKiAyLjApKTtcbiAgICAgIH1cbiAgICAgIGNvbG9ycy5wdXNoKHRtcC5yLCB0bXAuZywgdG1wLmIpO1xuICAgIH1cbiAgICBza3lHZW8uc2V0QXR0cmlidXRlKCdjb2xvcicsIG5ldyBUSFJFRS5GbG9hdDMyQnVmZmVyQXR0cmlidXRlKGNvbG9ycywgMykpO1xuICAgIGNvbnN0IHNreU1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICB2ZXJ0ZXhDb2xvcnM6IHRydWUsXG4gICAgICBzaWRlOiBUSFJFRS5CYWNrU2lkZSxcbiAgICAgIGZvZzogZmFsc2UsXG4gICAgfSk7XG4gICAgdGhpcy5zY2VuZS5hZGQobmV3IFRIUkVFLk1lc2goc2t5R2VvLCBza3lNYXQpKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRQbGF0Zm9ybUZyYW1lKCk6IHZvaWQge1xuICAgIC8vIFN0eWxpemVkIGZsb2F0aW5nIG9ic2VydmF0aW9uIGRlY2sgYmVuZWF0aCB0aGUgUGVyaW9kaWMgVGFibGVcbiAgICBjb25zdCBkZWNrVyA9IDggKiBUSUxFX1NQQUNJTkcgKyBCTE9DS19HQVAgKyAxLjQ7XG4gICAgY29uc3QgZGVja0QgPSA1ICogVElMRV9TUEFDSU5HICsgMS40O1xuICAgIGNvbnN0IGRlY2tHZW8gPSBuZXcgVEhSRUUuQm94R2VvbWV0cnkoZGVja1csIDAuNDIsIGRlY2tEKTtcbiAgICBjb25zdCBkZWNrTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAnIzFiMmM0NycsXG4gICAgICBtYXA6IHRoaXMudGlsZVN1cmZhY2VUZXgsXG4gICAgICByb3VnaG5lc3M6IDAuNzIsXG4gICAgICBtZXRhbG5lc3M6IDAuMjgsXG4gICAgfSk7XG4gICAgY29uc3QgZGVjayA9IG5ldyBUSFJFRS5NZXNoKGRlY2tHZW8sIGRlY2tNYXQpO1xuICAgIGRlY2sucG9zaXRpb24uc2V0KDAsIC0wLjI0LCAwKTtcbiAgICBkZWNrLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuc2NlbmUuYWRkKGRlY2spO1xuXG4gICAgLy8gR2xvd2luZyBwZXJpbWV0ZXIgdHJpbSByYWlsXG4gICAgY29uc3QgdHJpbUdlbyA9IG5ldyBUSFJFRS5FZGdlc0dlb21ldHJ5KG5ldyBUSFJFRS5Cb3hHZW9tZXRyeShkZWNrVyArIDAuMDYsIDAuNDQsIGRlY2tEICsgMC4wNikpO1xuICAgIGNvbnN0IHRyaW1NYXQgPSBuZXcgVEhSRUUuTGluZUJhc2ljTWF0ZXJpYWwoeyBjb2xvcjogJyMzZWU2ZmYnLCB0cmFuc3BhcmVudDogdHJ1ZSwgb3BhY2l0eTogMC41NSB9KTtcbiAgICBjb25zdCB0cmltID0gbmV3IFRIUkVFLkxpbmVTZWdtZW50cyh0cmltR2VvLCB0cmltTWF0KTtcbiAgICB0cmltLnBvc2l0aW9uLmNvcHkoZGVjay5wb3NpdGlvbik7XG4gICAgdGhpcy5zY2VuZS5hZGQodHJpbSk7XG5cbiAgICAvLyBTdWJ0bGUgZW5lcmd5IGJyaWRnZSByYWlscyBjb25uZWN0aW5nIHMtYmxvY2sgKGNvbCAxKSBhbmQgcC1ibG9jayAoY29sIDIpIG9uIFBlcmlvZHMgMlx1MjAxMzVcbiAgICBjb25zdCBicmlkZ2VNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6ICcjM2VlNmZmJyxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC4zNSxcbiAgICB9KTtcbiAgICBjb25zdCB4MSA9IHRoaXMuZ3JpZFRvV29ybGRYKDEpO1xuICAgIGNvbnN0IHgyID0gdGhpcy5ncmlkVG9Xb3JsZFgoMik7XG4gICAgY29uc3QgYnJpZGdlWCA9ICh4MSArIHgyKSAqIDAuNTtcbiAgICBmb3IgKGxldCByb3cgPSAxOyByb3cgPD0gNDsgcm93KyspIHtcbiAgICAgIGNvbnN0IHogPSB0aGlzLmdyaWRUb1dvcmxkWihyb3cpO1xuICAgICAgY29uc3QgYmFyID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KHgyIC0geDEgLSAwLjgsIDAuMDYsIDAuMTYpLCBicmlkZ2VNYXQpO1xuICAgICAgYmFyLnBvc2l0aW9uLnNldChicmlkZ2VYLCAwLjA0LCB6KTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKGJhcik7XG4gICAgfVxuXG4gICAgLy8gR3JvdXAgbnVtYmVyIGF4aXMgbWFya2VycyBhbG9uZyB0aGUgYmFjayBlZGdlIChQZXJpb2QgMCBzaWRlKVxuICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IDg7IGNvbCsrKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmNyZWF0ZUF4aXNMYWJlbChgRyR7R1JPVVBfTEFCRUxTW2NvbF19YCwgJyM3YmQ4ZmYnKTtcbiAgICAgIHNwcml0ZS5wb3NpdGlvbi5zZXQodGhpcy5ncmlkVG9Xb3JsZFgoY29sKSwgMC4zNSwgdGhpcy5ncmlkVG9Xb3JsZFooMCkgLSAxLjI1KTtcbiAgICAgIHNwcml0ZS5zY2FsZS5zZXQoMS4wNSwgMC41MiwgMSk7XG4gICAgICB0aGlzLnNjZW5lLmFkZChzcHJpdGUpO1xuICAgIH1cblxuICAgIC8vIFBlcmlvZCBudW1iZXIgYXhpcyBtYXJrZXJzIGFsb25nIHRoZSBsZWZ0IGVkZ2VcbiAgICBmb3IgKGxldCByb3cgPSAwOyByb3cgPCA1OyByb3crKykge1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5jcmVhdGVBeGlzTGFiZWwoYFAke3JvdyArIDF9YCwgJyNmZmJlNWMnKTtcbiAgICAgIHNwcml0ZS5wb3NpdGlvbi5zZXQodGhpcy5ncmlkVG9Xb3JsZFgoMCkgLSAxLjMyLCAwLjM1LCB0aGlzLmdyaWRUb1dvcmxkWihyb3cpKTtcbiAgICAgIHNwcml0ZS5zY2FsZS5zZXQoMC45NSwgMC41MiwgMSk7XG4gICAgICB0aGlzLnNjZW5lLmFkZChzcHJpdGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQXhpc0xhYmVsKHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IFRIUkVFLlNwcml0ZSB7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnY2FudmFzJyk7XG4gICAgY2FudmFzLndpZHRoID0gMTI4O1xuICAgIGNhbnZhcy5oZWlnaHQgPSA2NDtcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKSE7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCAxMjgsIDY0KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTEsIDIwLCAzOCwgMC43OCknO1xuICAgIGN0eC5maWxsUmVjdCgxMCwgMTAsIDEwOCwgNDQpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5zdHJva2VSZWN0KDEwLCAxMCwgMTA4LCA0NCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5mb250ID0gJzcwMCAyOHB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dCh0ZXh0LCA2NCwgMzQpO1xuXG4gICAgY29uc3QgdGV4ID0gbmV3IFRIUkVFLkNhbnZhc1RleHR1cmUoY2FudmFzKTtcbiAgICB0ZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIGNvbnN0IG1hdCA9IG5ldyBUSFJFRS5TcHJpdGVNYXRlcmlhbCh7IG1hcDogdGV4LCB0cmFuc3BhcmVudDogdHJ1ZSwgZGVwdGhXcml0ZTogZmFsc2UgfSk7XG4gICAgcmV0dXJuIG5ldyBUSFJFRS5TcHJpdGUobWF0KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQW1iaWVudFBhcnRpY2xlcygpOiBUSFJFRS5Qb2ludHMge1xuICAgIGNvbnN0IGNvdW50ID0gOTA7XG4gICAgY29uc3QgcG9zaXRpb25zID0gbmV3IEZsb2F0MzJBcnJheShjb3VudCAqIDMpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgcG9zaXRpb25zW2kgKiAzXSA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI0O1xuICAgICAgcG9zaXRpb25zW2kgKiAzICsgMV0gPSAwLjggKyBNYXRoLnJhbmRvbSgpICogOC41O1xuICAgICAgcG9zaXRpb25zW2kgKiAzICsgMl0gPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNjtcbiAgICB9XG4gICAgY29uc3QgZ2VvID0gbmV3IFRIUkVFLkJ1ZmZlckdlb21ldHJ5KCk7XG4gICAgZ2VvLnNldEF0dHJpYnV0ZSgncG9zaXRpb24nLCBuZXcgVEhSRUUuQnVmZmVyQXR0cmlidXRlKHBvc2l0aW9ucywgMykpO1xuICAgIGNvbnN0IG1hdCA9IG5ldyBUSFJFRS5Qb2ludHNNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogJyM3ZWVlZmYnLFxuICAgICAgc2l6ZTogMC4xNCxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC41NSxcbiAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgIH0pO1xuICAgIHJldHVybiBuZXcgVEhSRUUuUG9pbnRzKGdlbywgbWF0KTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdEJ1cnN0UGFydGljbGVQb29sKCk6IHZvaWQge1xuICAgIGNvbnN0IGdlbyA9IG5ldyBUSFJFRS5PY3RhaGVkcm9uR2VvbWV0cnkoMC4xMSwgMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICBjb25zdCBtYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoeyBjb2xvcjogJyMzOGU4OWUnLCB0cmFuc3BhcmVudDogdHJ1ZSwgb3BhY2l0eTogMSB9KTtcbiAgICAgIGNvbnN0IG1lc2ggPSBuZXcgVEhSRUUuTWVzaChnZW8sIG1hdCk7XG4gICAgICBtZXNoLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKG1lc2gpO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIG1lc2gsXG4gICAgICAgIHZlbDogbmV3IFRIUkVFLlZlY3RvcjMoKSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC42LFxuICAgICAgICBhY3RpdmU6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNwYXduQnVyc3QocG9zOiBUSFJFRS5WZWN0b3IzLCBjb2xvckhleDogc3RyaW5nLCBjb3VudCA9IDEyKTogdm9pZCB7XG4gICAgbGV0IHNwYXduZWQgPSAwO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgaWYgKHAuYWN0aXZlKSBjb250aW51ZTtcbiAgICAgIHAuYWN0aXZlID0gdHJ1ZTtcbiAgICAgIHAubGlmZSA9IDA7XG4gICAgICBwLm1heExpZmUgPSAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzU7XG4gICAgICBwLm1lc2gucG9zaXRpb24uY29weShwb3MpO1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gMS40ICsgTWF0aC5yYW5kb20oKSAqIDIuNDtcbiAgICAgIHAudmVsLnNldChNYXRoLmNvcyhhbmcpICogc3BkLCAyLjIgKyBNYXRoLnJhbmRvbSgpICogMi42LCBNYXRoLnNpbihhbmcpICogc3BkKTtcbiAgICAgIGNvbnN0IG1hdCA9IHAubWVzaC5tYXRlcmlhbCBhcyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcbiAgICAgIG1hdC5jb2xvci5zZXQoY29sb3JIZXgpO1xuICAgICAgbWF0Lm9wYWNpdHkgPSAxO1xuICAgICAgcC5tZXNoLnNjYWxlLnNldFNjYWxhcigxKTtcbiAgICAgIHAubWVzaC52aXNpYmxlID0gdHJ1ZTtcbiAgICAgIHNwYXduZWQrKztcbiAgICAgIGlmIChzcGF3bmVkID49IGNvdW50KSBicmVhaztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ3JpZFRvV29ybGRYKGNvbDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCByYXcgPSAoY29sIC0gMy41KSAqIFRJTEVfU1BBQ0lORztcbiAgICBjb25zdCBnYXBTaGlmdCA9IGNvbCA+PSAyID8gQkxPQ0tfR0FQICogMC41IDogLUJMT0NLX0dBUCAqIDAuNTtcbiAgICByZXR1cm4gcmF3ICsgZ2FwU2hpZnQ7XG4gIH1cblxuICBwdWJsaWMgZ3JpZFRvV29ybGRaKHJvdzogbnVtYmVyKTogbnVtYmVyIHtcbiAgICByZXR1cm4gKHJvdyAtIDIuMCkgKiBUSUxFX1NQQUNJTkc7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgbG9hZEFzc2V0cygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBsb2FkZXIgPSBuZXcgR0xURkxvYWRlcigpO1xuICAgIGNvbnN0IFtyb3ZlckdsdGYsIGNyeXN0YWxHbHRmLCB1cGdyYWRlR2x0Zl0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBsb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvbW9kZWxzL3JvdmVyLmdsYicpLFxuICAgICAgbG9hZGVyLmxvYWRBc3luYygnYXNzZXRzL21vZGVscy9jcnlzdGFsLmdsYicpLFxuICAgICAgbG9hZGVyLmxvYWRBc3luYygnYXNzZXRzL21vZGVscy91cGdyYWRlX3BvZC5nbGInKSxcbiAgICBdKTtcblxuICAgIC8vIENvbmZpZ3VyZSBSb3ZlclxuICAgIGNvbnN0IHJvdmVyU2NlbmUgPSByb3ZlckdsdGYuc2NlbmU7XG4gICAgcm92ZXJTY2VuZS50cmF2ZXJzZSgob2JqKSA9PiB7XG4gICAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuTWVzaCkge1xuICAgICAgICBvYmouY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgICAgIG9iai5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGlmIChvYmoubmFtZSA9PT0gJ1NwZWN0cm9tZXRlckRpc2gnKSB7XG4gICAgICAgIHRoaXMuc3BlY3Ryb21ldGVyRGlzaCA9IG9iajtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBjb25zdCBib3ggPSBuZXcgVEhSRUUuQm94MygpLnNldEZyb21PYmplY3Qocm92ZXJTY2VuZSk7XG4gICAgcm92ZXJTY2VuZS5wb3NpdGlvbi55IC09IGJveC5taW4ueTtcbiAgICByb3ZlclNjZW5lLnNjYWxlLnNldFNjYWxhcigwLjg2KTtcbiAgICB0aGlzLnJvdmVyUm9vdC5hZGQocm92ZXJTY2VuZSk7XG5cbiAgICAvLyBQcmVwYXJlIENyeXN0YWwgdGVtcGxhdGVcbiAgICBjb25zdCBjcnlzdGFsU2NlbmUgPSBjcnlzdGFsR2x0Zi5zY2VuZTtcbiAgICBjcnlzdGFsU2NlbmUudHJhdmVyc2UoKG9iaikgPT4ge1xuICAgICAgaWYgKG9iaiBpbnN0YW5jZW9mIFRIUkVFLk1lc2gpIHtcbiAgICAgICAgb2JqLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgICBvYmoucmVjZWl2ZVNoYWRvdyA9IGZhbHNlO1xuICAgICAgICBjb25zdCBtYXQgPSBvYmoubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWw7XG4gICAgICAgIGlmIChtYXQgJiYgbWF0Lm5hbWUgPT09ICdFbmVyZ3lDcnlzdGFsTWF0Jykge1xuICAgICAgICAgIG1hdC5jb2xvci5zZXQoJyMxZGU4YzgnKTtcbiAgICAgICAgICBtYXQuZW1pc3NpdmUuc2V0KCcjMGZkOGI4Jyk7XG4gICAgICAgICAgbWF0LmVtaXNzaXZlSW50ZW5zaXR5ID0gMC44NTtcbiAgICAgICAgICBtYXQucm91Z2huZXNzID0gMC4xODtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICAgIGNvbnN0IGNCb3ggPSBuZXcgVEhSRUUuQm94MygpLnNldEZyb21PYmplY3QoY3J5c3RhbFNjZW5lKTtcbiAgICBjcnlzdGFsU2NlbmUucG9zaXRpb24ueSAtPSBjQm94Lm1pbi55O1xuICAgIGNyeXN0YWxTY2VuZS5zY2FsZS5zZXRTY2FsYXIoMC43Nik7XG4gICAgdGhpcy5jcnlzdGFsVGVtcGxhdGUgPSBjcnlzdGFsU2NlbmU7XG5cbiAgICAvLyBQcmVwYXJlIFVwZ3JhZGUgUG9kIHRlbXBsYXRlXG4gICAgY29uc3QgdXBncmFkZVNjZW5lID0gdXBncmFkZUdsdGYuc2NlbmU7XG4gICAgdXBncmFkZVNjZW5lLnRyYXZlcnNlKChvYmopID0+IHtcbiAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5NZXNoKSB7XG4gICAgICAgIG9iai5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBjb25zdCB1Qm94ID0gbmV3IFRIUkVFLkJveDMoKS5zZXRGcm9tT2JqZWN0KHVwZ3JhZGVTY2VuZSk7XG4gICAgdXBncmFkZVNjZW5lLnBvc2l0aW9uLnkgLT0gdUJveC5taW4ueTtcbiAgICB1cGdyYWRlU2NlbmUuc2NhbGUuc2V0U2NhbGFyKDAuODQpO1xuICAgIHRoaXMudXBncmFkZVRlbXBsYXRlID0gdXBncmFkZVNjZW5lO1xuXG4gICAgdGhpcy5idWlsZFBlcmlvZGljVGlsZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRQZXJpb2RpY1RpbGVzKCk6IHZvaWQge1xuICAgIC8vIExvdy1wb2x5IGJldmVsZWQgb2N0YWdvbmFsL2NoYW1mZXJlZCBwaWxsYXIgZ2VvbWV0cnkgKHVuaXQgaGVpZ2h0IDEuMCwgYm90dG9tIGF0IHk9MClcbiAgICBjb25zdCBwaWxsYXJHZW8gPSBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgwLjY2LCAwLjcyLCAxLjAsIDgsIDEpO1xuICAgIHBpbGxhckdlby50cmFuc2xhdGUoMCwgMC41LCAwKTtcbiAgICBwaWxsYXJHZW8ucm90YXRlWShNYXRoLlBJIC8gOCk7XG5cbiAgICBjb25zdCBjYXBHZW8gPSBuZXcgVEhSRUUuUGxhbmVHZW9tZXRyeSgwLjk2LCAwLjk2KTtcbiAgICBjYXBHZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuXG4gICAgY29uc3QgaXNvUmluZ0dlbyA9IG5ldyBUSFJFRS5SaW5nR2VvbWV0cnkoMC41MSwgMC42MywgOCk7XG4gICAgaXNvUmluZ0dlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgaXNvUmluZ0dlby5yb3RhdGVZKE1hdGguUEkgLyA4KTtcblxuICAgIGZvciAoY29uc3QgZWwgb2YgRUxFTUVOVFMpIHtcbiAgICAgIGNvbnN0IHdvcmxkWCA9IHRoaXMuZ3JpZFRvV29ybGRYKGVsLmNvbCk7XG4gICAgICBjb25zdCB3b3JsZFogPSB0aGlzLmdyaWRUb1dvcmxkWihlbC5yb3cpO1xuXG4gICAgICBjb25zdCBncm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgICAgZ3JvdXAucG9zaXRpb24uc2V0KHdvcmxkWCwgQkFTRV9ZLCB3b3JsZFopO1xuXG4gICAgICBjb25zdCBwaWxsYXJNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgICBjb2xvcjogJyMzNDg4YTgnLFxuICAgICAgICBtYXA6IHRoaXMudGlsZVN1cmZhY2VUZXgsXG4gICAgICAgIHJvdWdobmVzczogMC41MixcbiAgICAgICAgbWV0YWxuZXNzOiAwLjE2LFxuICAgICAgfSk7XG4gICAgICBjb25zdCBwaWxsYXJNZXNoID0gbmV3IFRIUkVFLk1lc2gocGlsbGFyR2VvLCBwaWxsYXJNYXQpO1xuICAgICAgcGlsbGFyTWVzaC5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgIHBpbGxhck1lc2gucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICBwaWxsYXJNZXNoLnVzZXJEYXRhLnN5bWJvbCA9IGVsLnN5bWJvbDtcbiAgICAgIGdyb3VwLmFkZChwaWxsYXJNZXNoKTtcbiAgICAgIHRoaXMudGlsZVBpY2tNZXNoZXMucHVzaChwaWxsYXJNZXNoKTtcblxuICAgICAgLy8gRXRjaGVkIHRvcC1jYXAgZWxlbWVudCBzeW1ib2wgcGxhdGVcbiAgICAgIGNvbnN0IGNhcFRleCA9IHRoaXMuY3JlYXRlVG9wQ2FwVGV4dHVyZShlbCk7XG4gICAgICBjb25zdCBjYXBNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgICBtYXA6IGNhcFRleCxcbiAgICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgICBjb25zdCBjYXBNZXNoID0gbmV3IFRIUkVFLk1lc2goY2FwR2VvLCBjYXBNYXQpO1xuICAgICAgY2FwTWVzaC5wb3NpdGlvbi55ID0gMS4wMTU7XG4gICAgICBjYXBNZXNoLnVzZXJEYXRhLnN5bWJvbCA9IGVsLnN5bWJvbDtcbiAgICAgIGdyb3VwLmFkZChjYXBNZXNoKTtcblxuICAgICAgLy8gVW5zdGFibGUgSXNvdG9wZSB3YXJuaW5nIHJpbmdcbiAgICAgIGNvbnN0IGlzb3RvcGVSaW5nTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgICAgY29sb3I6ICcjZmY5NjJlJyxcbiAgICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICAgIG9wYWNpdHk6IDAuOTIsXG4gICAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IGlzb3RvcGVSaW5nID0gbmV3IFRIUkVFLk1lc2goaXNvUmluZ0dlbywgaXNvdG9wZVJpbmdNYXQpO1xuICAgICAgaXNvdG9wZVJpbmcucG9zaXRpb24ueSA9IDEuMDI1O1xuICAgICAgaXNvdG9wZVJpbmcudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgZ3JvdXAuYWRkKGlzb3RvcGVSaW5nKTtcblxuICAgICAgLy8gRmxvYXRpbmcgU3BlY3Ryb21ldGVyIEJlYWNvbiBzcHJpdGVcbiAgICAgIGNvbnN0IGJlYWNvbkNhbnZhcyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgICAgYmVhY29uQ2FudmFzLndpZHRoID0gMTkyO1xuICAgICAgYmVhY29uQ2FudmFzLmhlaWdodCA9IDk2O1xuICAgICAgY29uc3QgYmVhY29uVGV4ID0gbmV3IFRIUkVFLkNhbnZhc1RleHR1cmUoYmVhY29uQ2FudmFzKTtcbiAgICAgIGJlYWNvblRleC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgICBjb25zdCBiZWFjb25NYXQgPSBuZXcgVEhSRUUuU3ByaXRlTWF0ZXJpYWwoe1xuICAgICAgICBtYXA6IGJlYWNvblRleCxcbiAgICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgICAgICBkZXB0aFRlc3Q6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgICBjb25zdCBiZWFjb25TcHJpdGUgPSBuZXcgVEhSRUUuU3ByaXRlKGJlYWNvbk1hdCk7XG4gICAgICBiZWFjb25TcHJpdGUuc2NhbGUuc2V0KDEuMzgsIDAuNjksIDEpO1xuICAgICAgYmVhY29uU3ByaXRlLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIGJlYWNvblNwcml0ZS5yZW5kZXJPcmRlciA9IDEwO1xuICAgICAgZ3JvdXAuYWRkKGJlYWNvblNwcml0ZSk7XG5cbiAgICAgIHRoaXMuc2NlbmUuYWRkKGdyb3VwKTtcblxuICAgICAgY29uc3QgcnVudGltZTogVGlsZVJ1bnRpbWUgPSB7XG4gICAgICAgIGVsZW1lbnQ6IGVsLFxuICAgICAgICBrZXk6IGVsLnN5bWJvbCxcbiAgICAgICAgd29ybGRYLFxuICAgICAgICB3b3JsZFosXG4gICAgICAgIGN1cnJlbnRIZWlnaHQ6IDEuMCxcbiAgICAgICAgdGFyZ2V0SGVpZ2h0OiAxLjAsXG4gICAgICAgIGhhc0NyeXN0YWw6IGZhbHNlLFxuICAgICAgICBjcnlzdGFsQ29sbGVjdGVkOiBmYWxzZSxcbiAgICAgICAgaGFzVXBncmFkZTogZmFsc2UsXG4gICAgICAgIHVwZ3JhZGVDb2xsZWN0ZWQ6IGZhbHNlLFxuICAgICAgICBpc0lzb3RvcGU6IGZhbHNlLFxuICAgICAgICBpc290b3BlU3RhdGU6ICdpbnRhY3QnLFxuICAgICAgICBpc290b3BlVGltZXI6IDAsXG4gICAgICB9O1xuXG4gICAgICB0aGlzLnRpbGVzLnNldChlbC5zeW1ib2wsIHtcbiAgICAgICAgcnVudGltZSxcbiAgICAgICAgZ3JvdXAsXG4gICAgICAgIHBpbGxhck1lc2gsXG4gICAgICAgIHBpbGxhck1hdCxcbiAgICAgICAgY2FwTWVzaCxcbiAgICAgICAgaXNvdG9wZVJpbmcsXG4gICAgICAgIGlzb3RvcGVSaW5nTWF0LFxuICAgICAgICBiZWFjb25TcHJpdGUsXG4gICAgICAgIGJlYWNvbkNhbnZhcyxcbiAgICAgICAgYmVhY29uVGV4LFxuICAgICAgICBjcnlzdGFsTWVzaDogbnVsbCxcbiAgICAgICAgY3J5c3RhbEJlYW06IG51bGwsXG4gICAgICAgIHVwZ3JhZGVNZXNoOiBudWxsLFxuICAgICAgICBiYXNlQ29sb3I6IG5ldyBUSFJFRS5Db2xvcignIzM0ODhhOCcpLFxuICAgICAgICB0YXJnZXRDb2xvcjogbmV3IFRIUkVFLkNvbG9yKCcjMzQ4OGE4JyksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVRvcENhcFRleHR1cmUoZWw6IEVsZW1lbnREYXRhKTogVEhSRUUuQ2FudmFzVGV4dHVyZSB7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnY2FudmFzJyk7XG4gICAgY2FudmFzLndpZHRoID0gMjU2O1xuICAgIGNhbnZhcy5oZWlnaHQgPSAyNTY7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJykhO1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgMjU2LCAyNTYpO1xuXG4gICAgLy8gU3VidGxlIGRhcmsgcmVjZXNzZWQgcGxhdGUgc28gd2hpdGUgc3ltYm9sIGFsd2F5cyBoYXMgY3Jpc3AgY29udHJhc3Qgb24gYW55IHBsYXRlYXUgY29sb3JcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTAsIDE4LCAzNCwgMC41NCknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KDI2LCAyNiwgMjA0LCAyMDQsIDI0KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMzQpJztcbiAgICBjdHgubGluZVdpZHRoID0gNjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBBdG9taWMgbnVtYmVyXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOWJlOGZmJztcbiAgICBjdHguZm9udCA9ICc3MDAgMzhweCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgY3R4LmZpbGxUZXh0KGAke2VsLnp9YCwgNDQsIDM4KTtcblxuICAgIC8vIFN5bWJvbFxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDk0cHggQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGVsLnN5bWJvbCwgMTI4LCAxNDYpO1xuXG4gICAgY29uc3QgdGV4ID0gbmV3IFRIUkVFLkNhbnZhc1RleHR1cmUoY2FudmFzKTtcbiAgICB0ZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHRleC5hbmlzb3Ryb3B5ID0gNDtcbiAgICByZXR1cm4gdGV4O1xuICB9XG5cbiAgcHJpdmF0ZSBlbGV2YXRpb25Db2xvcihub3JtOiBudW1iZXIsIGlzSW5lcnROb2JsZTogYm9vbGVhbik6IFRIUkVFLkNvbG9yIHtcbiAgICBpZiAoaXNJbmVydE5vYmxlKSB7XG4gICAgICByZXR1cm4gbmV3IFRIUkVFLkNvbG9yKCcjNWE0ZTdjJyk7XG4gICAgfVxuICAgIC8vIFN0eWxpemVkIHRvcG9ncmFwaGljIHBsYXRlYXUgcmFtcDpcbiAgICAvLyAwLjAwIGRlZXAgdGVhbCAtPiAwLjM1IHZpYnJhbnQgdHVycXVvaXNlLWVtZXJhbGQgLT4gMC43MCB3YXJtIGFtYmVyIC0+IDEuMDAgc3VubGl0IGNvcmFsLWdvbGQgcGVha1xuICAgIGNvbnN0IGMwID0gbmV3IFRIUkVFLkNvbG9yKCcjMWY2ZThjJyk7XG4gICAgY29uc3QgYzEgPSBuZXcgVEhSRUUuQ29sb3IoJyMyY2E4OGUnKTtcbiAgICBjb25zdCBjMiA9IG5ldyBUSFJFRS5Db2xvcignI2U1OWQzNCcpO1xuICAgIGNvbnN0IGMzID0gbmV3IFRIUkVFLkNvbG9yKCcjZjA2NDQ5Jyk7XG5cbiAgICBpZiAobm9ybSA8IDAuMzUpIHtcbiAgICAgIHJldHVybiBjMC5jbG9uZSgpLmxlcnAoYzEsIG5vcm0gLyAwLjM1KTtcbiAgICB9XG4gICAgaWYgKG5vcm0gPCAwLjcyKSB7XG4gICAgICByZXR1cm4gYzEuY2xvbmUoKS5sZXJwKGMyLCAobm9ybSAtIDAuMzUpIC8gMC4zNyk7XG4gICAgfVxuICAgIHJldHVybiBjMi5jbG9uZSgpLmxlcnAoYzMsIE1hdGgubWluKDEsIChub3JtIC0gMC43MikgLyAwLjI4KSk7XG4gIH1cblxuICBwdWJsaWMgY29uZmlndXJlU2VjdG9yKFxuICAgIHRyZW5kOiBUcmVuZFR5cGUsXG4gICAgZGlyZWN0aW9uOiBUcmVuZERpcmVjdGlvbixcbiAgICBjcnlzdGFsczogc3RyaW5nW10sXG4gICAgaXNvdG9wZXM6IHN0cmluZ1tdLFxuICAgIHVwZ3JhZGVUaWxlPzogc3RyaW5nLFxuICAgIHNuYXBIZWlnaHRzID0gZmFsc2VcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50VHJlbmQgPSB0cmVuZDtcbiAgICB0aGlzLmN1cnJlbnREaXJlY3Rpb24gPSBkaXJlY3Rpb247XG4gICAgY29uc3QgY3J5c3RhbFNldCA9IG5ldyBTZXQoY3J5c3RhbHMpO1xuICAgIGNvbnN0IGlzb1NldCA9IG5ldyBTZXQoaXNvdG9wZXMpO1xuXG4gICAgZm9yIChjb25zdCB0diBvZiB0aGlzLnRpbGVzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCBlbCA9IHR2LnJ1bnRpbWUuZWxlbWVudDtcbiAgICAgIGNvbnN0IG5vcm0gPSBnZXROb3JtYWxpemVkRWxldmF0aW9uKGVsLCB0cmVuZCk7XG4gICAgICBjb25zdCB0YXJnZXRIID0gTUlOX0hFSUdIVCArIG5vcm0gKiAoTUFYX0hFSUdIVCAtIE1JTl9IRUlHSFQpO1xuICAgICAgdHYucnVudGltZS50YXJnZXRIZWlnaHQgPSB0YXJnZXRIO1xuICAgICAgaWYgKHNuYXBIZWlnaHRzKSB7XG4gICAgICAgIHR2LnJ1bnRpbWUuY3VycmVudEhlaWdodCA9IHRhcmdldEg7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGlzSW5lcnQgPSB0cmVuZCA9PT0gJ2VsZWN0cm9uZWdhdGl2aXR5JyAmJiBlbC5lbGVjdHJvbmVnYXRpdml0eSA9PT0gbnVsbDtcbiAgICAgIHR2LnRhcmdldENvbG9yLmNvcHkodGhpcy5lbGV2YXRpb25Db2xvcihub3JtLCBpc0luZXJ0KSk7XG4gICAgICBpZiAoc25hcEhlaWdodHMpIHtcbiAgICAgICAgdHYuYmFzZUNvbG9yLmNvcHkodHYudGFyZ2V0Q29sb3IpO1xuICAgICAgICB0di5waWxsYXJNYXQuY29sb3IuY29weSh0di5iYXNlQ29sb3IpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXNldCBpc290b3BlIHN0YXRlXG4gICAgICB0di5ydW50aW1lLmlzSXNvdG9wZSA9IGlzb1NldC5oYXMoZWwuc3ltYm9sKTtcbiAgICAgIHR2LnJ1bnRpbWUuaXNvdG9wZVN0YXRlID0gJ2ludGFjdCc7XG4gICAgICB0di5ydW50aW1lLmlzb3RvcGVUaW1lciA9IDA7XG4gICAgICB0di5pc290b3BlUmluZy52aXNpYmxlID0gdHYucnVudGltZS5pc0lzb3RvcGU7XG4gICAgICB0di5pc290b3BlUmluZ01hdC5jb2xvci5zZXQoJyNmZjk2MmUnKTtcblxuICAgICAgLy8gUmVtb3ZlIG9sZCBjcnlzdGFsIC8gdXBncmFkZSBtZXNoZXNcbiAgICAgIGlmICh0di5jcnlzdGFsTWVzaCkge1xuICAgICAgICB0di5ncm91cC5yZW1vdmUodHYuY3J5c3RhbE1lc2gpO1xuICAgICAgICB0di5jcnlzdGFsTWVzaCA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAodHYuY3J5c3RhbEJlYW0pIHtcbiAgICAgICAgdHYuZ3JvdXAucmVtb3ZlKHR2LmNyeXN0YWxCZWFtKTtcbiAgICAgICAgdHYuY3J5c3RhbEJlYW0gPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKHR2LnVwZ3JhZGVNZXNoKSB7XG4gICAgICAgIHR2Lmdyb3VwLnJlbW92ZSh0di51cGdyYWRlTWVzaCk7XG4gICAgICAgIHR2LnVwZ3JhZGVNZXNoID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgLy8gU3Bhd24gQ3J5c3RhbFxuICAgICAgdHYucnVudGltZS5oYXNDcnlzdGFsID0gY3J5c3RhbFNldC5oYXMoZWwuc3ltYm9sKTtcbiAgICAgIHR2LnJ1bnRpbWUuY3J5c3RhbENvbGxlY3RlZCA9IGZhbHNlO1xuICAgICAgaWYgKHR2LnJ1bnRpbWUuaGFzQ3J5c3RhbCAmJiB0aGlzLmNyeXN0YWxUZW1wbGF0ZSkge1xuICAgICAgICBjb25zdCBjbG9uZSA9IHRoaXMuY3J5c3RhbFRlbXBsYXRlLmNsb25lKCk7XG4gICAgICAgIGNsb25lLnBvc2l0aW9uLnkgPSB0di5ydW50aW1lLmN1cnJlbnRIZWlnaHQgKyAwLjE0O1xuICAgICAgICB0di5ncm91cC5hZGQoY2xvbmUpO1xuICAgICAgICB0di5jcnlzdGFsTWVzaCA9IGNsb25lO1xuXG4gICAgICAgIGNvbnN0IGJlYW1HZW8gPSBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgwLjE2LCAwLjM0LCAyLjIsIDgsIDEsIHRydWUpO1xuICAgICAgICBiZWFtR2VvLnRyYW5zbGF0ZSgwLCAxLjEsIDApO1xuICAgICAgICBjb25zdCBiZWFtTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgICAgICBjb2xvcjogJyMzOGYyYzQnLFxuICAgICAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgICAgIG9wYWNpdHk6IDAuMTgsXG4gICAgICAgICAgc2lkZTogVEhSRUUuRG91YmxlU2lkZSxcbiAgICAgICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgICAgfSk7XG4gICAgICAgIGNvbnN0IGJlYW0gPSBuZXcgVEhSRUUuTWVzaChiZWFtR2VvLCBiZWFtTWF0KTtcbiAgICAgICAgYmVhbS5wb3NpdGlvbi55ID0gdHYucnVudGltZS5jdXJyZW50SGVpZ2h0O1xuICAgICAgICB0di5ncm91cC5hZGQoYmVhbSk7XG4gICAgICAgIHR2LmNyeXN0YWxCZWFtID0gYmVhbTtcbiAgICAgIH1cblxuICAgICAgLy8gU3Bhd24gU3BlY3Ryb21ldGVyIFVwZ3JhZGUgUG9kXG4gICAgICB0di5ydW50aW1lLmhhc1VwZ3JhZGUgPSB1cGdyYWRlVGlsZSA9PT0gZWwuc3ltYm9sO1xuICAgICAgdHYucnVudGltZS51cGdyYWRlQ29sbGVjdGVkID0gZmFsc2U7XG4gICAgICBpZiAodHYucnVudGltZS5oYXNVcGdyYWRlICYmIHRoaXMudXBncmFkZVRlbXBsYXRlKSB7XG4gICAgICAgIGNvbnN0IHVDbG9uZSA9IHRoaXMudXBncmFkZVRlbXBsYXRlLmNsb25lKCk7XG4gICAgICAgIHVDbG9uZS5wb3NpdGlvbi55ID0gdHYucnVudGltZS5jdXJyZW50SGVpZ2h0ICsgMC4xMjtcbiAgICAgICAgdHYuZ3JvdXAuYWRkKHVDbG9uZSk7XG4gICAgICAgIHR2LnVwZ3JhZGVNZXNoID0gdUNsb25lO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmFwcGx5VGlsZUhlaWdodCh0diwgdHYucnVudGltZS5jdXJyZW50SGVpZ2h0KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0VGlsZVJ1bnRpbWUoc3ltYm9sOiBzdHJpbmcpOiBUaWxlUnVudGltZSB8IHVuZGVmaW5lZCB7XG4gICAgcmV0dXJuIHRoaXMudGlsZXMuZ2V0KHN5bWJvbCk/LnJ1bnRpbWU7XG4gIH1cblxuICBwdWJsaWMgZ2V0QWxsVGlsZVJ1bnRpbWVzKCk6IFRpbGVSdW50aW1lW10ge1xuICAgIHJldHVybiBBcnJheS5mcm9tKHRoaXMudGlsZXMudmFsdWVzKCkpLm1hcCgodCkgPT4gdC5ydW50aW1lKTtcbiAgfVxuXG4gIHB1YmxpYyBjb2xsZWN0Q3J5c3RhbFZpc3VhbChzeW1ib2w6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR2ID0gdGhpcy50aWxlcy5nZXQoc3ltYm9sKTtcbiAgICBpZiAoIXR2KSByZXR1cm47XG4gICAgdHYucnVudGltZS5jcnlzdGFsQ29sbGVjdGVkID0gdHJ1ZTtcbiAgICBpZiAodHYuY3J5c3RhbE1lc2gpIHtcbiAgICAgIHR2Lmdyb3VwLnJlbW92ZSh0di5jcnlzdGFsTWVzaCk7XG4gICAgICB0di5jcnlzdGFsTWVzaCA9IG51bGw7XG4gICAgfVxuICAgIGlmICh0di5jcnlzdGFsQmVhbSkge1xuICAgICAgdHYuZ3JvdXAucmVtb3ZlKHR2LmNyeXN0YWxCZWFtKTtcbiAgICAgIHR2LmNyeXN0YWxCZWFtID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5zcGF3bkJ1cnN0KFxuICAgICAgbmV3IFRIUkVFLlZlY3RvcjModHYucnVudGltZS53b3JsZFgsIHR2LnJ1bnRpbWUuY3VycmVudEhlaWdodCArIDAuNSwgdHYucnVudGltZS53b3JsZFopLFxuICAgICAgJyMzOGYyYzQnLFxuICAgICAgMTZcbiAgICApO1xuICB9XG5cbiAgcHVibGljIGNvbGxlY3RVcGdyYWRlVmlzdWFsKHN5bWJvbDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdHYgPSB0aGlzLnRpbGVzLmdldChzeW1ib2wpO1xuICAgIGlmICghdHYpIHJldHVybjtcbiAgICB0di5ydW50aW1lLnVwZ3JhZGVDb2xsZWN0ZWQgPSB0cnVlO1xuICAgIGlmICh0di51cGdyYWRlTWVzaCkge1xuICAgICAgdHYuZ3JvdXAucmVtb3ZlKHR2LnVwZ3JhZGVNZXNoKTtcbiAgICAgIHR2LnVwZ3JhZGVNZXNoID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5zcGF3bkJ1cnN0KFxuICAgICAgbmV3IFRIUkVFLlZlY3RvcjModHYucnVudGltZS53b3JsZFgsIHR2LnJ1bnRpbWUuY3VycmVudEhlaWdodCArIDAuNSwgdHYucnVudGltZS53b3JsZFopLFxuICAgICAgJyNmZmNhNDInLFxuICAgICAgMTZcbiAgICApO1xuICB9XG5cbiAgcHVibGljIHBsYWNlUm92ZXJJbnN0YW50KHN5bWJvbDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdHYgPSB0aGlzLnRpbGVzLmdldChzeW1ib2wpO1xuICAgIGlmICghdHYpIHJldHVybjtcbiAgICB0aGlzLnJvdmVyRnJvbS5zZXQodHYucnVudGltZS53b3JsZFgsIHR2LnJ1bnRpbWUuY3VycmVudEhlaWdodCwgdHYucnVudGltZS53b3JsZFopO1xuICAgIHRoaXMucm92ZXJUby5jb3B5KHRoaXMucm92ZXJGcm9tKTtcbiAgICB0aGlzLnJvdmVySG9wVCA9IDEuMDtcbiAgICB0aGlzLnJvdmVyUm9vdC5wb3NpdGlvbi5jb3B5KHRoaXMucm92ZXJUbyk7XG4gIH1cblxuICBwdWJsaWMgaG9wUm92ZXJUbyhzeW1ib2w6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR2ID0gdGhpcy50aWxlcy5nZXQoc3ltYm9sKTtcbiAgICBpZiAoIXR2KSByZXR1cm47XG4gICAgdGhpcy5yb3ZlckZyb20uY29weSh0aGlzLnJvdmVyUm9vdC5wb3NpdGlvbik7XG4gICAgdGhpcy5yb3ZlclRvLnNldCh0di5ydW50aW1lLndvcmxkWCwgdHYucnVudGltZS50YXJnZXRIZWlnaHQsIHR2LnJ1bnRpbWUud29ybGRaKTtcbiAgICBjb25zdCBkeCA9IHRoaXMucm92ZXJUby54IC0gdGhpcy5yb3ZlckZyb20ueDtcbiAgICBjb25zdCBkeiA9IHRoaXMucm92ZXJUby56IC0gdGhpcy5yb3ZlckZyb20uejtcbiAgICBpZiAoTWF0aC5hYnMoZHgpID4gMC4wMSB8fCBNYXRoLmFicyhkeikgPiAwLjAxKSB7XG4gICAgICB0aGlzLnJvdmVyVGFyZ2V0RmFjaW5nID0gTWF0aC5hdGFuMihkeCwgZHopO1xuICAgIH1cbiAgICB0aGlzLnJvdmVySG9wVCA9IDAuMDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRSb3ZlcldvcmxkUG9zKCk6IFRIUkVFLlZlY3RvcjMge1xuICAgIHJldHVybiB0aGlzLnJvdmVyUm9vdC5wb3NpdGlvbjtcbiAgfVxuXG4gIHB1YmxpYyByZWZyZXNoU3BlY3Ryb21ldGVyQmVhY29ucyhcbiAgICBjdXJyZW50U3ltYm9sOiBzdHJpbmcsXG4gICAgc3BlY3Ryb21ldGVyTGV2ZWw6IG51bWJlcixcbiAgICBzaGllbGRCdXJzdEFjdGl2ZTogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjdXJUdiA9IHRoaXMudGlsZXMuZ2V0KGN1cnJlbnRTeW1ib2wpO1xuICAgIGlmICghY3VyVHYpIHJldHVybjtcbiAgICBjb25zdCBjdXJFbCA9IGN1clR2LnJ1bnRpbWUuZWxlbWVudDtcblxuICAgIGZvciAoY29uc3QgdHYgb2YgdGhpcy50aWxlcy52YWx1ZXMoKSkge1xuICAgICAgY29uc3QgZWwgPSB0di5ydW50aW1lLmVsZW1lbnQ7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5hYnMoZWwuY29sIC0gY3VyRWwuY29sKSArIE1hdGguYWJzKGVsLnJvdyAtIGN1ckVsLnJvdyk7XG4gICAgICBjb25zdCBpc0FkaiA9IGRpc3QgPT09IDEgJiYgdHYucnVudGltZS5pc290b3BlU3RhdGUgIT09ICdjb2xsYXBzZWQnO1xuICAgICAgY29uc3QgaXNIb3ZlcmVkID0gdGhpcy5ob3ZlcmVkU3ltYm9sID09PSBlbC5zeW1ib2w7XG4gICAgICBjb25zdCBoYXNBY3RpdmVDcnlzdGFsID0gdHYucnVudGltZS5oYXNDcnlzdGFsICYmICF0di5ydW50aW1lLmNyeXN0YWxDb2xsZWN0ZWQ7XG5cbiAgICAgIC8vIFNob3cgYmVhY29uIGlmIGFkamFjZW50IHdpdGggc3BlY3Ryb21ldGVyID49IDEsIE9SIGhvdmVyZWQsIE9SIGhhcyBhbiB1bmNvbGxlY3RlZCBjcnlzdGFsXG4gICAgICBjb25zdCBzaG91bGRTaG93ID1cbiAgICAgICAgKGlzQWRqICYmIHNwZWN0cm9tZXRlckxldmVsID49IDEpIHx8XG4gICAgICAgIChpc0hvdmVyZWQgJiYgaXNBZGopIHx8XG4gICAgICAgIGhhc0FjdGl2ZUNyeXN0YWw7XG5cbiAgICAgIHR2LmJlYWNvblNwcml0ZS52aXNpYmxlID0gc2hvdWxkU2hvdztcbiAgICAgIGlmICghc2hvdWxkU2hvdykgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGN0eCA9IHR2LmJlYWNvbkNhbnZhcy5nZXRDb250ZXh0KCcyZCcpITtcbiAgICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgMTkyLCA5Nik7XG5cbiAgICAgIGxldCBib3JkZXJDb2xvciA9ICcjM2VlNmZmJztcbiAgICAgIGxldCBsaW5lMSA9IGAke2VsLnN5bWJvbH1gO1xuICAgICAgbGV0IGxpbmUyID0gJyc7XG5cbiAgICAgIGlmIChpc0Fkaikge1xuICAgICAgICBjb25zdCBldmFsUmVzID0gZXZhbHVhdGVNb3ZlKGN1ckVsLCBlbCwgdGhpcy5jdXJyZW50VHJlbmQsIHRoaXMuY3VycmVudERpcmVjdGlvbik7XG4gICAgICAgIGlmIChldmFsUmVzLmxlZ2FsKSB7XG4gICAgICAgICAgYm9yZGVyQ29sb3IgPSAnIzM4ZTg5ZSc7XG4gICAgICAgICAgbGluZTEgPSBzcGVjdHJvbWV0ZXJMZXZlbCA+PSAxID8gYFx1MjVCMiAke2VsLnN5bWJvbH1gIDogYCR7ZWwuc3ltYm9sfWA7XG4gICAgICAgIH0gZWxzZSBpZiAoc2hpZWxkQnVyc3RBY3RpdmUpIHtcbiAgICAgICAgICBib3JkZXJDb2xvciA9ICcjZmZjYTQyJztcbiAgICAgICAgICBsaW5lMSA9IGBcdTI1QzggJHtlbC5zeW1ib2x9YDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBib3JkZXJDb2xvciA9ICcjZmY1YjY5JztcbiAgICAgICAgICBsaW5lMSA9IHNwZWN0cm9tZXRlckxldmVsID49IDEgPyBgXHUyNUJDICR7ZWwuc3ltYm9sfWAgOiBgJHtlbC5zeW1ib2x9YDtcbiAgICAgICAgfVxuICAgICAgICBpZiAoc3BlY3Ryb21ldGVyTGV2ZWwgPj0gMikge1xuICAgICAgICAgIGxpbmUyID0gZ2V0VHJlbmRTaG9ydFZhbHVlKGVsLCB0aGlzLmN1cnJlbnRUcmVuZCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc3BlY3Ryb21ldGVyTGV2ZWwgPj0gMSkge1xuICAgICAgICAgIGxpbmUyID0gZXZhbFJlcy5sZWdhbCA/ICdTQUZFJyA6IHNoaWVsZEJ1cnN0QWN0aXZlID8gJ1NISUVMREVEJyA6ICdEUkFJTic7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoaGFzQWN0aXZlQ3J5c3RhbCkge1xuICAgICAgICBib3JkZXJDb2xvciA9ICcjMzhmMmM0JztcbiAgICAgICAgbGluZTEgPSBgXHUyNUM2ICR7ZWwuc3ltYm9sfWA7XG4gICAgICAgIGlmIChzcGVjdHJvbWV0ZXJMZXZlbCA+PSAyKSB7XG4gICAgICAgICAgbGluZTIgPSBnZXRUcmVuZFNob3J0VmFsdWUoZWwsIHRoaXMuY3VycmVudFRyZW5kKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBEcmF3IGNyaXNwIHBpbGxcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg5LCAxOCwgMzQsIDAuODgpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5yb3VuZFJlY3QoMTQsIDEyLCAxNjQsIDcyLCAxNCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYm9yZGVyQ29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAyOHB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChsaW5lMSwgOTYsIGxpbmUyID8gMzYgOiA0OSk7XG5cbiAgICAgIGlmIChsaW5lMikge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYm9yZGVyQ29sb3I7XG4gICAgICAgIGN0eC5mb250ID0gJzcwMCAyMXB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGxpbmUyLCA5NiwgNjUpO1xuICAgICAgfVxuXG4gICAgICB0di5iZWFjb25UZXgubmVlZHNVcGRhdGUgPSB0cnVlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRUaXRsZU9yYml0TW9kZShlbmFibGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU9yYml0TW9kZSA9IGVuYWJsZWQ7XG4gIH1cblxuICBwdWJsaWMgcGlja1RpbGVBdENsaWVudFBvcyhjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IHN0cmluZyB8IG51bGwge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLnJlbmRlcmVyLmRvbUVsZW1lbnQuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKHJlY3Qud2lkdGggPD0gMCB8fCByZWN0LmhlaWdodCA8PSAwKSByZXR1cm4gbnVsbDtcbiAgICB0aGlzLnBvaW50ZXJOZGMueCA9ICgoY2xpZW50WCAtIHJlY3QubGVmdCkgLyByZWN0LndpZHRoKSAqIDIgLSAxO1xuICAgIHRoaXMucG9pbnRlck5kYy55ID0gLSgoY2xpZW50WSAtIHJlY3QudG9wKSAvIHJlY3QuaGVpZ2h0KSAqIDIgKyAxO1xuICAgIHRoaXMucmF5Y2FzdGVyLnNldEZyb21DYW1lcmEodGhpcy5wb2ludGVyTmRjLCB0aGlzLmNhbWVyYSk7XG4gICAgY29uc3QgaGl0cyA9IHRoaXMucmF5Y2FzdGVyLmludGVyc2VjdE9iamVjdHModGhpcy50aWxlUGlja01lc2hlcywgZmFsc2UpO1xuICAgIGlmIChoaXRzLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IHN5bSA9IGhpdHNbMF0ub2JqZWN0LnVzZXJEYXRhLnN5bWJvbCBhcyBzdHJpbmcgfCB1bmRlZmluZWQ7XG4gICAgICByZXR1cm4gc3ltID8/IG51bGw7XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHVibGljIHNldEhvdmVyZWRUaWxlKHN5bWJvbDogc3RyaW5nIHwgbnVsbCwgY3VycmVudFN5bWJvbDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5ob3ZlcmVkU3ltYm9sID0gc3ltYm9sO1xuICAgIGlmICghc3ltYm9sKSB7XG4gICAgICB0aGlzLmhvdmVyUmluZy52aXNpYmxlID0gZmFsc2U7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHR2ID0gdGhpcy50aWxlcy5nZXQoc3ltYm9sKTtcbiAgICBjb25zdCBjdXJUdiA9IHRoaXMudGlsZXMuZ2V0KGN1cnJlbnRTeW1ib2wpO1xuICAgIGlmICghdHYgfHwgIWN1clR2KSB7XG4gICAgICB0aGlzLmhvdmVyUmluZy52aXNpYmxlID0gZmFsc2U7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGRpc3QgPVxuICAgICAgTWF0aC5hYnModHYucnVudGltZS5lbGVtZW50LmNvbCAtIGN1clR2LnJ1bnRpbWUuZWxlbWVudC5jb2wpICtcbiAgICAgIE1hdGguYWJzKHR2LnJ1bnRpbWUuZWxlbWVudC5yb3cgLSBjdXJUdi5ydW50aW1lLmVsZW1lbnQucm93KTtcbiAgICBpZiAoZGlzdCA9PT0gMSAmJiB0di5ydW50aW1lLmlzb3RvcGVTdGF0ZSAhPT0gJ2NvbGxhcHNlZCcpIHtcbiAgICAgIHRoaXMuaG92ZXJSaW5nLnZpc2libGUgPSB0cnVlO1xuICAgICAgdGhpcy5ob3ZlclJpbmcucG9zaXRpb24uc2V0KHR2LnJ1bnRpbWUud29ybGRYLCB0di5ydW50aW1lLmN1cnJlbnRIZWlnaHQgKyAwLjA0LCB0di5ydW50aW1lLndvcmxkWik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaG92ZXJSaW5nLnZpc2libGUgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFwcGx5VGlsZUhlaWdodCh0djogVGlsZVZpc3VhbCwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZEggPSBNYXRoLm1heCgwLjA4LCBoKTtcbiAgICB0di5waWxsYXJNZXNoLnNjYWxlLnkgPSBjbGFtcGVkSDtcbiAgICB0di5jYXBNZXNoLnBvc2l0aW9uLnkgPSBjbGFtcGVkSCArIDAuMDE1O1xuICAgIHR2Lmlzb3RvcGVSaW5nLnBvc2l0aW9uLnkgPSBjbGFtcGVkSCArIDAuMDI1O1xuICAgIHR2LmJlYWNvblNwcml0ZS5wb3NpdGlvbi55ID0gY2xhbXBlZEggKyAodHYuY3J5c3RhbE1lc2ggPyAxLjY1IDogMS4wOCk7XG4gICAgaWYgKHR2LmNyeXN0YWxNZXNoKSB7XG4gICAgICB0di5jcnlzdGFsTWVzaC5wb3NpdGlvbi55ID0gY2xhbXBlZEggKyAwLjE0ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi44ICsgdHYucnVudGltZS5lbGVtZW50LnopICogMC4wOTtcbiAgICB9XG4gICAgaWYgKHR2LmNyeXN0YWxCZWFtKSB7XG4gICAgICB0di5jcnlzdGFsQmVhbS5wb3NpdGlvbi55ID0gY2xhbXBlZEg7XG4gICAgfVxuICAgIGlmICh0di51cGdyYWRlTWVzaCkge1xuICAgICAgdHYudXBncmFkZU1lc2gucG9zaXRpb24ueSA9IGNsYW1wZWRIICsgMC4xMiArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuMikgKiAwLjA4O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlciwgY3VycmVudFN5bWJvbDogc3RyaW5nLCBzaGllbGRCdXJzdEFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIEdlbnRsZSBjYW1lcmEgb3JiaXQgb24gdGl0bGUgc2NyZWVuXG4gICAgaWYgKHRoaXMudGl0bGVPcmJpdE1vZGUpIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gMC42MiArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuMjIpICogMC4yODtcbiAgICAgIGNvbnN0IHJhZGl1cyA9IDE5LjI7XG4gICAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi54ID0gTWF0aC5zaW4oYW5nbGUpICogcmFkaXVzO1xuICAgICAgdGhpcy5jYW1lcmEucG9zaXRpb24ueiA9IE1hdGguY29zKGFuZ2xlKSAqIHJhZGl1cztcbiAgICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLnkgPSAxMy40O1xuICAgICAgdGhpcy5jYW1lcmEubG9va0F0KHRoaXMuYm9hcmRDZW50ZXIpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbnRyb2xzLnVwZGF0ZSgpO1xuICAgIH1cblxuICAgIC8vIFNtb290aGx5IG1vcnBoIHRpbGUgaGVpZ2h0cywgcGxhdGVhdSBjb2xvcnMsIGFuZCBpc290b3BlIHNoYWtlL2NvbGxhcHNlXG4gICAgZm9yIChjb25zdCB0diBvZiB0aGlzLnRpbGVzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCByID0gdHYucnVudGltZTtcbiAgICAgIGxldCBkZXNpcmVkSCA9IHIudGFyZ2V0SGVpZ2h0O1xuXG4gICAgICBpZiAoci5pc290b3BlU3RhdGUgPT09ICdjb2xsYXBzZWQnKSB7XG4gICAgICAgIGRlc2lyZWRIID0gMC4wODtcbiAgICAgICAgdHYucGlsbGFyTWVzaC52aXNpYmxlID0gZmFsc2U7XG4gICAgICAgIHR2LmNhcE1lc2gudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgICB0di5pc290b3BlUmluZy52aXNpYmxlID0gZmFsc2U7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0di5waWxsYXJNZXNoLnZpc2libGUgPSB0cnVlO1xuICAgICAgICB0di5jYXBNZXNoLnZpc2libGUgPSB0cnVlO1xuICAgICAgICB0di5pc290b3BlUmluZy52aXNpYmxlID0gci5pc0lzb3RvcGU7XG4gICAgICB9XG5cbiAgICAgIHIuY3VycmVudEhlaWdodCArPSAoZGVzaXJlZEggLSByLmN1cnJlbnRIZWlnaHQpICogTWF0aC5taW4oMSwgZHQgKiA4LjUpO1xuICAgICAgdHYuYmFzZUNvbG9yLmxlcnAodHYudGFyZ2V0Q29sb3IsIE1hdGgubWluKDEsIGR0ICogNi4wKSk7XG4gICAgICB0di5waWxsYXJNYXQuY29sb3IuY29weSh0di5iYXNlQ29sb3IpO1xuXG4gICAgICAvLyBJc290b3BlIGNyYWNraW5nIHNoYWtlICsgcHVsc2luZyB3YXJuaW5nIGNvbG9yXG4gICAgICBpZiAoci5pc290b3BlU3RhdGUgPT09ICdjcmFja2luZycpIHtcbiAgICAgICAgY29uc3Qgc2hha2UgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA0OCkgKiAwLjA1O1xuICAgICAgICB0di5ncm91cC5wb3NpdGlvbi54ID0gci53b3JsZFggKyBzaGFrZTtcbiAgICAgICAgdHYuZ3JvdXAucG9zaXRpb24ueiA9IHIud29ybGRaICsgTWF0aC5jb3ModGhpcy5lbGFwc2VkICogNDIpICogMC4wNDtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyMik7XG4gICAgICAgIHR2Lmlzb3RvcGVSaW5nTWF0LmNvbG9yLnNldChwdWxzZSA+IDAuNSA/ICcjZmYzYjVjJyA6ICcjZmZiZjNjJyk7XG4gICAgICAgIHR2LnBpbGxhck1hdC5lbWlzc2l2ZS5zZXQoJyM2NjExMWMnKTtcbiAgICAgICAgdHYucGlsbGFyTWF0LmVtaXNzaXZlSW50ZW5zaXR5ID0gMC40ICsgcHVsc2UgKiAwLjU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0di5ncm91cC5wb3NpdGlvbi54ID0gci53b3JsZFg7XG4gICAgICAgIHR2Lmdyb3VwLnBvc2l0aW9uLnogPSByLndvcmxkWjtcbiAgICAgICAgdHYucGlsbGFyTWF0LmVtaXNzaXZlLnNldCgnIzAwMDAwMCcpO1xuICAgICAgICB0di5waWxsYXJNYXQuZW1pc3NpdmVJbnRlbnNpdHkgPSAwO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmFwcGx5VGlsZUhlaWdodCh0diwgci5jdXJyZW50SGVpZ2h0KTtcblxuICAgICAgaWYgKHR2LmNyeXN0YWxNZXNoKSB7XG4gICAgICAgIHR2LmNyeXN0YWxNZXNoLnJvdGF0aW9uLnkgKz0gZHQgKiAxLjQ7XG4gICAgICB9XG4gICAgICBpZiAodHYudXBncmFkZU1lc2gpIHtcbiAgICAgICAgdHYudXBncmFkZU1lc2gucm90YXRpb24ueSArPSBkdCAqIDEuOTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSb3ZlciBwYXJhYm9saWMgaG9wICsgc21vb3RoIHR1cm4gKyBkaXNoIHNwaW5cbiAgICBjb25zdCBjdXJUdiA9IHRoaXMudGlsZXMuZ2V0KGN1cnJlbnRTeW1ib2wpO1xuICAgIGlmICh0aGlzLnJvdmVySG9wVCA8IDEuMCkge1xuICAgICAgdGhpcy5yb3ZlckhvcFQgPSBNYXRoLm1pbigxLjAsIHRoaXMucm92ZXJIb3BUICsgZHQgLyB0aGlzLnJvdmVySG9wRHVyKTtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLnJvdmVySG9wVDtcbiAgICAgIGNvbnN0IHNtb290aCA9IHQgKiB0ICogKDMgLSAyICogdCk7XG4gICAgICBjb25zdCB4ID0gVEhSRUUuTWF0aFV0aWxzLmxlcnAodGhpcy5yb3ZlckZyb20ueCwgdGhpcy5yb3ZlclRvLngsIHNtb290aCk7XG4gICAgICBjb25zdCB6ID0gVEhSRUUuTWF0aFV0aWxzLmxlcnAodGhpcy5yb3ZlckZyb20ueiwgdGhpcy5yb3ZlclRvLnosIHNtb290aCk7XG4gICAgICBjb25zdCBiYXNlWSA9IFRIUkVFLk1hdGhVdGlscy5sZXJwKHRoaXMucm92ZXJGcm9tLnksIHRoaXMucm92ZXJUby55LCBzbW9vdGgpO1xuICAgICAgY29uc3QgYXJjID0gTWF0aC5zaW4odCAqIE1hdGguUEkpICogMC43MjtcbiAgICAgIHRoaXMucm92ZXJSb290LnBvc2l0aW9uLnNldCh4LCBiYXNlWSArIGFyYywgeik7XG4gICAgfSBlbHNlIGlmIChjdXJUdikge1xuICAgICAgdGhpcy5yb3ZlclJvb3QucG9zaXRpb24uc2V0KGN1clR2LnJ1bnRpbWUud29ybGRYLCBjdXJUdi5ydW50aW1lLmN1cnJlbnRIZWlnaHQsIGN1clR2LnJ1bnRpbWUud29ybGRaKTtcbiAgICB9XG5cbiAgICAvLyBTaG9ydGVzdC1hbmdsZSB0dXJuIGZvciByb3ZlclxuICAgIGxldCBkaWZmID0gdGhpcy5yb3ZlclRhcmdldEZhY2luZyAtIHRoaXMucm92ZXJGYWNpbmc7XG4gICAgd2hpbGUgKGRpZmYgPiBNYXRoLlBJKSBkaWZmIC09IE1hdGguUEkgKiAyO1xuICAgIHdoaWxlIChkaWZmIDwgLU1hdGguUEkpIGRpZmYgKz0gTWF0aC5QSSAqIDI7XG4gICAgdGhpcy5yb3ZlckZhY2luZyArPSBkaWZmICogTWF0aC5taW4oMSwgZHQgKiAxNCk7XG4gICAgdGhpcy5yb3ZlclJvb3Qucm90YXRpb24ueSA9IHRoaXMucm92ZXJGYWNpbmc7XG5cbiAgICAvLyBTcGluIHNwZWN0cm9tZXRlciBkaXNoIGNsZWFubHkgb24gaXRzIHBpdm90XG4gICAgaWYgKHRoaXMuc3BlY3Ryb21ldGVyRGlzaCkge1xuICAgICAgdGhpcy5zcGVjdHJvbWV0ZXJEaXNoLnJvdGF0aW9uLnkgKz0gZHQgKiAxLjY1O1xuICAgIH1cblxuICAgIC8vIFNoaWVsZCBCdXJzdCBEb21lIHB1bHNlXG4gICAgY29uc3QgdGFyZ2V0RG9tZU9wYWNpdHkgPSBzaGllbGRCdXJzdEFjdGl2ZSA/IDAuMzQgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxMCkgKiAwLjA4IDogMC4wO1xuICAgIHRoaXMuc2hpZWxkRG9tZU1hdC5vcGFjaXR5ICs9ICh0YXJnZXREb21lT3BhY2l0eSAtIHRoaXMuc2hpZWxkRG9tZU1hdC5vcGFjaXR5KSAqIE1hdGgubWluKDEsIGR0ICogMTApO1xuICAgIHRoaXMuc2hpZWxkRG9tZS5yb3RhdGlvbi55ICs9IGR0ICogMS4yO1xuXG4gICAgLy8gQW1iaWVudCBmbG9hdGluZyBpb24gbW90ZXNcbiAgICBjb25zdCBwb3NBdHRyID0gdGhpcy5hbWJpZW50TW90ZXMuZ2VvbWV0cnkuYXR0cmlidXRlcy5wb3NpdGlvbiBhcyBUSFJFRS5CdWZmZXJBdHRyaWJ1dGU7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwb3NBdHRyLmNvdW50OyBpKyspIHtcbiAgICAgIGxldCB5ID0gcG9zQXR0ci5nZXRZKGkpICsgZHQgKiAwLjI1O1xuICAgICAgaWYgKHkgPiA5LjUpIHkgPSAwLjg7XG4gICAgICBwb3NBdHRyLnNldFkoaSwgeSk7XG4gICAgfVxuICAgIHBvc0F0dHIubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG4gICAgLy8gVXBkYXRlIGJ1cnN0IHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgaWYgKCFwLmFjdGl2ZSkgY29udGludWU7XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICBwLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICBwLm1lc2gudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAudmVsLnkgLT0gNy41ICogZHQ7XG4gICAgICBwLm1lc2gucG9zaXRpb24uYWRkU2NhbGVkVmVjdG9yKHAudmVsLCBkdCk7XG4gICAgICBwLm1lc2gucm90YXRpb24ueCArPSBkdCAqIDY7XG4gICAgICBwLm1lc2gucm90YXRpb24ueSArPSBkdCAqIDU7XG4gICAgICBjb25zdCByZW1haW4gPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgcC5tZXNoLnNjYWxlLnNldFNjYWxhcihyZW1haW4pO1xuICAgICAgKHAubWVzaC5tYXRlcmlhbCBhcyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCkub3BhY2l0eSA9IHJlbWFpbjtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHRoaXMuc2NlbmUsIHRoaXMuY2FtZXJhKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMSwgd2lkdGgpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgxLCBoZWlnaHQpO1xuICAgIGNvbnN0IGFzcGVjdCA9IHcgLyBoO1xuICAgIHRoaXMuY2FtZXJhLmFzcGVjdCA9IGFzcGVjdDtcbiAgICAvLyBXaWRlbiBGT1Ygc2xpZ2h0bHkgb24gbmFycm93ZXIgdmlld3BvcnRzIChlZGl0b3IgcGFuZSAvIG1vYmlsZSkgc28gdGhlIGZ1bGwgOHg1IFBlcmlvZGljIFRhYmxlIHN0YXlzIGZyYW1lZFxuICAgIHRoaXMuY2FtZXJhLmZvdiA9IGFzcGVjdCA8IDEuMSA/IDQ4IDogYXNwZWN0IDwgMS41ID8gNDMgOiAzODtcbiAgICB0aGlzLmNhbWVyYS51cGRhdGVQcm9qZWN0aW9uTWF0cml4KCk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRTaXplKHcsIGgsIGZhbHNlKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRXYXJtdXBUZXh0dXJlcygpOiBUSFJFRS5UZXh0dXJlW10ge1xuICAgIHJldHVybiBbdGhpcy50aWxlU3VyZmFjZVRleF07XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBVUEsS0FBQyxXQUFXO0FBRVY7QUFTQSxVQUFJQSxnQkFBZSxXQUFXO0FBQzVCLGFBQUssS0FBSztBQUFBLE1BQ1o7QUFDQSxNQUFBQSxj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O0FBR0EsZUFBSyxZQUFZO0FBQ2pCLGVBQUssU0FBUztBQUNkLGVBQUssVUFBVSxDQUFDO0FBQ2hCLGVBQUssYUFBYSxDQUFDO0FBQ25CLGVBQUssU0FBUyxDQUFDO0FBQ2YsZUFBSyxZQUFZO0FBR2pCLGVBQUssU0FBUyxFQUFFLFFBQVEsQ0FBQyxFQUFDLElBQUksRUFBRSxNQUFLLENBQUMsSUFBSSxDQUFDO0FBQzNDLGVBQUssVUFBVSxFQUFFLFNBQVMsQ0FBQyxFQUFDLElBQUksRUFBRSxPQUFNLENBQUMsSUFBSSxDQUFDO0FBQzlDLGVBQUssVUFBVSxFQUFFLFNBQVMsQ0FBQyxFQUFDLElBQUksRUFBRSxPQUFNLENBQUMsSUFBSSxDQUFDO0FBQzlDLGVBQUssZUFBZSxFQUFFLGNBQWMsQ0FBQyxFQUFDLElBQUksRUFBRSxZQUFXLENBQUMsSUFBSSxDQUFDO0FBQzdELGVBQUssZUFBZSxFQUFFLGNBQWMsQ0FBQyxFQUFDLElBQUksRUFBRSxZQUFXLENBQUMsSUFBSSxDQUFDO0FBQzdELGVBQUssV0FBVyxFQUFFLFVBQVUsQ0FBQyxFQUFDLElBQUksRUFBRSxRQUFPLENBQUMsSUFBSSxDQUFDO0FBQ2pELGVBQUssVUFBVSxFQUFFLFNBQVMsQ0FBQyxFQUFDLElBQUksRUFBRSxPQUFNLENBQUMsSUFBSSxDQUFDO0FBQzlDLGVBQUssVUFBVSxFQUFFLFNBQVMsQ0FBQyxFQUFDLElBQUksRUFBRSxPQUFNLENBQUMsSUFBSSxDQUFDO0FBQzlDLGVBQUssVUFBVSxFQUFFLFNBQVMsQ0FBQyxFQUFDLElBQUksRUFBRSxPQUFNLENBQUMsSUFBSSxDQUFDO0FBQzlDLGVBQUssWUFBWSxFQUFFLFdBQVcsQ0FBQyxFQUFDLElBQUksRUFBRSxTQUFRLENBQUMsSUFBSSxDQUFDO0FBQ3BELGVBQUssVUFBVSxFQUFFLFNBQVMsQ0FBQyxFQUFDLElBQUksRUFBRSxPQUFNLENBQUMsSUFBSSxDQUFDO0FBQzlDLGVBQUssVUFBVSxFQUFFLFNBQVMsQ0FBQyxFQUFDLElBQUksRUFBRSxPQUFNLENBQUMsSUFBSSxDQUFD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QkFBbUIsS0FBSztBQUFBLE1BQ3hCLGVBQWUsS0FBSztBQUFBLE1BQ3BCLG1CQUFtQixLQUFLO0FBQUEsTUFDeEIsbUJBQW1CLEtBQUssdUJBQXVCO0FBQUEsTUFDL0Msc0JBQXNCLEtBQUs7QUFBQSxNQUMzQixxQkFBcUIsS0FBSztBQUFBLE1BQzFCLFFBQVE7QUFBQSxRQUNOLFFBQVEsR0FBRztBQUFBLFFBQ1gsS0FBSyxHQUFHO0FBQUEsUUFDUixLQUFLLEdBQUc7QUFBQSxRQUNSLEdBQUcsS0FBSyxNQUFNLElBQUksSUFBSSxHQUFHLElBQUk7QUFBQSxRQUM3QixHQUFHLEtBQUssTUFBTSxJQUFJLElBQUksR0FBRyxJQUFJO0FBQUEsUUFDN0IsR0FBRyxLQUFLLE1BQU0sSUFBSSxJQUFJLEdBQUcsSUFBSTtBQUFBLE1BQy9CO0FBQUEsTUFDQSxPQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsRUFDRjtBQUFBLEVBRVEsZUFBcUI7QUFDM0IsV0FBTyxPQUFPLEtBQUssT0FBTyxPQUFPLEtBQUssY0FBYyxDQUFDO0FBQUEsRUFDdkQ7QUFBQSxFQUVRLE9BQU8sQ0FBQyxTQUF1QjtBQUNyQyxTQUFLLFFBQVEsc0JBQXNCLEtBQUssSUFBSTtBQUM1QyxTQUFLLE1BQU0sT0FBTyxJQUFJO0FBQ3RCLFVBQU0sS0FBSyxLQUFLLElBQUksS0FBSyxNQUFNLFNBQVMsR0FBRyxJQUFJO0FBRS9DLFNBQUssaUJBQWlCLEVBQUU7QUFDeEIsU0FBSyxNQUFNLE9BQU8sSUFBSSxLQUFLLGVBQWUsS0FBSyx1QkFBdUIsQ0FBQztBQUN2RSxTQUFLLE1BQU0sT0FBTztBQUFBLEVBQ3BCO0FBQ0Y7QUFFQSxJQUFJLGlCQUFpQjsiLAogICJuYW1lcyI6IFsiSG93bGVyR2xvYmFsIiwgIkhvd2xlciIsICJlIiwgImkiLCAiSG93bCIsICJTb3VuZCIsICJUSFJFRSIsICJyYXciLCAiVEhSRUUiXQp9Cg==
