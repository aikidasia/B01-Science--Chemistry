(() => {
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

  // ../tmp/pf-build-phaser-shim-KQJ9pK/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-KQJ9pK/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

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
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/chemistry.ts
  var SHELL_CAPACITIES = [2, 8, 8];
  var SHELL_NAMES = ["K", "L", "M"];
  var ELEMENTS = {
    1: { z: 1, symbol: "H", name: "Hydrogen", typicalN: 0, minStableN: 0, maxStableN: 1 },
    2: { z: 2, symbol: "He", name: "Helium", typicalN: 2, minStableN: 1, maxStableN: 2 },
    3: { z: 3, symbol: "Li", name: "Lithium", typicalN: 4, minStableN: 3, maxStableN: 4 },
    4: { z: 4, symbol: "Be", name: "Beryllium", typicalN: 5, minStableN: 5, maxStableN: 5 },
    5: { z: 5, symbol: "B", name: "Boron", typicalN: 6, minStableN: 5, maxStableN: 6 },
    6: { z: 6, symbol: "C", name: "Carbon", typicalN: 6, minStableN: 6, maxStableN: 7 },
    7: { z: 7, symbol: "N", name: "Nitrogen", typicalN: 7, minStableN: 7, maxStableN: 8 },
    8: { z: 8, symbol: "O", name: "Oxygen", typicalN: 8, minStableN: 8, maxStableN: 10 },
    9: { z: 9, symbol: "F", name: "Fluorine", typicalN: 10, minStableN: 10, maxStableN: 10 },
    10: { z: 10, symbol: "Ne", name: "Neon", typicalN: 10, minStableN: 10, maxStableN: 12 },
    11: { z: 11, symbol: "Na", name: "Sodium", typicalN: 12, minStableN: 12, maxStableN: 12 },
    12: { z: 12, symbol: "Mg", name: "Magnesium", typicalN: 12, minStableN: 12, maxStableN: 14 },
    13: { z: 13, symbol: "Al", name: "Aluminum", typicalN: 14, minStableN: 14, maxStableN: 14 },
    14: { z: 14, symbol: "Si", name: "Silicon", typicalN: 14, minStableN: 14, maxStableN: 16 },
    15: { z: 15, symbol: "P", name: "Phosphorus", typicalN: 16, minStableN: 16, maxStableN: 16 },
    16: { z: 16, symbol: "S", name: "Sulfur", typicalN: 16, minStableN: 16, maxStableN: 18 },
    17: { z: 17, symbol: "Cl", name: "Chlorine", typicalN: 18, minStableN: 18, maxStableN: 20 },
    18: { z: 18, symbol: "Ar", name: "Argon", typicalN: 22, minStableN: 18, maxStableN: 22 }
  };
  var TARGET_ATOMS = [
    { id: "H-1", name: "Hydrogen-1", symbol: "H", z: 1, n: 0, e: 1, mass: 1, subtitle: "Cosmic Fuel", timeBudget: 48 },
    { id: "He-4", name: "Helium-4", symbol: "He", z: 2, n: 2, e: 2, mass: 4, subtitle: "Full K-Shell", timeBudget: 50 },
    { id: "Li-7", name: "Lithium-7", symbol: "Li", z: 3, n: 4, e: 3, mass: 7, subtitle: "Opens L-Shell", timeBudget: 52 },
    { id: "Be-9", name: "Beryllium-9", symbol: "Be", z: 4, n: 5, e: 4, mass: 9, subtitle: "Alkaline Earth", timeBudget: 55 },
    { id: "B-11", name: "Boron-11", symbol: "B", z: 5, n: 6, e: 5, mass: 11, subtitle: "Metalloid Core", timeBudget: 58 },
    { id: "C-12", name: "Carbon-12", symbol: "C", z: 6, n: 6, e: 6, mass: 12, subtitle: "Organic Standard", timeBudget: 62 },
    { id: "N-14", name: "Nitrogen-14", symbol: "N", z: 7, n: 7, e: 7, mass: 14, subtitle: "Atmosphere Core", timeBudget: 65 },
    { id: "O-16", name: "Oxygen-16", symbol: "O", z: 8, n: 8, e: 8, mass: 16, subtitle: "Vital Oxidizer", timeBudget: 68 },
    { id: "F-19", name: "Fluorine-19", symbol: "F", z: 9, n: 10, e: 9, mass: 19, subtitle: "Reactive Halogen", timeBudget: 72 },
    { id: "Ne-20", name: "Neon-20", symbol: "Ne", z: 10, n: 10, e: 10, mass: 20, subtitle: "Full L-Shell", timeBudget: 75 },
    { id: "Na-23", name: "Sodium-23", symbol: "Na", z: 11, n: 12, e: 11, mass: 23, subtitle: "Opens M-Shell", timeBudget: 80 },
    { id: "Mg-24", name: "Magnesium-24", symbol: "Mg", z: 12, n: 12, e: 12, mass: 24, subtitle: "Stellar Forge", timeBudget: 85 }
  ];
  function formatCharge(charge) {
    if (charge === 0) return "NEUTRAL (0)";
    if (charge > 0) return `+${charge} CATION`;
    return `${charge} ANION`;
  }
  function analyzeAtom(p, n, e, target) {
    const massNumber = p + n;
    const netCharge = p - e;
    const chargeText = formatCharge(netCharge);
    const info = ELEMENTS[p];
    let symbol = "--";
    let elementName = "Vacuum";
    if (p > 0 && info) {
      symbol = info.symbol;
      elementName = info.name;
    } else if (p > 18) {
      symbol = "??";
      elementName = "Superheavy";
    }
    let isRadioactive = false;
    if (p === 0 && n > 0) {
      isRadioactive = true;
    } else if (p > 18) {
      isRadioactive = true;
    } else if (info) {
      if (n < info.minStableN || n > info.maxStableN) {
        isRadioactive = true;
      }
    }
    const isIon = p !== e;
    const isProtonMatch = p === target.z;
    const isNeutronMatch = n === target.n;
    const isElectronMatch = e === target.e;
    const isExactMatch = isProtonMatch && isNeutronMatch && isElectronMatch;
    let statusText = "LOAD PARTICLES";
    let statusColor = 6809849;
    if (isExactMatch) {
      statusText = "STABLE TARGET LOCKED";
      statusColor = 3462041;
    } else if (p === 0 && n === 0 && e === 0) {
      statusText = "CHAMBER EMPTY";
      statusColor = 9741240;
    } else if (isRadioactive) {
      statusText = "RADIOACTIVE WOBBLE!";
      statusColor = 16007006;
    } else if (!isProtonMatch) {
      statusText = p < target.z ? `NEED +${target.z - p} PROTON${target.z - p > 1 ? "S" : ""}` : `EXCESS PROTONS (-${p - target.z})`;
      statusColor = 16498468;
    } else if (!isNeutronMatch) {
      statusText = n < target.n ? `ADD ${target.n - n} NEUTRON${target.n - n > 1 ? "S" : ""}` : `EXCESS NEUTRONS (-${n - target.n})`;
      statusColor = 16498468;
    } else if (isIon) {
      statusText = `ION CHARGE: ${netCharge > 0 ? "+" : ""}${netCharge}`;
      statusColor = 3718648;
    }
    return {
      p,
      n,
      e,
      symbol,
      elementName,
      massNumber,
      netCharge,
      chargeText,
      isRadioactive,
      isIon,
      isProtonMatch,
      isNeutronMatch,
      isElectronMatch,
      isExactMatch,
      statusText,
      statusColor
    };
  }
  function getNextOpenShell(shellCounts) {
    for (let i = 0; i < SHELL_CAPACITIES.length; i++) {
      if (shellCounts[i] < SHELL_CAPACITIES[i]) {
        return i;
      }
    }
    return -1;
  }

  // src/platform.ts
  var SAVE_KEY = "subatomic_forge_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestStage: 0,
    muted: false,
    showHints: true
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  var cachedSave = { ...DEFAULT_SAVE };
  function safeParse(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      highScore: typeof obj.highScore === "number" && Number.isFinite(obj.highScore) ? Math.max(0, Math.floor(obj.highScore)) : 0,
      bestStage: typeof obj.bestStage === "number" && Number.isFinite(obj.bestStage) ? Math.max(0, Math.floor(obj.bestStage)) : 0,
      muted: typeof obj.muted === "boolean" ? obj.muted : false,
      showHints: typeof obj.showHints === "boolean" ? obj.showHints : true
    };
  }
  function getCachedSave() {
    return cachedSave;
  }
  async function hydrateSave() {
    const storage = window.pillowfort?.storage;
    try {
      if (storage) {
        const result = await Promise.race([
          storage.get(SAVE_KEY, DEFAULT_SAVE),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (result) {
          cachedSave = safeParse(result);
          return cachedSave;
        }
      } else {
        try {
          const str = window.localStorage.getItem(SAVE_KEY) ?? memoryFallback.get(SAVE_KEY);
          if (str) {
            cachedSave = safeParse(JSON.parse(str));
            return cachedSave;
          }
        } catch {
          const str = memoryFallback.get(SAVE_KEY);
          if (str) {
            cachedSave = safeParse(JSON.parse(str));
            return cachedSave;
          }
        }
      }
    } catch {
    }
    return cachedSave;
  }
  function persistSave(patch) {
    cachedSave = {
      ...cachedSave,
      ...patch,
      highScore: Math.max(cachedSave.highScore, patch.highScore ?? 0),
      bestStage: Math.max(cachedSave.bestStage, patch.bestStage ?? 0)
    };
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(SAVE_KEY, cachedSave).catch(() => {
      });
    } else {
      const serialized = JSON.stringify(cachedSave);
      memoryFallback.set(SAVE_KEY, serialized);
      try {
        window.localStorage.setItem(SAVE_KEY, serialized);
      } catch {
      }
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (!storage?.onAutoSave) {
      return () => {
      };
    }
    return storage.onAutoSave(
      () => {
        const snap = getSnapshot();
        cachedSave = {
          ...cachedSave,
          ...snap,
          highScore: Math.max(cachedSave.highScore, snap.highScore ?? 0),
          bestStage: Math.max(cachedSave.bestStage, snap.bestStage ?? 0)
        };
        return { [SAVE_KEY]: cachedSave };
      },
      { intervalMs: 1e4 }
    );
  }

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var SFX_FILES = {
    pickup: { src: "assets/audio/pickup.wav", volume: 0.45 },
    place_proton: { src: "assets/audio/place_proton.wav", volume: 0.55 },
    place_neutron: { src: "assets/audio/place_neutron.wav", volume: 0.55 },
    place_electron: { src: "assets/audio/place_electron.wav", volume: 0.48 },
    remove: { src: "assets/audio/remove.wav", volume: 0.45 },
    purge: { src: "assets/audio/purge.wav", volume: 0.55 },
    wobble_warn: { src: "assets/audio/wobble_warn.wav", volume: 0.35 },
    stabilize: { src: "assets/audio/stabilize.wav", volume: 0.65 },
    gameover: { src: "assets/audio/gameover.wav", volume: 0.6 },
    ui_click: { src: "assets/audio/ui_click.wav", volume: 0.4 }
  };
  var AudioManager = class {
    bgm = null;
    sfx = {};
    initialized = false;
    unlocked = false;
    muted = false;
    init(initialMuted) {
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
      if (this.initialized) return;
      this.initialized = true;
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_forge.mp3"],
        loop: true,
        volume: 0.32,
        preload: true
      });
      Object.keys(SFX_FILES).forEach((key) => {
        const cfg = SFX_FILES[key];
        this.sfx[key] = new import_howler.Howl({
          src: [cfg.src],
          volume: cfg.volume,
          preload: true
        });
      });
    }
    unlockAndStartBgm() {
      if (!this.initialized) {
        this.init(this.muted);
      }
      this.unlocked = true;
      try {
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          import_howler.Howler.ctx.resume().catch(() => {
          });
        }
        if (this.bgm && !this.bgm.playing() && !this.muted) {
          this.bgm.play();
        }
      } catch {
      }
    }
    play(key) {
      if (!this.unlocked || this.muted) return;
      const sound = this.sfx[key];
      if (sound) {
        try {
          sound.play();
        } catch {
        }
      }
    }
    isMuted() {
      return this.muted;
    }
    setMuted(mute) {
      this.muted = mute;
      import_howler.Howler.mute(mute);
      if (!mute && this.unlocked && this.bgm && !this.bgm.playing()) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      if (!this.muted) {
        this.play("ui_click");
      }
      return this.muted;
    }
  };
  var audioManager = new AudioManager();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      this.load.image("lab_chamber", "assets/backgrounds/lab_chamber.png");
      this.load.image("proton", "assets/sprites/proton.png");
      this.load.image("neutron", "assets/sprites/neutron.png");
      this.load.image("electron", "assets/sprites/electron.png");
      this.load.image("tongs", "assets/sprites/tongs.png");
      this.load.image("technician_holo", "assets/sprites/technician_holo.png");
      this.load.image("star_confetti", "assets/sprites/star_confetti.png");
    }
    create() {
      audioManager.init(getCachedSave().muted);
      hydrateSave().then((save) => {
        audioManager.setMuted(save.muted);
      });
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/GameOverScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var GameOverScene = class extends import_phaser2.default.Scene {
    victory = false;
    finalScore = 0;
    stagesCleared = 0;
    lastAtom = "Hydrogen-1";
    bg;
    panelGfx;
    techSprite;
    headingText;
    subText;
    statsText;
    bestText;
    btnBg;
    btnLabel;
    btnHit;
    restarting = false;
    btnHovered = false;
    constructor() {
      super("GameOverScene");
    }
    init(data) {
      this.victory = Boolean(data?.victory);
      this.finalScore = data?.score ?? 0;
      this.stagesCleared = data?.stagesCleared ?? 0;
      this.lastAtom = data?.lastAtom ?? "Hydrogen-1";
    }
    create() {
      this.restarting = false;
      this.btnHovered = false;
      this.bg = this.add.image(0, 0, "lab_chamber").setOrigin(0.5);
      this.panelGfx = this.add.graphics();
      this.techSprite = this.add.image(0, 0, "technician_holo").setOrigin(0.5);
      this.headingText = this.add.text(0, 0, this.victory ? "QUANTUM MASTER FORGER!" : "CONTAINMENT BREACH", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "40px",
        fontStyle: "bold",
        color: this.victory ? "#fef08a" : "#fda4af",
        stroke: "#040c18",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.subText = this.add.text(
        0,
        0,
        this.victory ? "All 12 target elements stabilized cleanly!" : `Containment destabilized while assembling ${this.lastAtom}`,
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "18px",
          color: "#cbd5e1"
        }
      ).setOrigin(0.5);
      this.statsText = this.add.text(0, 0, `FINAL SCORE: ${this.finalScore.toLocaleString()}   \u2022   ATOMS STABILIZED: ${this.stagesCleared}/${TARGET_ATOMS.length}`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "16px",
        fontStyle: "bold",
        color: "#67e8f9"
      }).setOrigin(0.5);
      const best = Math.max(getCachedSave().highScore, this.finalScore);
      this.bestText = this.add.text(0, 0, `BEST LAB RECORD: ${best.toLocaleString()} PTS`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "14px",
        color: "#fbbf24"
      }).setOrigin(0.5);
      this.btnBg = this.add.graphics();
      this.btnLabel = this.add.text(0, 0, "FORGE AGAIN", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "22px",
        fontStyle: "bold",
        color: "#03131d"
      }).setOrigin(0.5);
      this.btnHit = this.add.zone(0, 0, 240, 54).setInteractive({ useHandCursor: true });
      this.btnHit.on("pointerover", () => {
        this.btnHovered = true;
        this.drawButton();
      });
      this.btnHit.on("pointerout", () => {
        this.btnHovered = false;
        this.drawButton();
      });
      this.btnHit.on("pointerdown", () => this.restartGame());
      this.input.keyboard?.on("keydown-ENTER", () => this.restartGame());
      this.input.keyboard?.on("keydown-SPACE", () => this.restartGame());
      this.layout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
    }
    getVictory() {
      return this.victory;
    }
    getFinalScore() {
      return this.finalScore;
    }
    restartGame() {
      if (this.restarting) return;
      this.restarting = true;
      audioManager.unlockAndStartBgm();
      audioManager.play("ui_click");
      this.scene.start("GameScene", { stageIndex: 0, score: 0, streak: 0 });
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    drawButton() {
      const w = 240;
      const h = 54;
      const bx = this.btnHit.x - w / 2;
      const by = this.btnHit.y - h / 2;
      this.btnBg.clear();
      this.btnBg.fillStyle(this.btnHovered ? 6812671 : 2282478, 1);
      this.btnBg.fillRoundedRect(bx, by, w, h, 10);
      this.btnBg.lineStyle(2, 16707722, this.btnHovered ? 1 : 0.75);
      this.btnBg.strokeRoundedRect(bx, by, w, h, 10);
    }
    layout(w, h) {
      const cx = w / 2;
      const cy = h / 2;
      const compact = h < 480 || w < 800;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(cx, cy).setScale(bgScale);
      const cardW = Math.min(w - 32, compact ? 600 : 660);
      const cardH = Math.min(h - 32, compact ? 310 : 380);
      const cardX = cx - cardW / 2;
      const cardY = cy - cardH / 2;
      this.panelGfx.clear();
      this.panelGfx.fillStyle(331292, 0.88);
      this.panelGfx.fillRoundedRect(cardX, cardY, cardW, cardH, 16);
      this.panelGfx.lineStyle(2, this.victory ? 16498468 : 16007006, 0.85);
      this.panelGfx.strokeRoundedRect(cardX, cardY, cardW, cardH, 16);
      const techSize = compact ? 68 : 96;
      this.techSprite.setPosition(cx, cardY + (compact ? 46 : 66)).setScale(techSize / 256);
      this.headingText.setFontSize(compact ? "28px" : "40px").setPosition(cx, cardY + (compact ? 102 : 142));
      this.subText.setFontSize(compact ? "14px" : "18px").setWordWrapWidth(cardW - 36).setAlign("center").setPosition(cx, cardY + (compact ? 136 : 184));
      this.statsText.setFontSize(compact ? "13px" : "16px").setPosition(cx, cardY + (compact ? 174 : 226));
      this.bestText.setFontSize(compact ? "12px" : "14px").setPosition(cx, cardY + (compact ? 202 : 258));
      const btnY = cardY + cardH - (compact ? 48 : 60);
      this.btnHit.setPosition(cx, btnY);
      this.btnLabel.setPosition(cx, btnY);
      this.drawButton();
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var GameScene = class extends import_phaser3.default.Scene {
    // Run state
    stageIndex = 0;
    score = 0;
    streak = 0;
    stability = 100;
    showHints = true;
    paused = false;
    stabilizing = false;
    stabilizeTimer = 0;
    gameOverTriggered = false;
    simTime = 0;
    wobbleSoundCooldown = 0;
    purgeCharge = 0;
    purgeWaveRadius = -1;
    nextEntityId = 1;
    prevGamepadButtons = [];
    nucleons = [];
    electrons = [];
    confetti = [];
    dragState = null;
    activeTarget;
    analysis;
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    compact = false;
    arenaX = 640;
    arenaY = 360;
    containmentR = 235;
    nucleusR = 66;
    shellRadii = [115, 165, 208];
    particleDisplaySize = 32;
    electronDisplaySize = 26;
    // Scene display objects
    bg;
    arenaGfx;
    fxGfx;
    hudGfx;
    tongsSprite;
    techMini;
    shellLabels = [];
    // Left panel texts
    targetHeaderText;
    targetSymbolText;
    targetNameText;
    targetMetaText;
    targetHintsText;
    wells = [];
    // Right panel texts
    stageScoreText;
    liveHeaderText;
    liveSymbolText;
    liveNameText;
    liveMassText;
    liveChargeText;
    liveStatusText;
    stabilityLabelText;
    stabilityPctText;
    // Buttons
    purgeBtnBg;
    purgeBtnText;
    purgeBtnZone;
    hintBtnBg;
    hintBtnText;
    hintBtnZone;
    muteBtnBg;
    muteBtnText;
    muteBtnZone;
    // Toast / Celebration banner
    toastText;
    toastTimer = 0;
    bannerBg;
    bannerTitle;
    bannerSub;
    pointerPos = { x: 640, y: 360 };
    pointerActive = false;
    unsubAutoSave = null;
    constructor() {
      super("GameScene");
    }
    init(data) {
      this.stageIndex = data?.stageIndex ?? 0;
      this.score = data?.score ?? 0;
      this.streak = data?.streak ?? 0;
    }
    create() {
      this.stability = 100;
      this.paused = false;
      this.stabilizing = false;
      this.stabilizeTimer = 0;
      this.gameOverTriggered = false;
      this.simTime = 0;
      this.wobbleSoundCooldown = 0;
      this.purgeCharge = 0;
      this.purgeWaveRadius = -1;
      this.nextEntityId = 1;
      this.nucleons = [];
      this.electrons = [];
      this.confetti = [];
      this.dragState = null;
      this.wells = [];
      this.shellLabels = [];
      this.toastTimer = 0;
      this.prevGamepadButtons = [];
      const save = getCachedSave();
      this.showHints = save.showHints;
      this.activeTarget = TARGET_ATOMS[Math.min(this.stageIndex, TARGET_ATOMS.length - 1)];
      this.analysis = analyzeAtom(0, 0, 0, this.activeTarget);
      this.input.mouse?.disableContextMenu();
      this.bg = this.add.image(0, 0, "lab_chamber").setOrigin(0.5).setDepth(0);
      this.arenaGfx = this.add.graphics().setDepth(2);
      this.hudGfx = this.add.graphics().setDepth(10);
      this.fxGfx = this.add.graphics().setDepth(28);
      for (let i = 0; i < 3; i++) {
        const lbl = this.add.text(0, 0, `${SHELL_NAMES[i]}\xB7${SHELL_CAPACITIES[i]}`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "12px",
          fontStyle: "bold",
          color: "#67e8f9",
          backgroundColor: "#04101d",
          padding: { x: 4, y: 1 }
        }).setOrigin(0.5).setDepth(4);
        this.shellLabels.push(lbl);
      }
      this.techMini = this.add.image(0, 0, "technician_holo").setOrigin(0.5).setDepth(12);
      this.targetHeaderText = this.add.text(0, 0, "TARGET ATOM", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#38e8ff"
      }).setDepth(12);
      this.targetSymbolText = this.add.text(0, 0, this.activeTarget.symbol, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "40px",
        fontStyle: "bold",
        color: "#fef08a"
      }).setOrigin(0.5).setDepth(12);
      this.targetNameText = this.add.text(0, 0, this.activeTarget.name, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "18px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setDepth(12);
      this.targetMetaText = this.add.text(0, 0, `Z=${this.activeTarget.z}  MASS=${this.activeTarget.mass}`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        color: "#94a3b8"
      }).setDepth(12);
      this.targetHintsText = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#67e8f9"
      }).setDepth(12);
      const wellSpecs = [
        { type: "proton", title: "PROTON (+)", sub: "Nucleus \u2022 +1", color: "#fbbf24" },
        { type: "neutron", title: "NEUTRON (0)", sub: "Nucleus \u2022 0", color: "#cbd5e1" },
        { type: "electron", title: "ELECTRON (-)", sub: "Shells \u2022 -1", color: "#38e8ff" }
      ];
      for (const spec of wellSpecs) {
        const bg = this.add.graphics().setDepth(11);
        const icon = this.add.image(0, 0, spec.type).setOrigin(0.5).setDepth(13);
        const title = this.add.text(0, 0, spec.title, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "15px",
          fontStyle: "bold",
          color: spec.color
        }).setDepth(13);
        const sub = this.add.text(0, 0, spec.sub, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "11px",
          color: "#94a3b8"
        }).setDepth(13);
        const zone = this.add.zone(0, 0, 160, 54).setInteractive({ useHandCursor: true }).setDepth(15);
        const minusBg = this.add.graphics().setDepth(12);
        const minusText = this.add.text(0, 0, "\u2212", {
          fontFamily: '"Space Mono", monospace',
          fontSize: "20px",
          fontStyle: "bold",
          color: "#fca5a5"
        }).setOrigin(0.5).setDepth(13);
        const minusZone = this.add.zone(0, 0, 44, 44).setInteractive({ useHandCursor: true }).setDepth(16);
        const well = {
          type: spec.type,
          bg,
          icon,
          title,
          sub,
          zone,
          minusBg,
          minusText,
          minusZone,
          x: 0,
          y: 0,
          w: 180,
          h: 56
        };
        this.wells.push(well);
        zone.on("pointerdown", (pointer) => {
          audioManager.unlockAndStartBgm();
          if (this.stabilizing || this.gameOverTriggered || this.paused) return;
          if (pointer.rightButtonDown()) {
            this.removeOneParticle(spec.type);
            return;
          }
          this.startDragNew(spec.type, pointer.x, pointer.y);
        });
        minusZone.on("pointerdown", () => {
          audioManager.unlockAndStartBgm();
          if (this.stabilizing || this.gameOverTriggered || this.paused) return;
          this.removeOneParticle(spec.type);
        });
      }
      this.stageScoreText = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fef08a"
      }).setDepth(12);
      this.liveHeaderText = this.add.text(0, 0, "LIVE READOUT", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#38e8ff"
      }).setDepth(12);
      this.liveSymbolText = this.add.text(0, 0, "--", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "38px",
        fontStyle: "bold",
        color: "#e2e8f0"
      }).setOrigin(0.5).setDepth(12);
      this.liveNameText = this.add.text(0, 0, "Vacuum", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "17px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setDepth(12);
      this.liveMassText = this.add.text(0, 0, "MASS: 0", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        color: "#cbd5e1"
      }).setDepth(12);
      this.liveChargeText = this.add.text(0, 0, "CHARGE: NEUTRAL (0)", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#34d399"
      }).setDepth(12);
      this.liveStatusText = this.add.text(0, 0, "CHAMBER EMPTY", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0.5).setDepth(12);
      this.stabilityLabelText = this.add.text(0, 0, "RING STABILITY", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setDepth(12);
      this.stabilityPctText = this.add.text(0, 0, "100%", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#38e8ff"
      }).setOrigin(1, 0).setDepth(12);
      this.purgeBtnBg = this.add.graphics().setDepth(11);
      this.purgeBtnText = this.add.text(0, 0, "PURGE ALL", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fda4af"
      }).setOrigin(0.5).setDepth(13);
      this.purgeBtnZone = this.add.zone(0, 0, 120, 44).setInteractive({ useHandCursor: true }).setDepth(15);
      this.purgeBtnZone.on("pointerdown", () => {
        audioManager.unlockAndStartBgm();
        this.purgeAllParticles(true);
      });
      this.hintBtnBg = this.add.graphics().setDepth(11);
      this.hintBtnText = this.add.text(0, 0, this.showHints ? "HINTS: ON" : "HINTS: OFF", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#67e8f9"
      }).setOrigin(0.5).setDepth(13);
      this.hintBtnZone = this.add.zone(0, 0, 100, 44).setInteractive({ useHandCursor: true }).setDepth(15);
      this.hintBtnZone.on("pointerdown", () => {
        audioManager.unlockAndStartBgm();
        audioManager.play("ui_click");
        this.showHints = !this.showHints;
        persistSave({ showHints: this.showHints });
        this.refreshHudTexts();
      });
      this.muteBtnBg = this.add.graphics().setDepth(11);
      this.muteBtnText = this.add.text(0, 0, audioManager.isMuted() ? "SFX: OFF" : "SFX: ON", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#67e8f9"
      }).setOrigin(0.5).setDepth(13);
      this.muteBtnZone = this.add.zone(0, 0, 100, 44).setInteractive({ useHandCursor: true }).setDepth(15);
      this.muteBtnZone.on("pointerdown", () => {
        audioManager.unlockAndStartBgm();
        const muted = audioManager.toggleMute();
        persistSave({ muted });
        this.muteBtnText.setText(muted ? "SFX: OFF" : "SFX: ON");
      });
      this.toastText = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "16px",
        fontStyle: "bold",
        color: "#fef08a",
        backgroundColor: "#071426",
        padding: { x: 12, y: 6 }
      }).setOrigin(0.5).setDepth(35).setAlpha(0);
      this.bannerBg = this.add.graphics().setDepth(40).setVisible(false);
      this.bannerTitle = this.add.text(0, 0, "STABLE ATOM LOCKED!", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "34px",
        fontStyle: "bold",
        color: "#fef08a",
        stroke: "#03101d",
        strokeThickness: 6
      }).setOrigin(0.5).setDepth(41).setVisible(false);
      this.bannerSub = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "16px",
        fontStyle: "bold",
        color: "#67e8f9"
      }).setOrigin(0.5).setDepth(41).setVisible(false);
      this.tongsSprite = this.add.image(0, 0, "tongs").setOrigin(0.86, 0.14).setDepth(32).setVisible(false);
      this.input.on("pointermove", (pointer) => {
        this.pointerPos.x = pointer.x;
        this.pointerPos.y = pointer.y;
        this.pointerActive = true;
        if (this.dragState) {
          this.dragState.currentX = pointer.x;
          this.dragState.currentY = pointer.y;
          const dist = import_phaser3.default.Math.Distance.Between(this.dragState.startX, this.dragState.startY, pointer.x, pointer.y);
          if (dist > 10) {
            this.dragState.moved = true;
          }
          this.dragState.sprite.setPosition(pointer.x, pointer.y);
          this.dragState.label.setPosition(pointer.x, pointer.y);
        }
      });
      this.input.on("pointerdown", (pointer) => {
        audioManager.unlockAndStartBgm();
        this.pointerPos.x = pointer.x;
        this.pointerPos.y = pointer.y;
        this.pointerActive = true;
        if (this.stabilizing || this.gameOverTriggered || this.paused) return;
        if (this.dragState) return;
        const hit = this.findChamberParticleAt(pointer.x, pointer.y);
        if (hit) {
          if (pointer.rightButtonDown()) {
            this.removeSpecificParticle(hit.kind, hit.id);
          } else {
            this.startDragFromChamber(hit.kind, hit.id, pointer.x, pointer.y);
          }
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.dragState) return;
        this.finishDrag(pointer.x, pointer.y);
      });
      this.input.keyboard?.on("keydown-P", () => this.quickAddParticle("proton"));
      this.input.keyboard?.on("keydown-N", () => this.quickAddParticle("neutron"));
      this.input.keyboard?.on("keydown-E", () => this.quickAddParticle("electron"));
      this.input.keyboard?.on("keydown-R", () => this.purgeAllParticles(true));
      this.input.keyboard?.on("keydown-H", () => {
        this.showHints = !this.showHints;
        persistSave({ showHints: this.showHints });
        this.refreshHudTexts();
      });
      this.unsubAutoSave = registerAutoSave(() => ({
        highScore: this.score,
        bestStage: this.stageIndex,
        muted: audioManager.isMuted(),
        showHints: this.showHints
      }));
      this.layout(this.scale.width, this.scale.height);
      this.refreshAnalysis();
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        if (this.unsubAutoSave) {
          this.unsubAutoSave();
          this.unsubAutoSave = null;
        }
      });
    }
    getStateSnapshot() {
      const save = getCachedSave();
      return {
        screen: "playing",
        score: this.score,
        highScore: Math.max(save.highScore, this.score),
        lives: this.stability > 0 ? 1 : 0,
        stage: this.stageIndex + 1,
        totalStages: TARGET_ATOMS.length,
        stability: Math.round(this.stability),
        streak: this.streak,
        victory: false,
        target: {
          name: this.activeTarget.name,
          symbol: this.activeTarget.symbol,
          p: this.activeTarget.z,
          n: this.activeTarget.n,
          e: this.activeTarget.e,
          mass: this.activeTarget.mass
        },
        current: {
          p: this.analysis.p,
          n: this.analysis.n,
          e: this.analysis.e,
          symbol: this.analysis.symbol,
          mass: this.analysis.massNumber,
          charge: this.analysis.netCharge,
          isRadioactive: this.analysis.isRadioactive
        },
        player: {
          x: Math.round(this.pointerPos.x),
          y: Math.round(this.pointerPos.y)
        }
      };
    }
    setPaused(p) {
      this.paused = p;
    }
    quickAddParticle(type) {
      if (this.stabilizing || this.gameOverTriggered || this.paused) return;
      if (type === "proton" || type === "neutron") {
        const count = this.nucleons.length;
        if (count >= 40) {
          this.showToast("NUCLEUS AT CAPACITY");
          return;
        }
        this.spawnNucleon(type, this.arenaX + (Math.random() - 0.5) * 24, this.arenaY + (Math.random() - 0.5) * 24);
      } else {
        const shellCounts = this.getShellCounts();
        const shell = getNextOpenShell(shellCounts);
        if (shell < 0) {
          this.showToast("ALL ELECTRON SHELLS FULL");
          return;
        }
        this.spawnElectron(shell, Math.random() * Math.PI * 2);
      }
      this.refreshAnalysis();
    }
    purgeAllParticles(userTriggered) {
      if (this.stabilizing || this.gameOverTriggered) return;
      if (this.nucleons.length === 0 && this.electrons.length === 0) return;
      for (const n of this.nucleons) {
        n.sprite.destroy();
        n.label.destroy();
      }
      for (const e of this.electrons) {
        e.sprite.destroy();
        e.label.destroy();
      }
      this.nucleons = [];
      this.electrons = [];
      this.purgeWaveRadius = 12;
      this.purgeCharge = 0;
      audioManager.play("purge");
      if (userTriggered) {
        this.showToast("CHAMBER PURGED");
      }
      this.refreshAnalysis();
    }
    getShellCounts() {
      const counts = [0, 0, 0];
      for (const e of this.electrons) {
        if (e.shell >= 0 && e.shell <= 2) counts[e.shell]++;
      }
      return counts;
    }
    createParticleVisual(type, x, y, depth) {
      const size = type === "electron" ? this.electronDisplaySize : this.particleDisplaySize;
      const sprite = this.add.image(x, y, type).setScale(size / 256).setDepth(depth);
      const sym = type === "proton" ? "+" : type === "neutron" ? "0" : "\u2212";
      const color = type === "proton" ? "#fffbeb" : type === "neutron" ? "#f8fafc" : "#ecfeff";
      const label = this.add.text(x, y, sym, {
        fontFamily: '"Space Mono", monospace',
        fontSize: type === "electron" ? "14px" : "15px",
        fontStyle: "bold",
        color,
        stroke: "#030b16",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(depth + 0.1);
      return { sprite, label };
    }
    spawnNucleon(type, x, y) {
      const { sprite, label } = this.createParticleVisual(type, x, y, 8);
      this.nucleons.push({
        id: this.nextEntityId++,
        type,
        sprite,
        label,
        x,
        y,
        targetX: this.arenaX,
        targetY: this.arenaY,
        phase: Math.random() * Math.PI * 2
      });
      this.recomputeNucleusPacking();
      audioManager.play(type === "proton" ? "place_proton" : "place_neutron");
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(12);
      }
    }
    spawnElectron(shell, angle) {
      const r = this.shellRadii[shell];
      const x = this.arenaX + Math.cos(angle) * r;
      const y = this.arenaY + Math.sin(angle) * r;
      const { sprite, label } = this.createParticleVisual("electron", x, y, 9);
      this.electrons.push({
        id: this.nextEntityId++,
        shell,
        sprite,
        label,
        angle,
        x,
        y
      });
      this.rebalanceShellAngles(shell);
      audioManager.play("place_electron");
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(10);
      }
    }
    recomputeNucleusPacking() {
      const count = this.nucleons.length;
      const spacing = Math.max(12, this.particleDisplaySize * 0.44);
      for (let i = 0; i < count; i++) {
        const n = this.nucleons[i];
        if (i === 0) {
          n.targetX = this.arenaX;
          n.targetY = this.arenaY;
        } else {
          const r = Math.min(this.nucleusR - 12, Math.sqrt(i) * spacing);
          const a = i * 2.3999632;
          n.targetX = this.arenaX + Math.cos(a) * r;
          n.targetY = this.arenaY + Math.sin(a) * r;
        }
      }
    }
    rebalanceShellAngles(shell) {
      const inShell = this.electrons.filter((e) => e.shell === shell);
      if (inShell.length === 0) return;
      const baseAngle = inShell[0].angle;
      for (let i = 0; i < inShell.length; i++) {
        inShell[i].angle = baseAngle + i / inShell.length * Math.PI * 2;
      }
    }
    removeOneParticle(type) {
      if (type === "proton" || type === "neutron") {
        for (let i = this.nucleons.length - 1; i >= 0; i--) {
          if (this.nucleons[i].type === type) {
            this.removeSpecificParticle("nucleon", this.nucleons[i].id);
            return;
          }
        }
      } else if (this.electrons.length > 0) {
        let best = this.electrons[this.electrons.length - 1];
        for (const e of this.electrons) {
          if (e.shell >= best.shell) best = e;
        }
        this.removeSpecificParticle("electron", best.id);
      }
    }
    removeSpecificParticle(kind, id) {
      if (kind === "nucleon") {
        const idx = this.nucleons.findIndex((n) => n.id === id);
        if (idx >= 0) {
          const n = this.nucleons[idx];
          n.sprite.destroy();
          n.label.destroy();
          this.nucleons.splice(idx, 1);
          this.recomputeNucleusPacking();
          audioManager.play("remove");
          this.refreshAnalysis();
        }
      } else {
        const idx = this.electrons.findIndex((e) => e.id === id);
        if (idx >= 0) {
          const e = this.electrons[idx];
          const shell = e.shell;
          e.sprite.destroy();
          e.label.destroy();
          this.electrons.splice(idx, 1);
          this.rebalanceShellAngles(shell);
          audioManager.play("remove");
          this.refreshAnalysis();
        }
      }
    }
    findChamberParticleAt(x, y) {
      for (let i = this.electrons.length - 1; i >= 0; i--) {
        const e = this.electrons[i];
        if (import_phaser3.default.Math.Distance.Between(x, y, e.x, e.y) <= this.electronDisplaySize * 0.72) {
          return { kind: "electron", id: e.id };
        }
      }
      for (let i = this.nucleons.length - 1; i >= 0; i--) {
        const n = this.nucleons[i];
        if (import_phaser3.default.Math.Distance.Between(x, y, n.x, n.y) <= this.particleDisplaySize * 0.65) {
          return { kind: "nucleon", id: n.id };
        }
      }
      return null;
    }
    startDragNew(type, x, y) {
      const { sprite, label } = this.createParticleVisual(type, x, y, 30);
      sprite.setScale(sprite.scaleX * 1.15);
      this.dragState = {
        type,
        fromChamber: false,
        sprite,
        label,
        startX: x,
        startY: y,
        currentX: x,
        currentY: y,
        moved: false
      };
      audioManager.play("pickup");
    }
    startDragFromChamber(kind, id, x, y) {
      let type = "electron";
      if (kind === "nucleon") {
        const idx = this.nucleons.findIndex((n2) => n2.id === id);
        if (idx < 0) return;
        const n = this.nucleons[idx];
        type = n.type;
        n.sprite.destroy();
        n.label.destroy();
        this.nucleons.splice(idx, 1);
        this.recomputeNucleusPacking();
      } else {
        const idx = this.electrons.findIndex((e2) => e2.id === id);
        if (idx < 0) return;
        const e = this.electrons[idx];
        const shell = e.shell;
        e.sprite.destroy();
        e.label.destroy();
        this.electrons.splice(idx, 1);
        this.rebalanceShellAngles(shell);
      }
      const { sprite, label } = this.createParticleVisual(type, x, y, 30);
      sprite.setScale(sprite.scaleX * 1.15);
      this.dragState = {
        type,
        fromChamber: true,
        sourceId: id,
        sprite,
        label,
        startX: x,
        startY: y,
        currentX: x,
        currentY: y,
        moved: false
      };
      audioManager.play("pickup");
      this.refreshAnalysis();
    }
    finishDrag(x, y) {
      const drag = this.dragState;
      if (!drag) return;
      this.dragState = null;
      drag.sprite.destroy();
      drag.label.destroy();
      const distToCenter = import_phaser3.default.Math.Distance.Between(x, y, this.arenaX, this.arenaY);
      if (!drag.fromChamber && !drag.moved) {
        this.quickAddParticle(drag.type);
        return;
      }
      if (drag.fromChamber && !drag.moved) {
        audioManager.play("remove");
        this.refreshAnalysis();
        return;
      }
      if (distToCenter > this.containmentR + 24) {
        audioManager.play("remove");
        this.refreshAnalysis();
        return;
      }
      if (drag.type === "proton" || drag.type === "neutron") {
        if (this.nucleons.length >= 40) {
          this.showToast("NUCLEUS AT CAPACITY");
          return;
        }
        this.spawnNucleon(drag.type, x, y);
        this.refreshAnalysis();
      } else {
        const shellCounts = this.getShellCounts();
        let chosenShell = -1;
        let bestDelta = Infinity;
        for (let s = 0; s < 3; s++) {
          if (shellCounts[s] < SHELL_CAPACITIES[s]) {
            const d = Math.abs(distToCenter - this.shellRadii[s]);
            if (d < bestDelta) {
              bestDelta = d;
              chosenShell = s;
            }
          }
        }
        if (chosenShell < 0) {
          this.showToast("ALL SHELLS FULL");
          return;
        }
        const angle = Math.atan2(y - this.arenaY, x - this.arenaX);
        this.spawnElectron(chosenShell, angle);
        this.refreshAnalysis();
      }
    }
    refreshAnalysis() {
      let p = 0;
      let n = 0;
      for (const nuc of this.nucleons) {
        if (nuc.type === "proton") p++;
        else n++;
      }
      const e = this.electrons.length;
      this.analysis = analyzeAtom(p, n, e, this.activeTarget);
      this.refreshHudTexts();
      if (this.analysis.isExactMatch && !this.stabilizing && !this.gameOverTriggered) {
        this.triggerAtomStabilized();
      }
    }
    refreshHudTexts() {
      const t = this.activeTarget;
      const a = this.analysis;
      this.targetSymbolText.setText(t.symbol);
      this.targetNameText.setText(t.name);
      this.targetMetaText.setText(`Z=${t.z}  MASS=${t.mass}`);
      if (this.showHints) {
        this.targetHintsText.setText(`NEED: ${t.z}p+  ${t.n}n0  ${t.e}e-`).setColor("#67e8f9");
      } else {
        this.targetHintsText.setText("HINTS OFF (+250 BONUS)").setColor("#fbbf24");
      }
      this.hintBtnText.setText(this.showHints ? "HINTS: ON" : "HINTS: OFF");
      this.stageScoreText.setText(`ATOM ${this.stageIndex + 1}/${TARGET_ATOMS.length}   SCORE ${this.score.toLocaleString()}`);
      this.liveSymbolText.setText(a.symbol);
      this.liveSymbolText.setColor(a.isProtonMatch ? "#34d399" : a.p === 0 ? "#64748b" : "#fbbf24");
      this.liveNameText.setText(`${a.elementName}${a.p > 0 ? `-${a.massNumber}` : ""}`);
      this.liveMassText.setText(`MASS: ${a.massNumber} / ${t.mass}   (${a.p}p ${a.n}n ${a.e}e)`);
      this.liveChargeText.setText(`ION: ${a.chargeText}`);
      this.liveChargeText.setColor(a.netCharge === 0 ? "#34d399" : "#38bdf8");
      this.liveStatusText.setText(a.statusText);
      this.liveStatusText.setColor(`#${a.statusColor.toString(16).padStart(6, "0")}`);
      const pct = Math.max(0, Math.round(this.stability));
      this.stabilityPctText.setText(`${pct}%`);
      this.stabilityPctText.setColor(pct > 50 ? "#38e8ff" : pct > 25 ? "#fbbf24" : "#f43f5e");
    }
    triggerAtomStabilized() {
      this.stabilizing = true;
      this.stabilizeTimer = 1.85;
      this.streak++;
      const baseScore = 400 + this.activeTarget.z * 75;
      const stabilityBonus = Math.round(this.stability * 6);
      const noHintBonus = this.showHints ? 0 : 250;
      const streakBonus = (this.streak - 1) * 100;
      const totalBurst = baseScore + stabilityBonus + noHintBonus + streakBonus;
      this.score += totalBurst;
      persistSave({
        highScore: this.score,
        bestStage: Math.max(getCachedSave().bestStage, this.stageIndex + 1)
      });
      this.refreshHudTexts();
      audioManager.play("stabilize");
      this.cameras.main.flash(260, 120, 240, 255, false);
      this.spawnStarConfetti(48);
      const bw = Math.min(this.viewW - 40, 440);
      const bh = 98;
      this.bannerBg.clear();
      this.bannerBg.fillStyle(333094, 0.92);
      this.bannerBg.fillRoundedRect(this.arenaX - bw / 2, this.arenaY - bh / 2, bw, bh, 14);
      this.bannerBg.lineStyle(2.5, 16707722, 1);
      this.bannerBg.strokeRoundedRect(this.arenaX - bw / 2, this.arenaY - bh / 2, bw, bh, 14);
      this.bannerBg.setVisible(true);
      this.bannerTitle.setText(`${this.activeTarget.name.toUpperCase()} STABILIZED!`).setPosition(this.arenaX, this.arenaY - 16).setVisible(true);
      this.bannerSub.setText(`+${totalBurst.toLocaleString()} PTS${noHintBonus > 0 ? " (NO-HINT BONUS!)" : ""}`).setPosition(this.arenaX, this.arenaY + 20).setVisible(true);
    }
    advanceStage() {
      this.bannerBg.setVisible(false);
      this.bannerTitle.setVisible(false);
      this.bannerSub.setVisible(false);
      if (this.stageIndex + 1 >= TARGET_ATOMS.length) {
        persistSave({ highScore: this.score, bestStage: TARGET_ATOMS.length });
        this.scene.start("GameOverScene", {
          victory: true,
          score: this.score,
          stagesCleared: TARGET_ATOMS.length,
          lastAtom: this.activeTarget.name
        });
        return;
      }
      this.stageIndex++;
      this.activeTarget = TARGET_ATOMS[this.stageIndex];
      this.stability = 100;
      this.stabilizing = false;
      this.purgeCharge = 0;
      for (const n of this.nucleons) {
        n.sprite.destroy();
        n.label.destroy();
      }
      for (const e of this.electrons) {
        e.sprite.destroy();
        e.label.destroy();
      }
      this.nucleons = [];
      this.electrons = [];
      this.showToast(`NEXT TARGET: ${this.activeTarget.name.toUpperCase()}`);
      this.refreshAnalysis();
    }
    triggerMagneticPurgeEvent() {
      const t = this.activeTarget;
      const a = this.analysis;
      let ejected = 0;
      if (a.p > t.z) {
        this.removeOneParticle("proton");
        ejected++;
      }
      if (a.n > t.n && ejected < 2) {
        this.removeOneParticle("neutron");
        ejected++;
      }
      if (a.e > t.e && ejected < 2) {
        this.removeOneParticle("electron");
        ejected++;
      }
      if (ejected === 0 && a.isRadioactive && this.nucleons.length > 0) {
        const rand = this.nucleons[Math.floor(Math.random() * this.nucleons.length)];
        this.removeSpecificParticle("nucleon", rand.id);
        ejected++;
      }
      if (ejected > 0) {
        this.purgeWaveRadius = 15;
        audioManager.play("purge");
        this.cameras.main.shake(180, 5e-3);
        this.showToast(`MAGNETIC PURGE! ${ejected} PARTICLE${ejected > 1 ? "S" : ""} SHAKEN LOOSE`);
      }
    }
    spawnStarConfetti(count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 130 + Math.random() * 340;
        const s = this.add.image(this.arenaX, this.arenaY, "star_confetti").setScale((14 + Math.random() * 20) / 256).setDepth(38).setBlendMode(import_phaser3.default.BlendModes.ADD);
        this.confetti.push({
          sprite: s,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          rotSpeed: (Math.random() - 0.5) * 8,
          life: 0,
          maxLife: 1.1 + Math.random() * 0.7
        });
      }
    }
    showToast(msg) {
      this.toastText.setText(msg).setAlpha(1);
      this.toastTimer = 2;
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(w, h) {
      this.viewW = w;
      this.viewH = h;
      this.compact = h < 500 || w < 900;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      const sidePad = this.compact ? 12 : 20;
      const topPad = this.compact ? 48 : 20;
      const leftW = this.compact ? Math.min(200, Math.floor(w * 0.25)) : Math.min(256, Math.floor(w * 0.22));
      const rightW = this.compact ? Math.min(206, Math.floor(w * 0.25)) : Math.min(266, Math.floor(w * 0.23));
      const arenaLeft = sidePad + leftW + 12;
      const arenaRight = w - sidePad - rightW - 12;
      this.arenaX = (arenaLeft + arenaRight) / 2;
      this.arenaY = h / 2;
      const availW = Math.max(180, arenaRight - arenaLeft);
      const availH = Math.max(180, h - (this.compact ? 28 : 48));
      this.containmentR = Math.min(availW, availH) * 0.46;
      this.nucleusR = this.containmentR * 0.28;
      this.shellRadii = [this.containmentR * 0.49, this.containmentR * 0.69, this.containmentR * 0.87];
      this.particleDisplaySize = Math.max(20, Math.min(34, this.containmentR * 0.145));
      this.electronDisplaySize = Math.max(17, Math.min(26, this.containmentR * 0.115));
      for (const n of this.nucleons) {
        n.sprite.setScale(this.particleDisplaySize / 256);
      }
      for (const e of this.electrons) {
        e.sprite.setScale(this.electronDisplaySize / 256);
      }
      this.recomputeNucleusPacking();
      for (let i = 0; i < 3; i++) {
        this.shellLabels[i].setFontSize(this.compact ? "10px" : "12px").setPosition(this.arenaX, this.arenaY - this.shellRadii[i] - 2);
      }
      const targetH = this.compact ? 116 : 158;
      const leftX = sidePad;
      const targetY = topPad;
      this.techMini.setPosition(leftX + leftW - (this.compact ? 26 : 36), targetY + (this.compact ? 30 : 38)).setScale((this.compact ? 42 : 56) / 256);
      this.targetHeaderText.setFontSize(this.compact ? "11px" : "12px").setPosition(leftX + 12, targetY + 8);
      this.targetSymbolText.setFontSize(this.compact ? "30px" : "40px").setPosition(leftX + (this.compact ? 34 : 42), targetY + (this.compact ? 50 : 66));
      this.targetNameText.setFontSize(this.compact ? "15px" : "18px").setPosition(leftX + (this.compact ? 68 : 82), targetY + (this.compact ? 34 : 46));
      this.targetMetaText.setFontSize(this.compact ? "11px" : "13px").setPosition(leftX + (this.compact ? 68 : 82), targetY + (this.compact ? 54 : 72));
      this.targetHintsText.setFontSize(this.compact ? "11px" : "13px").setPosition(leftX + 12, targetY + targetH - (this.compact ? 24 : 32));
      const wellGap = this.compact ? 8 : 12;
      const wellsTop = targetY + targetH + (this.compact ? 10 : 16);
      const wellAvailH = h - wellsTop - 12;
      const wellH = Math.max(46, Math.min(72, Math.floor((wellAvailH - wellGap * 2) / 3)));
      const minusW = 44;
      for (let i = 0; i < this.wells.length; i++) {
        const well = this.wells[i];
        well.x = leftX;
        well.y = wellsTop + i * (wellH + wellGap);
        well.w = leftW - minusW - 6;
        well.h = wellH;
        well.bg.clear();
        well.bg.fillStyle(464168, 0.88);
        well.bg.fillRoundedRect(well.x, well.y, well.w, well.h, 10);
        const borderCol = well.type === "proton" ? 16498468 : well.type === "neutron" ? 9741240 : 2282478;
        well.bg.lineStyle(1.5, borderCol, 0.78);
        well.bg.strokeRoundedRect(well.x, well.y, well.w, well.h, 10);
        const iconSize = this.compact ? 28 : 36;
        well.icon.setPosition(well.x + (this.compact ? 20 : 26), well.y + well.h / 2).setScale(iconSize / 256);
        well.title.setFontSize(this.compact ? "13px" : "15px").setPosition(well.x + (this.compact ? 38 : 50), well.y + well.h * 0.24);
        well.sub.setFontSize(this.compact ? "10px" : "11px").setPosition(well.x + (this.compact ? 38 : 50), well.y + well.h * 0.56);
        well.zone.setPosition(well.x + well.w / 2, well.y + well.h / 2).setSize(well.w, well.h);
        const mx = well.x + well.w + 6;
        well.minusBg.clear();
        well.minusBg.fillStyle(2035744, 0.86);
        well.minusBg.fillRoundedRect(mx, well.y, minusW, well.h, 10);
        well.minusBg.lineStyle(1.5, 16007006, 0.65);
        well.minusBg.strokeRoundedRect(mx, well.y, minusW, well.h, 10);
        well.minusText.setPosition(mx + minusW / 2, well.y + well.h / 2);
        well.minusZone.setPosition(mx + minusW / 2, well.y + well.h / 2).setSize(minusW, well.h);
      }
      const rightX = w - sidePad - rightW;
      const rightY = this.compact ? 12 : 20;
      this.stageScoreText.setFontSize(this.compact ? "12px" : "14px").setPosition(rightX + 12, rightY + 10);
      const liveY = rightY + (this.compact ? 38 : 48);
      const liveH = this.compact ? 174 : 230;
      this.liveHeaderText.setFontSize(this.compact ? "11px" : "12px").setPosition(rightX + 12, liveY + 8);
      this.liveSymbolText.setFontSize(this.compact ? "30px" : "38px").setPosition(rightX + (this.compact ? 34 : 42), liveY + (this.compact ? 48 : 62));
      this.liveNameText.setFontSize(this.compact ? "14px" : "17px").setPosition(rightX + (this.compact ? 68 : 82), liveY + (this.compact ? 36 : 48));
      this.liveMassText.setFontSize(this.compact ? "11px" : "13px").setPosition(rightX + 12, liveY + (this.compact ? 78 : 102));
      this.liveChargeText.setFontSize(this.compact ? "11px" : "13px").setPosition(rightX + 12, liveY + (this.compact ? 98 : 128));
      this.liveStatusText.setFontSize(this.compact ? "12px" : "14px").setPosition(rightX + rightW / 2, liveY + (this.compact ? 132 : 170));
      this.stabilityLabelText.setFontSize(this.compact ? "10px" : "12px").setPosition(rightX + 12, liveY + liveH - (this.compact ? 26 : 34));
      this.stabilityPctText.setFontSize(this.compact ? "12px" : "14px").setPosition(rightX + rightW - 12, liveY + liveH - (this.compact ? 28 : 36));
      const btnTop = liveY + liveH + (this.compact ? 10 : 18);
      const btnH = 44;
      this.purgeBtnBg.clear();
      this.purgeBtnBg.fillStyle(2493464, 0.9);
      this.purgeBtnBg.fillRoundedRect(rightX, btnTop, rightW, btnH, 10);
      this.purgeBtnBg.lineStyle(1.5, 16007006, 0.8);
      this.purgeBtnBg.strokeRoundedRect(rightX, btnTop, rightW, btnH, 10);
      this.purgeBtnText.setPosition(rightX + rightW / 2, btnTop + btnH / 2);
      this.purgeBtnZone.setPosition(rightX + rightW / 2, btnTop + btnH / 2).setSize(rightW, btnH);
      const row2Y = btnTop + btnH + (this.compact ? 8 : 12);
      const halfW = (rightW - 8) / 2;
      this.hintBtnBg.clear();
      this.hintBtnBg.fillStyle(464168, 0.9);
      this.hintBtnBg.fillRoundedRect(rightX, row2Y, halfW, btnH, 10);
      this.hintBtnBg.lineStyle(1.5, 2282478, 0.65);
      this.hintBtnBg.strokeRoundedRect(rightX, row2Y, halfW, btnH, 10);
      this.hintBtnText.setPosition(rightX + halfW / 2, row2Y + btnH / 2);
      this.hintBtnZone.setPosition(rightX + halfW / 2, row2Y + btnH / 2).setSize(halfW, btnH);
      const muteX = rightX + halfW + 8;
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(464168, 0.9);
      this.muteBtnBg.fillRoundedRect(muteX, row2Y, halfW, btnH, 10);
      this.muteBtnBg.lineStyle(1.5, 2282478, 0.65);
      this.muteBtnBg.strokeRoundedRect(muteX, row2Y, halfW, btnH, 10);
      this.muteBtnText.setPosition(muteX + halfW / 2, row2Y + btnH / 2);
      this.muteBtnZone.setPosition(muteX + halfW / 2, row2Y + btnH / 2).setSize(halfW, btnH);
      this.toastText.setPosition(this.arenaX, this.compact ? 22 : 30);
      this.tongsSprite.setScale((this.compact ? 52 : 68) / 256);
      this.drawHudPanels(leftX, targetY, leftW, targetH, rightX, rightY, rightW, liveY, liveH);
    }
    drawHudPanels(leftX, targetY, leftW, targetH, rightX, rightY, rightW, liveY, liveH) {
      this.hudGfx.clear();
      this.hudGfx.fillStyle(398116, 0.88);
      this.hudGfx.fillRoundedRect(leftX, targetY, leftW, targetH, 12);
      this.hudGfx.lineStyle(2, 16498468, 0.8);
      this.hudGfx.strokeRoundedRect(leftX, targetY, leftW, targetH, 12);
      this.hudGfx.fillStyle(398116, 0.88);
      this.hudGfx.fillRoundedRect(rightX, rightY, rightW, this.compact ? 32 : 38, 10);
      this.hudGfx.lineStyle(1.5, 2282478, 0.65);
      this.hudGfx.strokeRoundedRect(rightX, rightY, rightW, this.compact ? 32 : 38, 10);
      this.hudGfx.fillStyle(398116, 0.88);
      this.hudGfx.fillRoundedRect(rightX, liveY, rightW, liveH, 12);
      this.hudGfx.lineStyle(2, 2282478, 0.78);
      this.hudGfx.strokeRoundedRect(rightX, liveY, rightW, liveH, 12);
      const pillY = liveY + (this.compact ? 120 : 156);
      this.hudGfx.fillStyle(728888, 0.92);
      this.hudGfx.fillRoundedRect(rightX + 10, pillY, rightW - 20, this.compact ? 24 : 28, 6);
    }
    stepSimulation(dt) {
      if (this.paused || this.gameOverTriggered) return;
      this.simTime += dt;
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0.4) {
          this.toastText.setAlpha(Math.max(0, this.toastTimer / 0.4));
        }
      }
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.life += dt;
        c.vy += 120 * dt;
        c.sprite.x += c.vx * dt;
        c.sprite.y += c.vy * dt;
        c.sprite.rotation += c.rotSpeed * dt;
        c.sprite.setAlpha(Math.max(0, 1 - c.life / c.maxLife));
        if (c.life >= c.maxLife) {
          c.sprite.destroy();
          this.confetti.splice(i, 1);
        }
      }
      if (this.purgeWaveRadius >= 0) {
        this.purgeWaveRadius += dt * 420;
        if (this.purgeWaveRadius > this.containmentR * 1.25) {
          this.purgeWaveRadius = -1;
        }
      }
      if (this.stabilizing) {
        this.stabilizeTimer -= dt;
        this.updateParticlePositions(dt);
        this.drawArenaAndFx();
        if (this.stabilizeTimer <= 0) {
          this.advanceStage();
        }
        return;
      }
      let drainRate = 100 / this.activeTarget.timeBudget;
      if (this.analysis.isRadioactive) {
        drainRate *= 1.85;
        this.wobbleSoundCooldown -= dt;
        if (this.wobbleSoundCooldown <= 0) {
          audioManager.play("wobble_warn");
          this.wobbleSoundCooldown = 1.6;
        }
      }
      if (Math.abs(this.analysis.netCharge) >= 3) {
        drainRate *= 1.25;
      }
      this.stability = Math.max(0, this.stability - drainRate * dt);
      const pct = Math.max(0, Math.round(this.stability));
      this.stabilityPctText.setText(`${pct}%`);
      this.stabilityPctText.setColor(pct > 50 ? "#38e8ff" : pct > 25 ? "#fbbf24" : "#f43f5e");
      const hasExcess = this.analysis.p > this.activeTarget.z || this.analysis.n > this.activeTarget.n || this.analysis.e > this.activeTarget.e || this.analysis.isRadioactive;
      if (hasExcess) {
        this.purgeCharge += dt;
        if (this.purgeCharge >= 8.5) {
          this.purgeCharge = 0;
          this.triggerMagneticPurgeEvent();
        }
      } else {
        this.purgeCharge = Math.max(0, this.purgeCharge - dt * 0.5);
      }
      if (this.stability <= 0) {
        this.gameOverTriggered = true;
        audioManager.play("gameover");
        persistSave({ highScore: this.score, bestStage: this.stageIndex });
        this.scene.start("GameOverScene", {
          victory: false,
          score: this.score,
          stagesCleared: this.stageIndex,
          lastAtom: this.activeTarget.name
        });
        return;
      }
      this.updateParticlePositions(dt);
      this.drawArenaAndFx();
      this.pollGamepad();
    }
    updateParticlePositions(dt) {
      const wobbleAmp = this.analysis.isRadioactive ? 5.2 : 0.7;
      const wobbleFreq = this.analysis.isRadioactive ? 28 : 3.5;
      for (const n of this.nucleons) {
        n.x = import_phaser3.default.Math.Linear(n.x, n.targetX, Math.min(1, dt * 12));
        n.y = import_phaser3.default.Math.Linear(n.y, n.targetY, Math.min(1, dt * 12));
        const wx = Math.sin(this.simTime * wobbleFreq + n.phase) * wobbleAmp;
        const wy = Math.cos(this.simTime * (wobbleFreq * 1.13) + n.phase) * wobbleAmp;
        n.sprite.setPosition(n.x + wx, n.y + wy);
        n.label.setPosition(n.x + wx, n.y + wy);
      }
      const shellSpeeds = [1.45, 0.92, 0.64];
      for (const e of this.electrons) {
        e.angle += shellSpeeds[e.shell] * dt;
        const r = this.shellRadii[e.shell];
        const jitter = this.analysis.isIon ? Math.sin(this.simTime * 18 + e.id) * 1.6 : 0;
        e.x = this.arenaX + Math.cos(e.angle) * (r + jitter);
        e.y = this.arenaY + Math.sin(e.angle) * (r + jitter);
        e.sprite.setPosition(e.x, e.y);
        e.label.setPosition(e.x, e.y);
      }
    }
    drawArenaAndFx() {
      const g = this.arenaGfx;
      g.clear();
      g.fillStyle(199189, 0.62);
      g.fillCircle(this.arenaX, this.arenaY, this.containmentR + 8);
      const nucColor = this.analysis.isRadioactive ? 16007006 : this.analysis.isExactMatch ? 3462041 : 16498468;
      const nucPulse = 0.25 + 0.15 * Math.sin(this.simTime * (this.analysis.isRadioactive ? 16 : 3));
      g.fillStyle(nucColor, this.analysis.isRadioactive ? 0.22 : 0.1);
      g.fillCircle(this.arenaX, this.arenaY, this.nucleusR);
      g.lineStyle(2, nucColor, 0.55 + nucPulse);
      g.strokeCircle(this.arenaX, this.arenaY, this.nucleusR);
      if (this.dragState && (this.dragState.type === "proton" || this.dragState.type === "neutron")) {
        g.lineStyle(3.5, 16707722, 0.9);
        g.strokeCircle(this.arenaX, this.arenaY, this.nucleusR + 5);
      }
      const showMShell = this.activeTarget.e > 10 || this.electrons.some((e) => e.shell === 2);
      const shellCounts = this.getShellCounts();
      let highlightShell = -1;
      if (this.dragState?.type === "electron") {
        const dist = import_phaser3.default.Math.Distance.Between(this.dragState.currentX, this.dragState.currentY, this.arenaX, this.arenaY);
        let best = Infinity;
        for (let s = 0; s < 3; s++) {
          if (shellCounts[s] < SHELL_CAPACITIES[s]) {
            const d = Math.abs(dist - this.shellRadii[s]);
            if (d < best) {
              best = d;
              highlightShell = s;
            }
          }
        }
      }
      for (let s = 0; s < 3; s++) {
        const visible = s < 2 || showMShell || highlightShell === 2;
        this.shellLabels[s].setVisible(visible);
        if (!visible) continue;
        const isHl = s === highlightShell;
        const isFull = shellCounts[s] >= SHELL_CAPACITIES[s];
        const ringCol = isHl ? 14743551 : isFull ? 3462041 : 2282478;
        const alpha = isHl ? 0.95 : isFull ? 0.65 : 0.42;
        g.lineStyle(isHl ? 3 : 2, ringCol, alpha);
        g.strokeCircle(this.arenaX, this.arenaY, this.shellRadii[s]);
      }
      g.lineStyle(8, 860471, 0.85);
      g.strokeCircle(this.arenaX, this.arenaY, this.containmentR);
      const stabFrac = Math.max(0, Math.min(1, this.stability / 100));
      const stabCol = this.stabilizing ? 16707722 : stabFrac > 0.5 ? 2282478 : stabFrac > 0.25 ? 16498468 : 16007006;
      g.lineStyle(7, stabCol, 0.95);
      g.beginPath();
      g.arc(
        this.arenaX,
        this.arenaY,
        this.containmentR,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * stabFrac,
        false
      );
      g.strokePath();
      for (let i = 0; i < 12; i++) {
        const a = this.simTime * 0.25 + i / 12 * Math.PI * 2;
        const rIn = this.containmentR + 7;
        const rOut = this.containmentR + 13;
        g.lineStyle(1.5, stabCol, 0.45);
        g.lineBetween(
          this.arenaX + Math.cos(a) * rIn,
          this.arenaY + Math.sin(a) * rIn,
          this.arenaX + Math.cos(a) * rOut,
          this.arenaY + Math.sin(a) * rOut
        );
      }
      const fx = this.fxGfx;
      fx.clear();
      const rightW = this.compact ? Math.min(206, Math.floor(this.viewW * 0.25)) : Math.min(266, Math.floor(this.viewW * 0.23));
      const rightX = this.viewW - (this.compact ? 12 : 20) - rightW;
      const liveY = (this.compact ? 12 : 20) + (this.compact ? 38 : 48);
      const liveH = this.compact ? 174 : 230;
      const barX = rightX + 12;
      const barY = liveY + liveH - 12;
      const barW = rightW - 24;
      fx.fillStyle(992575, 1);
      fx.fillRoundedRect(barX, barY, barW, 7, 3);
      fx.fillStyle(stabCol, 1);
      fx.fillRoundedRect(barX, barY, Math.max(2, barW * stabFrac), 7, 3);
      if (this.purgeWaveRadius >= 0) {
        const alpha = Math.max(0, 1 - this.purgeWaveRadius / (this.containmentR * 1.25));
        fx.lineStyle(5, 16020150, alpha);
        fx.strokeCircle(this.arenaX, this.arenaY, this.purgeWaveRadius);
        fx.lineStyle(2, 3729663, alpha * 0.8);
        fx.strokeCircle(this.arenaX, this.arenaY, Math.max(4, this.purgeWaveRadius - 10));
      }
      if (this.pointerActive) {
        this.tongsSprite.setVisible(true);
        const offsetX = this.dragState ? -12 : -4;
        const offsetY = this.dragState ? 14 : 4;
        this.tongsSprite.setPosition(this.pointerPos.x + offsetX, this.pointerPos.y + offsetY);
        if (this.dragState) {
          fx.lineStyle(3, 3729663, 0.85);
          fx.lineBetween(this.tongsSprite.x, this.tongsSprite.y, this.dragState.currentX, this.dragState.currentY);
          fx.lineStyle(1.5, 14743551, 0.95);
          fx.strokeCircle(this.dragState.currentX, this.dragState.currentY, this.particleDisplaySize * 0.72);
        }
      }
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const pressed = pad.buttons.map((b) => Boolean(b?.pressed));
      const justPressed = (idx) => pressed[idx] && !this.prevGamepadButtons[idx];
      if (justPressed(0)) this.quickAddParticle("proton");
      if (justPressed(2)) this.quickAddParticle("neutron");
      if (justPressed(1)) this.quickAddParticle("electron");
      if (justPressed(3)) this.purgeAllParticles(true);
      this.prevGamepadButtons = pressed;
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser4.default.Scene {
    bg;
    showcaseGfx;
    showcaseParticles = [];
    nucleusSprites = [];
    uiContainer;
    panelGfx;
    techSprite;
    titleText;
    subtitleText;
    legendText;
    highScoreText;
    hintText;
    startBtnBg;
    startBtnHit;
    startBtnLabel;
    muteBtnBg;
    muteBtnLabel;
    muteBtnHit;
    orbitTime = 0;
    starting = false;
    btnHovered = false;
    centerX = 640;
    centerY = 360;
    ringScale = 1;
    constructor() {
      super("TitleScene");
    }
    create() {
      this.starting = false;
      this.btnHovered = false;
      this.orbitTime = 0;
      this.showcaseParticles = [];
      this.nucleusSprites = [];
      this.bg = this.add.image(0, 0, "lab_chamber").setOrigin(0.5);
      this.showcaseGfx = this.add.graphics();
      const nucCount = 12;
      for (let i = 0; i < nucCount; i++) {
        const isProton = i % 2 === 0;
        const r = i === 0 ? 0 : Math.sqrt(i) * 9.5;
        const a = i * 2.39996;
        const sprite = this.add.image(0, 0, isProton ? "proton" : "neutron").setAlpha(0.75);
        this.nucleusSprites.push({ sprite, ox: Math.cos(a) * r, oy: Math.sin(a) * r });
      }
      for (let i = 0; i < 6; i++) {
        const shell = i < 2 ? 0 : 1;
        const idxInShell = shell === 0 ? i : i - 2;
        const countInShell = shell === 0 ? 2 : 4;
        const sprite = this.add.image(0, 0, "electron").setAlpha(0.88);
        this.showcaseParticles.push({
          sprite,
          shell,
          angle: idxInShell / countInShell * Math.PI * 2,
          speed: shell === 0 ? 1.1 : 0.65
        });
      }
      this.uiContainer = this.add.container(0, 0);
      this.panelGfx = this.add.graphics();
      this.techSprite = this.add.image(0, 0, "technician_holo").setOrigin(0.5);
      this.titleText = this.add.text(0, 0, "SUBATOMIC FORGE", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "46px",
        fontStyle: "bold",
        color: "#e0f7ff",
        stroke: "#04121f",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.subtitleText = this.add.text(0, 0, "QUANTUM PRECISION ATOM ASSEMBLY", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "15px",
        fontStyle: "bold",
        color: "#38e8ff"
      }).setOrigin(0.5);
      this.legendText = this.add.text(0, 0, "PROTON (+) = Element   \u2022   NEUTRON (0) = Stability   \u2022   ELECTRON (-) = Charge", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        color: "#cbd5e1"
      }).setOrigin(0.5);
      const save = getCachedSave();
      this.highScoreText = this.add.text(0, 0, save.highScore > 0 ? `BEST SCORE: ${save.highScore.toLocaleString()}  \u2022  ELEMENTS FORGED: ${save.bestStage}/12` : "ASSEMBLE 12 STABLE ELEMENTS BEFORE CONTAINMENT BREACH", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        color: "#fbbf24"
      }).setOrigin(0.5);
      const isTouch = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      this.hintText = this.add.text(0, 0, isTouch ? "Drag or tap particles into the accelerator chamber" : "Drag or click particles into the nucleus & cyan orbital shells", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        color: "#94a3b8"
      }).setOrigin(0.5);
      this.startBtnBg = this.add.graphics();
      this.startBtnLabel = this.add.text(0, 0, "INITIATE FORGE", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "22px",
        fontStyle: "bold",
        color: "#03131d"
      }).setOrigin(0.5);
      this.startBtnHit = this.add.zone(0, 0, 260, 56).setInteractive({ useHandCursor: true });
      this.startBtnHit.on("pointerover", () => {
        this.btnHovered = true;
        this.drawStartButton();
      });
      this.startBtnHit.on("pointerout", () => {
        this.btnHovered = false;
        this.drawStartButton();
      });
      this.startBtnHit.on("pointerdown", () => this.launchGame());
      this.muteBtnBg = this.add.graphics();
      this.muteBtnLabel = this.add.text(0, 0, audioManager.isMuted() ? "AUDIO: OFF" : "AUDIO: ON", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#67e8f9"
      }).setOrigin(0.5);
      this.muteBtnHit = this.add.zone(0, 0, 120, 44).setInteractive({ useHandCursor: true });
      this.muteBtnHit.on("pointerdown", () => {
        audioManager.unlockAndStartBgm();
        const muted = audioManager.toggleMute();
        this.muteBtnLabel.setText(muted ? "AUDIO: OFF" : "AUDIO: ON");
      });
      this.uiContainer.add([
        this.panelGfx,
        this.techSprite,
        this.titleText,
        this.subtitleText,
        this.legendText,
        this.highScoreText,
        this.hintText,
        this.startBtnBg,
        this.startBtnLabel,
        this.startBtnHit
      ]);
      this.input.keyboard?.on("keydown-ENTER", () => this.launchGame());
      this.input.keyboard?.on("keydown-SPACE", () => this.launchGame());
      this.layout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
    }
    launchGame() {
      if (this.starting) return;
      this.starting = true;
      audioManager.unlockAndStartBgm();
      audioManager.play("ui_click");
      this.scene.start("GameScene", { stageIndex: 0, score: 0, streak: 0 });
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    drawStartButton() {
      const w = 260;
      const h = 54;
      const bx = this.startBtnHit.x - w / 2;
      const by = this.startBtnHit.y - h / 2;
      this.startBtnBg.clear();
      this.startBtnBg.fillStyle(this.btnHovered ? 6812671 : 2282478, 1);
      this.startBtnBg.fillRoundedRect(bx, by, w, h, 10);
      this.startBtnBg.lineStyle(2, 16707722, this.btnHovered ? 1 : 0.75);
      this.startBtnBg.strokeRoundedRect(bx, by, w, h, 10);
    }
    layout(w, h) {
      this.centerX = w / 2;
      this.centerY = h / 2;
      const compact = h < 480 || w < 800;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(this.centerX, this.centerY).setScale(bgScale);
      this.ringScale = Math.min(w, h) / 720;
      const muteX = w - 76;
      const muteY = compact ? 30 : 34;
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(463910, 0.85);
      this.muteBtnBg.fillRoundedRect(muteX - 58, muteY - 20, 116, 40, 8);
      this.muteBtnBg.lineStyle(1.5, 2282478, 0.6);
      this.muteBtnBg.strokeRoundedRect(muteX - 58, muteY - 20, 116, 40, 8);
      this.muteBtnLabel.setPosition(muteX, muteY);
      this.muteBtnHit.setPosition(muteX, muteY);
      const cardW = Math.min(w - 32, compact ? 640 : 720);
      const cardH = Math.min(h - 28, compact ? 320 : 410);
      const cardX = this.centerX - cardW / 2;
      const cardY = this.centerY - cardH / 2;
      this.panelGfx.clear();
      this.panelGfx.fillStyle(331292, 0.84);
      this.panelGfx.fillRoundedRect(cardX, cardY, cardW, cardH, 16);
      this.panelGfx.lineStyle(2, 2282478, 0.75);
      this.panelGfx.strokeRoundedRect(cardX, cardY, cardW, cardH, 16);
      this.panelGfx.fillStyle(16498468, 0.9);
      this.panelGfx.fillRect(this.centerX - 90, cardY + 2, 180, 3);
      const techSize = compact ? 74 : 108;
      this.techSprite.setPosition(this.centerX, cardY + (compact ? 48 : 72)).setScale(techSize / 256);
      this.titleText.setFontSize(compact ? "32px" : "46px").setPosition(this.centerX, cardY + (compact ? 104 : 154));
      this.subtitleText.setFontSize(compact ? "13px" : "15px").setPosition(this.centerX, cardY + (compact ? 132 : 190));
      this.legendText.setFontSize(compact ? "13px" : "15px").setWordWrapWidth(cardW - 36).setAlign("center").setPosition(this.centerX, cardY + (compact ? 166 : 230));
      this.highScoreText.setFontSize(compact ? "12px" : "13px").setPosition(this.centerX, cardY + (compact ? 198 : 264));
      const btnY = cardY + cardH - (compact ? 64 : 82);
      this.startBtnHit.setPosition(this.centerX, btnY);
      this.startBtnLabel.setPosition(this.centerX, btnY);
      this.drawStartButton();
      this.hintText.setFontSize(compact ? "13px" : "14px").setPosition(this.centerX, cardY + cardH - (compact ? 20 : 28));
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.orbitTime += dt;
      this.showcaseGfx.clear();
      const r1 = 155 * this.ringScale;
      const r2 = 245 * this.ringScale;
      const rOuter = 310 * this.ringScale;
      this.showcaseGfx.lineStyle(2, 2282478, 0.28);
      this.showcaseGfx.strokeCircle(this.centerX, this.centerY, r1);
      this.showcaseGfx.strokeCircle(this.centerX, this.centerY, r2);
      this.showcaseGfx.lineStyle(3, 16498468, 0.22);
      this.showcaseGfx.strokeCircle(this.centerX, this.centerY, rOuter);
      const nucScale = 28 * this.ringScale / 256;
      for (let i = 0; i < this.nucleusSprites.length; i++) {
        const n = this.nucleusSprites[i];
        const wobble = Math.sin(this.orbitTime * 2.5 + i) * 1.5;
        n.sprite.setPosition(this.centerX + (n.ox + wobble) * this.ringScale, this.centerY + (n.oy + wobble) * this.ringScale).setScale(nucScale);
      }
      const eScale = 24 * this.ringScale / 256;
      for (const p of this.showcaseParticles) {
        p.angle += p.speed * dt;
        const r = p.shell === 0 ? r1 : r2;
        p.sprite.setPosition(this.centerX + Math.cos(p.angle) * r, this.centerY + Math.sin(p.angle) * r).setScale(eScale);
      }
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (pad && (pad.buttons[0]?.pressed || pad.buttons[9]?.pressed)) {
            this.launchGame();
            break;
          }
        }
      }
    }
  };

  // src/main.ts
  function createGame() {
    const container = document.getElementById("game-container");
    const width = container?.clientWidth || window.innerWidth || 1280;
    const height = container?.clientHeight || window.innerHeight || 720;
    const game = new import_phaser5.default.Game({
      type: import_phaser5.default.AUTO,
      parent: "game-container",
      width,
      height,
      backgroundColor: "#050a12",
      scale: {
        mode: import_phaser5.default.Scale.RESIZE,
        autoCenter: import_phaser5.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [BootScene, TitleScene, GameScene, GameOverScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const handle = {
      get state() {
        const save = getCachedSave();
        if (game.scene.isActive("GameScene")) {
          const scene = game.scene.getScene("GameScene");
          return scene.getStateSnapshot();
        }
        if (game.scene.isActive("GameOverScene")) {
          const scene = game.scene.getScene("GameOverScene");
          return {
            screen: "gameover",
            score: scene.getFinalScore(),
            highScore: Math.max(save.highScore, scene.getFinalScore()),
            lives: 0,
            stage: 0,
            totalStages: TARGET_ATOMS.length,
            stability: 0,
            streak: 0,
            victory: scene.getVictory(),
            target: null,
            current: { p: 0, n: 0, e: 0, symbol: "--", mass: 0, charge: 0, isRadioactive: false },
            player: { x: 0, y: 0 }
          };
        }
        return {
          screen: "title",
          score: 0,
          highScore: save.highScore,
          lives: 1,
          stage: 0,
          totalStages: TARGET_ATOMS.length,
          stability: 100,
          streak: 0,
          victory: false,
          target: null,
          current: { p: 0, n: 0, e: 0, symbol: "--", mass: 0, charge: 0, isRadioactive: false },
          player: { x: 0, y: 0 }
        };
      },
      sim(seconds) {
        if (!game.scene.isActive("GameScene")) return;
        const scene = game.scene.getScene("GameScene");
        const step = 1 / 60;
        let remaining = Math.max(0, seconds);
        while (remaining > 0) {
          const dt = Math.min(step, remaining);
          scene.stepSimulation(dt);
          remaining -= dt;
        }
      },
      pause() {
        if (game.scene.isActive("GameScene")) {
          game.scene.getScene("GameScene").setPaused(true);
        }
      },
      resume() {
        if (game.scene.isActive("GameScene")) {
          game.scene.getScene("GameScene").setPaused(false);
        }
      },
      startGame() {
        if (game.scene.isActive("TitleScene")) {
          game.scene.getScene("TitleScene").launchGame();
        } else if (game.scene.isActive("GameOverScene")) {
          game.scene.getScene("GameOverScene").restartGame();
        }
      },
      addParticle(type) {
        if (game.scene.isActive("GameScene")) {
          game.scene.getScene("GameScene").quickAddParticle(type);
        }
      },
      purgeAll() {
        if (game.scene.isActive("GameScene")) {
          game.scene.getScene("GameScene").purgeAllParticles(false);
        }
      }
    };
    window.game = handle;
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(createGame).catch(createGame);
  } else {
    createGame();
  }
})();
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUtRSjlwSy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9jaGVtaXN0cnkudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL0dhbWVPdmVyU2NlbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9UaXRsZVNjZW5lLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIi8qIVxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgdGhlIGdsb2JhbCBjb250cm9sbGVyLiBBbGwgY29udGFpbmVkIG1ldGhvZHMgYW5kIHByb3BlcnRpZXMgYXBwbHlcbiAgICogdG8gYWxsIHNvdW5kcyB0aGF0IGFyZSBjdXJyZW50bHkgcGxheWluZyBvciB3aWxsIGJlIGluIHRoZSBmdXR1cmUuXG4gICAqL1xuICB2YXIgSG93bGVyR2xvYmFsID0gZnVuY3Rpb24oKSB7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gQ3JlYXRlIGEgZ2xvYmFsIElEIGNvdW50ZXIuXG4gICAgICBzZWxmLl9jb3VudGVyID0gMTAwMDtcblxuICAgICAgLy8gUG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzLlxuICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wgPSBbXTtcbiAgICAgIHNlbGYuaHRtbDVQb29sU2l6ZSA9IDEwO1xuXG4gICAgICAvLyBJbnRlcm5hbCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fY29kZWNzID0ge307XG4gICAgICBzZWxmLl9ob3dscyA9IFtdO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IDE7XG4gICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheXRocm91Z2gnO1xuICAgICAgc2VsZi5fbmF2aWdhdG9yID0gKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5uYXZpZ2F0b3IpID8gd2luZG93Lm5hdmlnYXRvciA6IG51bGw7XG5cbiAgICAgIC8vIFB1YmxpYyBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5tYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIHNlbGYubm9BdWRpbyA9IGZhbHNlO1xuICAgICAgc2VsZi51c2luZ1dlYkF1ZGlvID0gdHJ1ZTtcbiAgICAgIHNlbGYuYXV0b1N1c3BlbmQgPSB0cnVlO1xuICAgICAgc2VsZi5jdHggPSBudWxsO1xuXG4gICAgICAvLyBTZXQgdG8gZmFsc2UgdG8gZGlzYWJsZSB0aGUgYXV0byBhdWRpbyB1bmxvY2tlci5cbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IHRydWU7XG5cbiAgICAgIC8vIFNldHVwIHRoZSB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAgc2VsZi5fc2V0dXAoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGdsb2JhbCB2b2x1bWUgZm9yIGFsbCBzb3VuZHMuXG4gICAgICogQHBhcmFtICB7RmxvYXR9IHZvbCBWb2x1bWUgZnJvbSAwLjAgdG8gMS4wLlxuICAgICAqIEByZXR1cm4ge0hvd2xlci9GbG9hdH0gICAgIFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKHZvbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZvbCA9IHBhcnNlRmxvYXQodm9sKTtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgLy8gRG9uJ3QgdXBkYXRlIGFueSBvZiB0aGUgbm9kZXMgaWYgd2UgYXJlIG11dGVkLlxuICAgICAgICBpZiAoc2VsZi5fbXV0ZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdXNpbmcgV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gYWRqdXN0IHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW5kIGNoYW5nZSB2b2x1bWUgZm9yIGFsbCBIVE1MNSBhdWRpbyBub2Rlcy5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGFuZ2UgdGhlIHZvbHVtZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogdm9sO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBtdXRpbmcgYW5kIHVubXV0aW5nIGdsb2JhbGx5LlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIElzIG11dGVkIG9yIG5vdC5cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgIC8vIFdpdGggV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gbXV0ZSB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNlbGYuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgbXV0ZSBhbGwgSFRNTDUgQXVkaW8gbm9kZXMuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBtYXJrIHRoZSBhdWRpbyBub2RlIGFzIG11dGVkLlxuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gKG11dGVkKSA/IHRydWUgOiBzb3VuZC5fbXV0ZWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgc3RvcHBpbmcgYWxsIHNvdW5kcyBnbG9iYWxseS5cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHN0b3AgdGhlbS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS5zdG9wKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgYWxsIGN1cnJlbnRseSBsb2FkZWQgSG93bCBvYmplY3RzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHRvIG1ha2Ugc3VyZSBpdCBpcyBmdWxseSByZXNldC5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8gJiYgc2VsZi5jdHggJiYgdHlwZW9mIHNlbGYuY3R4LmNsb3NlICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5jbG9zZSgpO1xuICAgICAgICBzZWxmLmN0eCA9IG51bGw7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgY29kZWMgc3VwcG9ydCBvZiBzcGVjaWZpYyBleHRlbnNpb24uXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBleHQgQXVkaW8gZmlsZSBleHRlbnRpb24uXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn1cbiAgICAgKi9cbiAgICBjb2RlY3M6IGZ1bmN0aW9uKGV4dCkge1xuICAgICAgcmV0dXJuICh0aGlzIHx8IEhvd2xlcikuX2NvZGVjc1tleHQucmVwbGFjZSgvXngtLywgJycpXTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0dXAgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIEtlZXBzIHRyYWNrIG9mIHRoZSBzdXNwZW5kL3Jlc3VtZSBzdGF0ZSBvZiB0aGUgQXVkaW9Db250ZXh0LlxuICAgICAgc2VsZi5zdGF0ZSA9IHNlbGYuY3R4ID8gc2VsZi5jdHguc3RhdGUgfHwgJ3N1c3BlbmRlZCcgOiAnc3VzcGVuZGVkJztcblxuICAgICAgLy8gQXV0b21hdGljYWxseSBiZWdpbiB0aGUgMzAtc2Vjb25kIHN1c3BlbmQgcHJvY2Vzc1xuICAgICAgc2VsZi5fYXV0b1N1c3BlbmQoKTtcblxuICAgICAgLy8gQ2hlY2sgaWYgYXVkaW8gaXMgYXZhaWxhYmxlLlxuICAgICAgaWYgKCFzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgLy8gTm8gYXVkaW8gaXMgYXZhaWxhYmxlIG9uIHRoaXMgc3lzdGVtIGlmIG5vQXVkaW8gaXMgc2V0IHRvIHRydWUuXG4gICAgICAgIGlmICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZSBjYW5wbGF5dGhyb3VnaCBldmVudCBpcyBhdmFpbGFibGUuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHRlc3Qub25jYW5wbGF5dGhyb3VnaCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXknO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2goZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUZXN0IHRvIG1ha2Ugc3VyZSBhdWRpbyBpc24ndCBkaXNhYmxlZCBpbiBJbnRlcm5ldCBFeHBsb3Jlci5cbiAgICAgIHRyeSB7XG4gICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG4gICAgICAgIGlmICh0ZXN0Lm11dGVkKSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZSkge31cblxuICAgICAgLy8gQ2hlY2sgZm9yIHN1cHBvcnRlZCBjb2RlY3MuXG4gICAgICBpZiAoIXNlbGYubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9zZXR1cENvZGVjcygpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGJyb3dzZXIgc3VwcG9ydCBmb3IgdmFyaW91cyBjb2RlY3MgYW5kIGNhY2hlIHRoZSByZXN1bHRzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXBDb2RlY3M6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZhciBhdWRpb1Rlc3QgPSBudWxsO1xuXG4gICAgICAvLyBNdXN0IHdyYXAgaW4gYSB0cnkvY2F0Y2ggYmVjYXVzZSBJRTExIGluIHNlcnZlciBtb2RlIHRocm93cyBhbiBlcnJvci5cbiAgICAgIHRyeSB7XG4gICAgICAgIGF1ZGlvVGVzdCA9ICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSA/IG5ldyBBdWRpbygpIDogbnVsbDtcbiAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKCFhdWRpb1Rlc3QgfHwgdHlwZW9mIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgdmFyIG1wZWdUZXN0ID0gYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcGVnOycpLnJlcGxhY2UoL15ubyQvLCAnJyk7XG5cbiAgICAgIC8vIE9wZXJhIHZlcnNpb24gPDMzIGhhcyBtaXhlZCBNUDMgc3VwcG9ydCwgc28gd2UgbmVlZCB0byBjaGVjayBmb3IgYW5kIGJsb2NrIGl0LlxuICAgICAgdmFyIHVhID0gc2VsZi5fbmF2aWdhdG9yID8gc2VsZi5fbmF2aWdhdG9yLnVzZXJBZ2VudCA6ICcnO1xuICAgICAgdmFyIGNoZWNrT3BlcmEgPSB1YS5tYXRjaCgvT1BSXFwvKFxcZCspL2cpO1xuICAgICAgdmFyIGlzT2xkT3BlcmEgPSAoY2hlY2tPcGVyYSAmJiBwYXJzZUludChjaGVja09wZXJhWzBdLnNwbGl0KCcvJylbMV0sIDEwKSA8IDMzKTtcbiAgICAgIHZhciBjaGVja1NhZmFyaSA9IHVhLmluZGV4T2YoJ1NhZmFyaScpICE9PSAtMSAmJiB1YS5pbmRleE9mKCdDaHJvbWUnKSA9PT0gLTE7XG4gICAgICB2YXIgc2FmYXJpVmVyc2lvbiA9IHVhLm1hdGNoKC9WZXJzaW9uXFwvKC4qPykgLyk7XG4gICAgICB2YXIgaXNPbGRTYWZhcmkgPSAoY2hlY2tTYWZhcmkgJiYgc2FmYXJpVmVyc2lvbiAmJiBwYXJzZUludChzYWZhcmlWZXJzaW9uWzFdLCAxMCkgPCAxNSk7XG5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHtcbiAgICAgICAgbXAzOiAhISghaXNPbGRPcGVyYSAmJiAobXBlZ1Rlc3QgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDM7JykucmVwbGFjZSgvXm5vJC8sICcnKSkpLFxuICAgICAgICBtcGVnOiAhIW1wZWdUZXN0LFxuICAgICAgICBvcHVzOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJvcHVzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2c6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dhOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdhdjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXY7IGNvZGVjcz1cIjFcIicpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGFhYzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBjYWY6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWNhZjsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGE6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbXA0OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3ZWJhOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICB3ZWJtOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICBkb2xieTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsgY29kZWNzPVwiZWMtM1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgZmxhYzogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWZsYWM7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9mbGFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpXG4gICAgICB9O1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU29tZSBicm93c2Vycy9kZXZpY2VzIHdpbGwgb25seSBhbGxvdyBhdWRpbyB0byBiZSBwbGF5ZWQgYWZ0ZXIgYSB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIEF0dGVtcHQgdG8gYXV0b21hdGljYWxseSB1bmxvY2sgYXVkaW8gb24gdGhlIGZpcnN0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQ29uY2VwdCBmcm9tOiBodHRwOi8vcGF1bGJha2F1cy5jb20vdHV0b3JpYWxzL2h0bWw1L3dlYi1hdWRpby1vbi1pb3MvXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF91bmxvY2tBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBPbmx5IHJ1biB0aGlzIGlmIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQgYW5kIGl0IGhhc24ndCBhbHJlYWR5IGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoc2VsZi5fYXVkaW9VbmxvY2tlZCB8fCAhc2VsZi5jdHgpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gZmFsc2U7XG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU29tZSBtb2JpbGUgZGV2aWNlcy9wbGF0Zm9ybXMgaGF2ZSBkaXN0b3J0aW9uIGlzc3VlcyB3aGVuIG9wZW5pbmcvY2xvc2luZyB0YWJzIGFuZC9vciB3ZWIgdmlld3MuXG4gICAgICAvLyBCdWdzIGluIHRoZSBicm93c2VyIChlc3BlY2lhbGx5IE1vYmlsZSBTYWZhcmkpIGNhbiBjYXVzZSB0aGUgc2FtcGxlUmF0ZSB0byBjaGFuZ2UgZnJvbSA0NDEwMCB0byA0ODAwMC5cbiAgICAgIC8vIEJ5IGNhbGxpbmcgSG93bGVyLnVubG9hZCgpLCB3ZSBjcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHdpdGggdGhlIGNvcnJlY3Qgc2FtcGxlUmF0ZS5cbiAgICAgIGlmICghc2VsZi5fbW9iaWxlVW5sb2FkZWQgJiYgc2VsZi5jdHguc2FtcGxlUmF0ZSAhPT0gNDQxMDApIHtcbiAgICAgICAgc2VsZi5fbW9iaWxlVW5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTY3JhdGNoIGJ1ZmZlciBmb3IgZW5hYmxpbmcgaU9TIHRvIGRpc3Bvc2Ugb2Ygd2ViIGF1ZGlvIGJ1ZmZlcnMgY29ycmVjdGx5LCBhcyBwZXI6XG4gICAgICAvLyBodHRwOi8vc3RhY2tvdmVyZmxvdy5jb20vcXVlc3Rpb25zLzI0MTE5Njg0XG4gICAgICBzZWxmLl9zY3JhdGNoQnVmZmVyID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyKDEsIDEsIDIyMDUwKTtcblxuICAgICAgLy8gQ2FsbCB0aGlzIG1ldGhvZCBvbiB0b3VjaCBzdGFydCB0byBjcmVhdGUgYW5kIHBsYXkgYSBidWZmZXIsXG4gICAgICAvLyB0aGVuIGNoZWNrIGlmIHRoZSBhdWRpbyBhY3R1YWxseSBwbGF5ZWQgdG8gZGV0ZXJtaW5lIGlmXG4gICAgICAvLyBhdWRpbyBoYXMgbm93IGJlZW4gdW5sb2NrZWQgb24gaU9TLCBBbmRyb2lkLCBldGMuXG4gICAgICB2YXIgdW5sb2NrID0gZnVuY3Rpb24oZSkge1xuICAgICAgICAvLyBDcmVhdGUgYSBwb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMgdGhhdCBjYW5cbiAgICAgICAgLy8gYmUgdXNlZCBmb3IgcGxheWluZyBzb3VuZHMgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLiBIVE1MNVxuICAgICAgICAvLyBBdWRpbyBvYmplY3RzIG11c3QgYmUgaW5kaXZpZHVhbGx5IHVubG9ja2VkLCBhcyBvcHBvc2VkXG4gICAgICAgIC8vIHRvIHRoZSBXZWJBdWRpbyBBUEkgd2hpY2ggb25seSBuZWVkcyBhIHNpbmdsZSBhY3RpdmF0aW9uLlxuICAgICAgICAvLyBUaGlzIG11c3Qgb2NjdXIgYmVmb3JlIFdlYkF1ZGlvIHNldHVwIG9yIHRoZSBzb3VyY2Uub25lbmRlZFxuICAgICAgICAvLyBldmVudCB3aWxsIG5vdCBmaXJlLlxuICAgICAgICB3aGlsZSAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoIDwgc2VsZi5odG1sNVBvb2xTaXplKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBhdWRpb05vZGUgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gTWFyayB0aGlzIEF1ZGlvIG9iamVjdCBhcyB1bmxvY2tlZCB0byBlbnN1cmUgaXQgY2FuIGdldCByZXR1cm5lZFxuICAgICAgICAgICAgLy8gdG8gdGhlIHVubG9ja2VkIHBvb2wgd2hlbiByZWxlYXNlZC5cbiAgICAgICAgICAgIGF1ZGlvTm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgICAvLyBBZGQgdGhlIGF1ZGlvIG5vZGUgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgICBzZWxmLl9yZWxlYXNlSHRtbDVBdWRpbyhhdWRpb05vZGUpO1xuICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW55IGFzc2lnbmVkIGF1ZGlvIG5vZGVzIGFuZCB1bmxvY2sgdGhlbS5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCB1bmxvY2sgdGhlIGF1ZGlvIG5vZGVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5fdW5sb2NrZWQpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmxvYWQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpeCBBbmRyb2lkIGNhbiBub3QgcGxheSBpbiBzdXNwZW5kIHN0YXRlLlxuICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGFuIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgdmFyIHNvdXJjZSA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gc2VsZi5fc2NyYXRjaEJ1ZmZlcjtcbiAgICAgICAgc291cmNlLmNvbm5lY3Qoc2VsZi5jdHguZGVzdGluYXRpb24pO1xuXG4gICAgICAgIC8vIFBsYXkgdGhlIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgaWYgKHR5cGVvZiBzb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc291cmNlLm5vdGVPbigwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzb3VyY2Uuc3RhcnQoMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDYWxsaW5nIHJlc3VtZSgpIG9uIGEgc3RhY2sgaW5pdGlhdGVkIGJ5IHVzZXIgZ2VzdHVyZSBpcyB3aGF0IGFjdHVhbGx5IHVubG9ja3MgdGhlIGF1ZGlvIG9uIEFuZHJvaWQgQ2hyb21lID49IDU1LlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0dXAgYSB0aW1lb3V0IHRvIGNoZWNrIHRoYXQgd2UgYXJlIHVubG9ja2VkIG9uIHRoZSBuZXh0IGV2ZW50IGxvb3AuXG4gICAgICAgIHNvdXJjZS5vbmVuZGVkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc291cmNlLmRpc2Nvbm5lY3QoMCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHVubG9ja2VkIHN0YXRlIGFuZCBwcmV2ZW50IHRoaXMgY2hlY2sgZnJvbSBoYXBwZW5pbmcgYWdhaW4uXG4gICAgICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgdGhlIHRvdWNoIHN0YXJ0IGxpc3RlbmVyLlxuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgICAgICAvLyBMZXQgYWxsIHNvdW5kcyBrbm93IHRoYXQgYXVkaW8gaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgndW5sb2NrJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYSB0b3VjaCBzdGFydCBsaXN0ZW5lciB0byBhdHRlbXB0IGFuIHVubG9jayBpbi5cbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYW4gdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuIElmIG5vbmUgYXJlIGxlZnQsXG4gICAgICogcmV0dXJuIGEgbmV3IEF1ZGlvIG9iamVjdCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAqIEByZXR1cm4ge0F1ZGlvfSBIVE1MNSBBdWRpbyBvYmplY3QuXG4gICAgICovXG4gICAgX29idGFpbkh0bWw1QXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gUmV0dXJuIHRoZSBuZXh0IG9iamVjdCBmcm9tIHRoZSBwb29sIGlmIG9uZSBleGlzdHMuXG4gICAgICBpZiAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wb3AoKTtcbiAgICAgIH1cblxuICAgICAgLy8uQ2hlY2sgaWYgdGhlIGF1ZGlvIGlzIGxvY2tlZCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAgdmFyIHRlc3RQbGF5ID0gbmV3IEF1ZGlvKCkucGxheSgpO1xuICAgICAgaWYgKHRlc3RQbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAodGVzdFBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiB0ZXN0UGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICB0ZXN0UGxheS5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ0hUTUw1IEF1ZGlvIHBvb2wgZXhoYXVzdGVkLCByZXR1cm5pbmcgcG90ZW50aWFsbHkgbG9ja2VkIGF1ZGlvIG9iamVjdC4nKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBuZXcgQXVkaW8oKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGFjdGl2YXRlZCBIVE1MNSBBdWRpbyBvYmplY3QgdG8gdGhlIHBvb2wuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9yZWxlYXNlSHRtbDVBdWRpbzogZnVuY3Rpb24oYXVkaW8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIERvbid0IGFkZCBhdWRpbyB0byB0aGUgcG9vbCBpZiB3ZSBkb24ndCBrbm93IGlmIGl0IGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKGF1ZGlvLl91bmxvY2tlZCkge1xuICAgICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wdXNoKGF1ZGlvKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgc3VzcGVuZCB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCBhZnRlciBubyBzb3VuZCBoYXMgcGxheWVkIGZvciAzMCBzZWNvbmRzLlxuICAgICAqIFRoaXMgc2F2ZXMgcHJvY2Vzc2luZy9lbmVyZ3kgYW5kIGZpeGVzIHZhcmlvdXMgYnJvd3Nlci1zcGVjaWZpYyBidWdzIHdpdGggYXVkaW8gZ2V0dGluZyBzdHVjay5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9TdXNwZW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kIHx8ICFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHguc3VzcGVuZCA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgYW55IHNvdW5kcyBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPHNlbGYuX2hvd2xzW2ldLl9zb3VuZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3NvdW5kc1tqXS5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBzb3VuZCBoYXMgcGxheWVkIGFmdGVyIDMwIHNlY29uZHMsIHN1c3BlbmQgdGhlIGNvbnRleHQuXG4gICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRpbmcnO1xuXG4gICAgICAgIC8vIEhhbmRsZSB1cGRhdGluZyB0aGUgc3RhdGUgb2YgdGhlIGF1ZGlvIGNvbnRleHQgYWZ0ZXIgc3VzcGVuZGluZy5cbiAgICAgICAgdmFyIGhhbmRsZVN1c3BlbnNpb24gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRlZCc7XG5cbiAgICAgICAgICBpZiAoc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kKSB7XG4gICAgICAgICAgICBkZWxldGUgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kO1xuICAgICAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBFaXRoZXIgdGhlIHN0YXRlIGdldHMgc3VzcGVuZGVkIG9yIGl0IGlzIGludGVycnVwdGVkLlxuICAgICAgICAvLyBFaXRoZXIgd2F5LCB3ZSBuZWVkIHRvIHVwZGF0ZSB0aGUgc3RhdGUgdG8gc3VzcGVuZGVkLlxuICAgICAgICBzZWxmLmN0eC5zdXNwZW5kKCkudGhlbihoYW5kbGVTdXNwZW5zaW9uLCBoYW5kbGVTdXNwZW5zaW9uKTtcbiAgICAgIH0sIDMwMDAwKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgcmVzdW1lIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IHdoZW4gYSBuZXcgc291bmQgaXMgcGxheWVkLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1Jlc3VtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJyAmJiBzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8IHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSA9PT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKS50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAncnVubmluZyc7XG5cbiAgICAgICAgICAvLyBFbWl0IHRvIGFsbCBIb3dscyB0aGF0IHRoZSBhdWRpbyBoYXMgcmVzdW1lZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCdyZXN1bWUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kaW5nJykge1xuICAgICAgICBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG4gIH07XG5cbiAgLy8gU2V0dXAgdGhlIGdsb2JhbCBhdWRpbyBjb250cm9sbGVyLlxuICB2YXIgSG93bGVyID0gbmV3IEhvd2xlckdsb2JhbCgpO1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYW4gYXVkaW8gZ3JvdXAgY29udHJvbGxlci5cbiAgICogQHBhcmFtIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAqL1xuICB2YXIgSG93bCA9IGZ1bmN0aW9uKG8pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBUaHJvdyBhbiBlcnJvciBpZiBubyBzb3VyY2UgaXMgcHJvdmlkZWQuXG4gICAgaWYgKCFvLnNyYyB8fCBvLnNyYy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0FuIGFycmF5IG9mIHNvdXJjZSBmaWxlcyBtdXN0IGJlIHBhc3NlZCB3aXRoIGFueSBuZXcgSG93bC4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzZWxmLmluaXQobyk7XG4gIH07XG4gIEhvd2wucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgSG93bCBncm91cCBvYmplY3QuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fYXV0b3BsYXkgPSBvLmF1dG9wbGF5IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fZm9ybWF0ID0gKHR5cGVvZiBvLmZvcm1hdCAhPT0gJ3N0cmluZycpID8gby5mb3JtYXQgOiBbby5mb3JtYXRdO1xuICAgICAgc2VsZi5faHRtbDUgPSBvLmh0bWw1IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBvLm11dGUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9sb29wID0gby5sb29wIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fcG9vbCA9IG8ucG9vbCB8fCA1O1xuICAgICAgc2VsZi5fcHJlbG9hZCA9ICh0eXBlb2Ygby5wcmVsb2FkID09PSAnYm9vbGVhbicgfHwgby5wcmVsb2FkID09PSAnbWV0YWRhdGEnKSA/IG8ucHJlbG9hZCA6IHRydWU7XG4gICAgICBzZWxmLl9yYXRlID0gby5yYXRlIHx8IDE7XG4gICAgICBzZWxmLl9zcHJpdGUgPSBvLnNwcml0ZSB8fCB7fTtcbiAgICAgIHNlbGYuX3NyYyA9ICh0eXBlb2Ygby5zcmMgIT09ICdzdHJpbmcnKSA/IG8uc3JjIDogW28uc3JjXTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IG8udm9sdW1lICE9PSB1bmRlZmluZWQgPyBvLnZvbHVtZSA6IDE7XG4gICAgICBzZWxmLl94aHIgPSB7XG4gICAgICAgIG1ldGhvZDogby54aHIgJiYgby54aHIubWV0aG9kID8gby54aHIubWV0aG9kIDogJ0dFVCcsXG4gICAgICAgIGhlYWRlcnM6IG8ueGhyICYmIG8ueGhyLmhlYWRlcnMgPyBvLnhoci5oZWFkZXJzIDogbnVsbCxcbiAgICAgICAgd2l0aENyZWRlbnRpYWxzOiBvLnhociAmJiBvLnhoci53aXRoQ3JlZGVudGlhbHMgPyBvLnhoci53aXRoQ3JlZGVudGlhbHMgOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGFsbCBvdGhlciBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IDA7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYuX2VuZFRpbWVycyA9IHt9O1xuICAgICAgc2VsZi5fcXVldWUgPSBbXTtcbiAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uZW5kID0gby5vbmVuZCA/IFt7Zm46IG8ub25lbmR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25mYWRlID0gby5vbmZhZGUgPyBbe2ZuOiBvLm9uZmFkZX1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWQgPSBvLm9ubG9hZCA/IFt7Zm46IG8ub25sb2FkfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZGVycm9yID0gby5vbmxvYWRlcnJvciA/IFt7Zm46IG8ub25sb2FkZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ZXJyb3IgPSBvLm9ucGxheWVycm9yID8gW3tmbjogby5vbnBsYXllcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBhdXNlID0gby5vbnBhdXNlID8gW3tmbjogby5vbnBhdXNlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheSA9IG8ub25wbGF5ID8gW3tmbjogby5vbnBsYXl9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zdG9wID0gby5vbnN0b3AgPyBbe2ZuOiBvLm9uc3RvcH1dIDogW107XG4gICAgICBzZWxmLl9vbm11dGUgPSBvLm9ubXV0ZSA/IFt7Zm46IG8ub25tdXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udm9sdW1lID0gby5vbnZvbHVtZSA/IFt7Zm46IG8ub252b2x1bWV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yYXRlID0gby5vbnJhdGUgPyBbe2ZuOiBvLm9ucmF0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnNlZWsgPSBvLm9uc2VlayA/IFt7Zm46IG8ub25zZWVrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udW5sb2NrID0gby5vbnVubG9jayA/IFt7Zm46IG8ub251bmxvY2t9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yZXN1bWUgPSBbXTtcblxuICAgICAgLy8gV2ViIEF1ZGlvIG9yIEhUTUw1IEF1ZGlvP1xuICAgICAgc2VsZi5fd2ViQXVkaW8gPSBIb3dsZXIudXNpbmdXZWJBdWRpbyAmJiAhc2VsZi5faHRtbDU7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgdHJ5IHRvIGVuYWJsZSBhdWRpby5cbiAgICAgIGlmICh0eXBlb2YgSG93bGVyLmN0eCAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eCAmJiBIb3dsZXIuYXV0b1VubG9jaykge1xuICAgICAgICBIb3dsZXIuX3VubG9ja0F1ZGlvKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEtlZXAgdHJhY2sgb2YgdGhpcyBIb3dsIGdyb3VwIGluIHRoZSBnbG9iYWwgY29udHJvbGxlci5cbiAgICAgIEhvd2xlci5faG93bHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gSWYgdGhleSBzZWxlY3RlZCBhdXRvcGxheSwgYWRkIGEgcGxheSBldmVudCB0byB0aGUgbG9hZCBxdWV1ZS5cbiAgICAgIGlmIChzZWxmLl9hdXRvcGxheSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VyY2UgZmlsZSB1bmxlc3Mgb3RoZXJ3aXNlIHNwZWNpZmllZC5cbiAgICAgIGlmIChzZWxmLl9wcmVsb2FkICYmIHNlbGYuX3ByZWxvYWQgIT09ICdub25lJykge1xuICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIGF1ZGlvIGZpbGUuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHVybCA9IG51bGw7XG5cbiAgICAgIC8vIElmIG5vIGF1ZGlvIGlzIGF2YWlsYWJsZSwgcXVpdCBpbW1lZGlhdGVseS5cbiAgICAgIGlmIChIb3dsZXIubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gYXVkaW8gc3VwcG9ydC4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgb3VyIHNvdXJjZSBpcyBpbiBhbiBhcnJheS5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5fc3JjID09PSAnc3RyaW5nJykge1xuICAgICAgICBzZWxmLl9zcmMgPSBbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIHRoZSBzb3VyY2VzIGFuZCBwaWNrIHRoZSBmaXJzdCBvbmUgdGhhdCBpcyBjb21wYXRpYmxlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NyYy5sZW5ndGg7IGkrKykge1xuICAgICAgICB2YXIgZXh0LCBzdHI7XG5cbiAgICAgICAgaWYgKHNlbGYuX2Zvcm1hdCAmJiBzZWxmLl9mb3JtYXRbaV0pIHtcbiAgICAgICAgICAvLyBJZiBhbiBleHRlbnNpb24gd2FzIHNwZWNpZmllZCwgdXNlIHRoYXQgaW5zdGVhZC5cbiAgICAgICAgICBleHQgPSBzZWxmLl9mb3JtYXRbaV07XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VyY2UgaXMgYSBzdHJpbmcuXG4gICAgICAgICAgc3RyID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGlmICh0eXBlb2Ygc3RyICE9PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vbi1zdHJpbmcgZm91bmQgaW4gc2VsZWN0ZWQgYXVkaW8gc291cmNlcyAtIGlnbm9yaW5nLicpO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gRXh0cmFjdCB0aGUgZmlsZSBleHRlbnNpb24gZnJvbSB0aGUgVVJMIG9yIGJhc2U2NCBkYXRhIFVSSS5cbiAgICAgICAgICBleHQgPSAvXmRhdGE6YXVkaW9cXC8oW147LF0rKTsvaS5leGVjKHN0cik7XG4gICAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IC9cXC4oW14uXSspJC8uZXhlYyhzdHIuc3BsaXQoJz8nLCAxKVswXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGV4dCkge1xuICAgICAgICAgICAgZXh0ID0gZXh0WzFdLnRvTG93ZXJDYXNlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9nIGEgd2FybmluZyBpZiBubyBleHRlbnNpb24gd2FzIGZvdW5kLlxuICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignTm8gZmlsZSBleHRlbnNpb24gd2FzIGZvdW5kLiBDb25zaWRlciB1c2luZyB0aGUgXCJmb3JtYXRcIiBwcm9wZXJ0eSBvciBzcGVjaWZ5IGFuIGV4dGVuc2lvbi4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoaXMgZXh0ZW5zaW9uIGlzIGF2YWlsYWJsZS5cbiAgICAgICAgaWYgKGV4dCAmJiBIb3dsZXIuY29kZWNzKGV4dCkpIHtcbiAgICAgICAgICB1cmwgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF1cmwpIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGNvZGVjIHN1cHBvcnQgZm9yIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fc3JjID0gdXJsO1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgIC8vIElmIHRoZSBob3N0aW5nIHBhZ2UgaXMgSFRUUFMgYW5kIHRoZSBzb3VyY2UgaXNuJ3QsXG4gICAgICAvLyBkcm9wIGRvd24gdG8gSFRNTDUgQXVkaW8gdG8gYXZvaWQgTWl4ZWQgQ29udGVudCBlcnJvcnMuXG4gICAgICBpZiAod2luZG93LmxvY2F0aW9uLnByb3RvY29sID09PSAnaHR0cHM6JyAmJiB1cmwuc2xpY2UoMCwgNSkgPT09ICdodHRwOicpIHtcbiAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgc291bmQgb2JqZWN0IGFuZCBhZGQgaXQgdG8gdGhlIHBvb2wuXG4gICAgICBuZXcgU291bmQoc2VsZik7XG5cbiAgICAgIC8vIExvYWQgYW5kIGRlY29kZSB0aGUgYXVkaW8gZGF0YSBmb3IgcGxheWJhY2suXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgbG9hZEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBsYXkgYSBzb3VuZCBvciByZXN1bWUgcHJldmlvdXMgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7U3RyaW5nL051bWJlcn0gc3ByaXRlICAgU3ByaXRlIG5hbWUgZm9yIHNwcml0ZSBwbGF5YmFjayBvciBzb3VuZCBpZCB0byBjb250aW51ZSBwcmV2aW91cy5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gICAgICAgICAgU291bmQgSUQuXG4gICAgICovXG4gICAgcGxheTogZnVuY3Rpb24oc3ByaXRlLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlkID0gbnVsbDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGlmIGEgc3ByaXRlLCBzb3VuZCBpZCBvciBub3RoaW5nIHdhcyBwYXNzZWRcbiAgICAgIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IHNwcml0ZTtcbiAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3N0cmluZycgJiYgc2VsZi5fc3RhdGUgPT09ICdsb2FkZWQnICYmICFzZWxmLl9zcHJpdGVbc3ByaXRlXSkge1xuICAgICAgICAvLyBJZiB0aGUgcGFzc2VkIHNwcml0ZSBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gVXNlIHRoZSBkZWZhdWx0IHNvdW5kIHNwcml0ZSAocGxheXMgdGhlIGZ1bGwgYXVkaW8gbGVuZ3RoKS5cbiAgICAgICAgc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBzaW5nbGUgcGF1c2VkIHNvdW5kIHRoYXQgaXNuJ3QgZW5kZWQuXG4gICAgICAgIC8vIElmIHRoZXJlIGlzLCBwbGF5IHRoYXQgc291bmQuIElmIG5vdCwgY29udGludWUgYXMgdXN1YWwuXG4gICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICB2YXIgbnVtID0gMDtcbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9wYXVzZWQgJiYgIXNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAgICAgbnVtKys7XG4gICAgICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzW2ldLl9pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAobnVtID09PSAxKSB7XG4gICAgICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZCA9IG51bGw7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc2VsZWN0ZWQgbm9kZSwgb3IgZ2V0IG9uZSBmcm9tIHRoZSBwb29sLlxuICAgICAgdmFyIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5faW5hY3RpdmVTb3VuZCgpO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgIGlmICghc291bmQpIHtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdCB0aGUgc3ByaXRlIGRlZmluaXRpb24uXG4gICAgICBpZiAoaWQgJiYgIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlIHx8ICdfX2RlZmF1bHQnO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgd2UgbXVzdCB3YWl0IHRvIGdldCB0aGUgYXVkaW8ncyBkdXJhdGlvbi5cbiAgICAgIC8vIFdlIGFsc28gbmVlZCB0byB3YWl0IHRvIG1ha2Ugc3VyZSB3ZSBkb24ndCBydW4gaW50byByYWNlIGNvbmRpdGlvbnMgd2l0aFxuICAgICAgLy8gdGhlIG9yZGVyIG9mIGZ1bmN0aW9uIGNhbGxzLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICAvLyBTZXQgdGhlIHNwcml0ZSB2YWx1ZSBvbiB0aGlzIHNvdW5kLlxuICAgICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAgIC8vIE1hcmsgdGhpcyBzb3VuZCBhcyBub3QgZW5kZWQgaW4gY2FzZSBhbm90aGVyIHNvdW5kIGlzIHBsYXllZCBiZWZvcmUgdGhpcyBvbmUgbG9hZHMuXG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEFkZCB0aGUgc291bmQgdG8gdGhlIHF1ZXVlIHRvIGJlIHBsYXllZCBvbiBsb2FkLlxuICAgICAgICB2YXIgc291bmRJZCA9IHNvdW5kLl9pZDtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KHNvdW5kSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kSWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIERvbid0IHBsYXkgdGhlIHNvdW5kIGlmIGFuIGlkIHdhcyBwYXNzZWQgYW5kIGl0IGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgIGlmIChpZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAvLyBUcmlnZ2VyIHRoZSBwbGF5IGV2ZW50LCBpbiBvcmRlciB0byBrZWVwIGl0ZXJhdGluZyB0aHJvdWdoIHF1ZXVlLlxuICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCdwbGF5Jyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIEF1ZGlvQ29udGV4dCBpc24ndCBzdXNwZW5kZWQsIGFuZCByZXN1bWUgaXQgaWYgaXQgaXMuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgSG93bGVyLl9hdXRvUmVzdW1lKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERldGVybWluZSBob3cgbG9uZyB0byBwbGF5IGZvciBhbmQgd2hlcmUgdG8gc3RhcnQgcGxheWluZy5cbiAgICAgIHZhciBzZWVrID0gTWF0aC5tYXgoMCwgc291bmQuX3NlZWsgPiAwID8gc291bmQuX3NlZWsgOiBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDApO1xuICAgICAgdmFyIGR1cmF0aW9uID0gTWF0aC5tYXgoMCwgKChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDApIC0gc2Vlayk7XG4gICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgdmFyIHN0YXJ0ID0gc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwO1xuICAgICAgdmFyIHN0b3AgPSAoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwO1xuICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgLy8gTWFyayB0aGUgc291bmQgYXMgZW5kZWQgaW5zdGFudGx5IHNvIHRoYXQgdGhpcyBhc3luYyBwbGF5YmFja1xuICAgICAgLy8gZG9lc24ndCBnZXQgZ3JhYmJlZCBieSBhbm90aGVyIGNhbGwgdG8gcGxheSB3aGlsZSB0aGlzIG9uZSB3YWl0cyB0byBzdGFydC5cbiAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBhcmFtZXRlcnMgb2YgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNldFBhcmFtcyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgc291bmQuX3N0YXJ0ID0gc3RhcnQ7XG4gICAgICAgIHNvdW5kLl9zdG9wID0gc3RvcDtcbiAgICAgICAgc291bmQuX2xvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG4gICAgICB9O1xuXG4gICAgICAvLyBFbmQgdGhlIHNvdW5kIGluc3RhbnRseSBpZiBzZWVrIGlzIGF0IHRoZSBlbmQuXG4gICAgICBpZiAoc2VlayA+PSBzdG9wKSB7XG4gICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBCZWdpbiB0aGUgYWN0dWFsIHBsYXliYWNrLlxuICAgICAgdmFyIG5vZGUgPSBzb3VuZC5fbm9kZTtcbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBXZWIgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5V2ViQXVkaW8gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgIHNlbGYuX3JlZnJlc2hCdWZmZXIoc291bmQpO1xuXG4gICAgICAgICAgLy8gU2V0dXAgdGhlIHBsYXliYWNrIHBhcmFtcy5cbiAgICAgICAgICB2YXIgdm9sID0gKHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCkgPyAwIDogc291bmQuX3ZvbHVtZTtcbiAgICAgICAgICBub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICAgIC8vIFBsYXkgdGhlIHNvdW5kIHVzaW5nIHRoZSBzdXBwb3J0ZWQgbWV0aG9kLlxuICAgICAgICAgIGlmICh0eXBlb2Ygbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3RhcnQgYSBuZXcgdGltZXIgaWYgbm9uZSBpcyBwcmVzZW50LlxuICAgICAgICAgIGlmICh0aW1lb3V0ICE9PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICB9LCAwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgaWYgKEhvd2xlci5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIEhvd2xlci5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgICBwbGF5V2ViQXVkaW8oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgYXVkaW8gY29udGV4dCB0byByZXN1bWUgYmVmb3JlIHBsYXlpbmcuXG4gICAgICAgICAgc2VsZi5vbmNlKCdyZXN1bWUnLCBwbGF5V2ViQXVkaW8pO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBIVE1MNSBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlIdG1sNSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIG5vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIG5vZGUubXV0ZWQgPSBzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgSG93bGVyLl9tdXRlZCB8fCBub2RlLm11dGVkO1xuICAgICAgICAgIG5vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgLy8gU29tZSBicm93c2VycyB3aWxsIHRocm93IGFuIGVycm9yIGlmIHRoaXMgaXMgY2FsbGVkIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHBsYXkgPSBub2RlLnBsYXkoKTtcblxuICAgICAgICAgICAgLy8gU3VwcG9ydCBvbGRlciBicm93c2VycyB0aGF0IGRvbid0IHN1cHBvcnQgcHJvbWlzZXMsIGFuZCB0aHVzIGRvbid0IGhhdmUgdGhpcyBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChwbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAocGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgICAgICAgLy8gSW1wbGVtZW50cyBhIGxvY2sgdG8gcHJldmVudCBET01FeGNlcHRpb246IFRoZSBwbGF5KCkgcmVxdWVzdCB3YXMgaW50ZXJydXB0ZWQgYnkgYSBjYWxsIHRvIHBhdXNlKCkuXG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgICAgICAvLyBTZXQgcGFyYW0gdmFsdWVzIGltbWVkaWF0ZWx5LlxuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcblxuICAgICAgICAgICAgICAvLyBSZWxlYXNlcyB0aGUgbG9jayBhbmQgZXhlY3V0ZXMgcXVldWVkIGFjdGlvbnMuXG4gICAgICAgICAgICAgIHBsYXlcbiAgICAgICAgICAgICAgICAudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG5cbiAgICAgICAgICAgICAgICAgIC8vIFJlc2V0IHRoZSBlbmRlZCBhbmQgcGF1c2VkIHZhbHVlcy5cbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dGluZyByYXRlIGJlZm9yZSBwbGF5aW5nIHdvbid0IHdvcmsgaW4gSUUsIHNvIHdlIHNldCBpdCBhZ2FpbiBoZXJlLlxuICAgICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgICAgLy8gSWYgdGhlIG5vZGUgaXMgc3RpbGwgcGF1c2VkLCB0aGVuIHdlIGNhbiBhc3N1bWUgdGhlcmUgd2FzIGEgcGxheWJhY2sgaXNzdWUuXG4gICAgICAgICAgICBpZiAobm9kZS5wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR1cCB0aGUgZW5kIHRpbWVyIG9uIHNwcml0ZXMgb3IgbGlzdGVuIGZvciB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICAgICAgICBpZiAoc3ByaXRlICE9PSAnX19kZWZhdWx0JyB8fCBzb3VuZC5fbG9vcCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAvLyBGaXJlIGVuZGVkIG9uIHRoaXMgYXVkaW8gbm9kZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gSWYgdGhpcyBpcyBzdHJlYW1pbmcgYXVkaW8sIG1ha2Ugc3VyZSB0aGUgc3JjIGlzIHNldCBhbmQgbG9hZCBhZ2Fpbi5cbiAgICAgICAgaWYgKG5vZGUuc3JjID09PSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnKSB7XG4gICAgICAgICAgbm9kZS5zcmMgPSBzZWxmLl9zcmM7XG4gICAgICAgICAgbm9kZS5sb2FkKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQbGF5IGltbWVkaWF0ZWx5IGlmIHJlYWR5LCBvciB3YWl0IGZvciB0aGUgJ2NhbnBsYXl0aHJvdWdoJ2UgdmVudC5cbiAgICAgICAgdmFyIGxvYWRlZE5vUmVhZHlTdGF0ZSA9ICh3aW5kb3cgJiYgd2luZG93LmVqZWN0YSkgfHwgKCFub2RlLnJlYWR5U3RhdGUgJiYgSG93bGVyLl9uYXZpZ2F0b3IuaXNDb2Nvb25KUyk7XG4gICAgICAgIGlmIChub2RlLnJlYWR5U3RhdGUgPj0gMyB8fCBsb2FkZWROb1JlYWR5U3RhdGUpIHtcbiAgICAgICAgICBwbGF5SHRtbDUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgICAgICB2YXIgbGlzdGVuZXIgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgICAgICBcbiAgICAgICAgICAgIC8vIEJlZ2luIHBsYXliYWNrLlxuICAgICAgICAgICAgcGxheUh0bWw1KCk7XG5cbiAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG4gICAgICAgICAgfTtcbiAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGF1c2UgcGxheWJhY2sgYW5kIHNhdmUgY3VycmVudCBwb3NpdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gcGF1c2UgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHBhdXNlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCBvciBhIHBsYXkoKSBwcm9taXNlIGlzIHBlbmRpbmcsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBwYXVzZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGF1c2UnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBwYXVzZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlbGYuc2VlayhpZHNbaV0pO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmICghc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXJlIHRoZSBwYXVzZSBldmVudCwgdW5sZXNzIGB0cnVlYCBpcyBwYXNzZWQgYXMgdGhlIDJuZCBhcmd1bWVudC5cbiAgICAgICAgaWYgKCFhcmd1bWVudHNbMV0pIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdwYXVzZScsIHNvdW5kID8gc291bmQuX2lkIDogbnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0b3AgcGxheWJhY2sgYW5kIHJlc2V0IHRvIHN0YXJ0LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBzdG9wIGFsbCBpbiBncm91cCkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKGlkLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHN0b3Agd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3N0b3AnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnN0b3AoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHN0b3BwZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQncyBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG5cbiAgICAgICAgICAgICAgLy8gSWYgdGhpcyBpcyBhIGxpdmUgc3RyZWFtLCBzdG9wIGRvd25sb2FkIG9uY2UgdGhlIGF1ZGlvIGlzIHN0b3BwZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0b3AnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTXV0ZS91bm11dGUgYSBzaW5nbGUgc291bmQgb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgU2V0IHRvIHRydWUgdG8gbXV0ZSBhbmQgZmFsc2UgdG8gdW5tdXRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgVGhlIHNvdW5kIElEIHRvIHVwZGF0ZSAob21pdCB0byBtdXRlL3VubXV0ZSBhbGwpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQsIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gbXV0ZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdtdXRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5tdXRlKG11dGVkLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgYXBwbHlpbmcgbXV0ZS91bm11dGUgdG8gYWxsIHNvdW5kcywgdXBkYXRlIHRoZSBncm91cCdzIHZhbHVlLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBtdXRlZCA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fbXV0ZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbXV0ZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIGFjdGl2ZSBmYWRlIGFuZCBzZXQgdGhlIHZvbHVtZSB0byB0aGUgZW5kIHZhbHVlLlxuICAgICAgICAgIGlmIChzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNvdW5kLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gSG93bGVyLl9tdXRlZCA/IHRydWUgOiBtdXRlZDtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdtdXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgdm9sdW1lIG9mIHRoaXMgc291bmQgb3Igb2YgdGhlIEhvd2wgZ3JvdXAuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHZvbHVtZSgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3Mgdm9sdW1lIHZhbHVlLlxuICAgICAqICAgdm9sdW1lKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqICAgdm9sdW1lKHZvbCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgdm9sdW1lKHZvbCwgaWQpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgdm9sLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgdmFsdWUgb2YgdGhlIGdyb3Vwcycgdm9sdW1lLlxuICAgICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSB8fCBhcmdzLmxlbmd0aCA9PT0gMiAmJiB0eXBlb2YgYXJnc1sxXSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHZvbHVtZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPj0gMikge1xuICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZvbHVtZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSB2b2x1bWUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAndm9sdW1lJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYudm9sdW1lLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHZvbHVtZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgICBpZiAoIWFyZ3NbMl0pIHtcbiAgICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRbaV0pO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gdm9sICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCd2b2x1bWUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9zb3VuZHNbMF07XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl92b2x1bWUgOiAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmFkZSBhIGN1cnJlbnRseSBwbGF5aW5nIHNvdW5kIGJldHdlZW4gdHdvIHZvbHVtZXMgKGlmIG5vIGlkIGlzIHBhc3NlZCwgYWxsIHNvdW5kcyB3aWxsIGZhZGUpLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIChvbWl0IHRvIGZhZGUgYWxsIHNvdW5kcykuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBmYWRlOiBmdW5jdGlvbihmcm9tLCB0bywgbGVuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGZhZGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ2ZhZGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLmZhZGUoZnJvbSwgdG8sIGxlbiwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdG8vZnJvbS9sZW4gdmFsdWVzIGFyZSBudW1iZXJzLlxuICAgICAgZnJvbSA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQoZnJvbSkpLCAxKTtcbiAgICAgIHRvID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdCh0bykpLCAxKTtcbiAgICAgIGxlbiA9IHBhcnNlRmxvYXQobGVuKTtcblxuICAgICAgLy8gU2V0IHRoZSB2b2x1bWUgdG8gdGhlIHN0YXJ0IHBvc2l0aW9uLlxuICAgICAgc2VsZi52b2x1bWUoZnJvbSwgaWQpO1xuXG4gICAgICAvLyBGYWRlIHRoZSB2b2x1bWUgb2Ygb25lIG9yIGFsbCBzb3VuZHMuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBsaW5lYXIgZmFkZSBvciBmYWxsIGJhY2sgdG8gdGltZW91dHMgd2l0aCBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gU3RvcCB0aGUgcHJldmlvdXMgZmFkZSBpZiBubyBzcHJpdGUgaXMgYmVpbmcgdXNlZCAob3RoZXJ3aXNlLCB2b2x1bWUgaGFuZGxlcyB0aGlzKS5cbiAgICAgICAgICBpZiAoIWlkKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8sIGxldCB0aGUgbmF0aXZlIG1ldGhvZHMgZG8gdGhlIGFjdHVhbCBmYWRlLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICB2YXIgY3VycmVudFRpbWUgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICAgICAgdmFyIGVuZCA9IGN1cnJlbnRUaW1lICsgKGxlbiAvIDEwMDApO1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IGZyb207XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKGZyb20sIGN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodG8sIGVuZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fc3RhcnRGYWRlSW50ZXJ2YWwoc291bmQsIGZyb20sIHRvLCBsZW4sIGlkc1tpXSwgdHlwZW9mIGlkID09PSAndW5kZWZpbmVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0YXJ0cyB0aGUgaW50ZXJuYWwgaW50ZXJ2YWwgdG8gZmFkZSBhIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gc291bmQgUmVmZXJlbmNlIHRvIHNvdW5kIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpc0dyb3VwICAgSWYgdHJ1ZSwgc2V0IHRoZSB2b2x1bWUgb24gdGhlIGdyb3VwLlxuICAgICAqL1xuICAgIF9zdGFydEZhZGVJbnRlcnZhbDogZnVuY3Rpb24oc291bmQsIGZyb20sIHRvLCBsZW4sIGlkLCBpc0dyb3VwKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdm9sID0gZnJvbTtcbiAgICAgIHZhciBkaWZmID0gdG8gLSBmcm9tO1xuICAgICAgdmFyIHN0ZXBzID0gTWF0aC5hYnMoZGlmZiAvIDAuMDEpO1xuICAgICAgdmFyIHN0ZXBMZW4gPSBNYXRoLm1heCg0LCAoc3RlcHMgPiAwKSA/IGxlbiAvIHN0ZXBzIDogbGVuKTtcbiAgICAgIHZhciBsYXN0VGljayA9IERhdGUubm93KCk7XG5cbiAgICAgIC8vIFN0b3JlIHRoZSB2YWx1ZSBiZWluZyBmYWRlZCB0by5cbiAgICAgIHNvdW5kLl9mYWRlVG8gPSB0bztcblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgdmFsdWUgb24gZWFjaCBpbnRlcnZhbCB0aWNrLlxuICAgICAgc291bmQuX2ludGVydmFsID0gc2V0SW50ZXJ2YWwoZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIGJhc2VkIG9uIHRoZSB0aW1lIHNpbmNlIHRoZSBsYXN0IHRpY2suXG4gICAgICAgIHZhciB0aWNrID0gKERhdGUubm93KCkgLSBsYXN0VGljaykgLyBsZW47XG4gICAgICAgIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcbiAgICAgICAgdm9sICs9IGRpZmYgKiB0aWNrO1xuXG4gICAgICAgIC8vIFJvdW5kIHRvIHdpdGhpbiAyIGRlY2ltYWwgcG9pbnRzLlxuICAgICAgICB2b2wgPSBNYXRoLnJvdW5kKHZvbCAqIDEwMCkgLyAxMDA7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSB2b2x1bWUgaXMgaW4gdGhlIHJpZ2h0IGJvdW5kcy5cbiAgICAgICAgaWYgKGRpZmYgPCAwKSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5tYXgodG8sIHZvbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5taW4odG8sIHZvbCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGFuZ2UgdGhlIHZvbHVtZS5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh2b2wsIHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwJ3Mgdm9sdW1lLlxuICAgICAgICBpZiAoaXNHcm91cCkge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdGhlIGZhZGUgaXMgY29tcGxldGUsIHN0b3AgaXQgYW5kIGZpcmUgZXZlbnQuXG4gICAgICAgIGlmICgodG8gPCBmcm9tICYmIHZvbCA8PSB0bykgfHwgKHRvID4gZnJvbSAmJiB2b2wgPj0gdG8pKSB7XG4gICAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgICAgc2VsZi52b2x1bWUodG8sIHNvdW5kLl9pZCk7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0sIHN0ZXBMZW4pO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBJbnRlcm5hbCBtZXRob2QgdGhhdCBzdG9wcyB0aGUgY3VycmVudGx5IHBsYXlpbmcgZmFkZSB3aGVuXG4gICAgICogYSBuZXcgZmFkZSBzdGFydHMsIHZvbHVtZSBpcyBjaGFuZ2VkIG9yIHRoZSBzb3VuZCBpcyBzdG9wcGVkLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3N0b3BGYWRlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgc2VsZi52b2x1bWUoc291bmQuX2ZhZGVUbywgaWQpO1xuICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIGlkKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGxvb3AgcGFyYW1ldGVyIG9uIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIGxvb3AoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGxvb3ApIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgZm9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgbG9vcChsb29wLCBpZCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9Cb29sZWFufSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBsb29wIHZhbHVlLlxuICAgICAqL1xuICAgIGxvb3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgbG9vcCwgaWQsIHNvdW5kO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBmb3IgbG9vcCBhbmQgaWQuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSBncm91J3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX2xvb3A7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgICAgc2VsZi5fbG9vcCA9IGxvb3A7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBsb29wIHZhbHVlLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX2xvb3AgOiBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIGxvb3BlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX2xvb3AgPSBsb29wO1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gbG9vcDtcbiAgICAgICAgICAgIGlmIChsb29wKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcDtcblxuICAgICAgICAgICAgICAvLyBJZiBwbGF5aW5nLCByZXN0YXJ0IHBsYXliYWNrIHRvIGVuc3VyZSBsb29waW5nIHVwZGF0ZXMuXG4gICAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRzW2ldKSkge1xuICAgICAgICAgICAgICAgIHNlbGYucGF1c2UoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgICBzZWxmLnBsYXkoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICByYXRlKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShyYXRlKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgcmF0ZShyYXRlLCBpZCkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqL1xuICAgIHJhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgcmF0ZSwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcmF0ZSBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgcmF0ZSB2YWx1ZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSBwbGF5YmFjayByYXRlIG9yIHJldHVybiB0aGUgY3VycmVudCB2YWx1ZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2YgcmF0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcGxheWJhY2sgcmF0ZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAncmF0ZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnJhdGUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgcmF0ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl9yYXRlID0gcmF0ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgLy8gS2VlcCB0cmFjayBvZiBvdXIgcG9zaXRpb24gd2hlbiB0aGUgcmF0ZSBjaGFuZ2VkIGFuZCB1cGRhdGUgdGhlIHBsYXliYWNrXG4gICAgICAgICAgICAvLyBzdGFydCBwb3NpdGlvbiBzbyB3ZSBjYW4gcHJvcGVybHkgYWRqdXN0IHRoZSBzZWVrIHBvc2l0aW9uIGZvciB0aW1lIGVsYXBzZWQuXG4gICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkW2ldKSkge1xuICAgICAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gc2VsZi5fd2ViQXVkaW8gPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIDogc291bmQuX3BsYXlTdGFydDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHNvdW5kLl9yYXRlID0gcmF0ZTtcblxuICAgICAgICAgICAgLy8gQ2hhbmdlIHRoZSBwbGF5YmFjayByYXRlLlxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHJhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wbGF5YmFja1JhdGUgPSByYXRlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXNldCB0aGUgdGltZXJzLlxuICAgICAgICAgICAgdmFyIHNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgdmFyIGR1cmF0aW9uID0gKChzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrO1xuICAgICAgICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcblxuICAgICAgICAgICAgLy8gU3RhcnQgYSBuZXcgZW5kIHRpbWVyIGlmIHNvdW5kIGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRbaV1dIHx8ICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRbaV0pO1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbaWRbaV1dID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3JhdGUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcmF0ZSA6IHNlbGYuX3JhdGU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBzZWVrIHBvc2l0aW9uIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHNlZWsoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKHNlZWspIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgdGhlIGZpcnN0IHNvdW5kIG5vZGUuXG4gICAgICogICBzZWVrKHNlZWssIGlkKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICovXG4gICAgc2VlazogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBzZWVrLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHNlZWsgcG9zaXRpb24uXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlcmUgaXMgbm8gSUQsIGJhaWwgb3V0LlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgcmV0dXJuIDA7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc2VlayB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc2VlaycsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc2Vlay5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgc2VlayA+PSAwKSB7XG4gICAgICAgICAgLy8gUGF1c2UgdGhlIHNvdW5kIGFuZCB1cGRhdGUgcG9zaXRpb24gZm9yIHJlc3RhcnRpbmcgcGxheWJhY2suXG4gICAgICAgICAgdmFyIHBsYXlpbmcgPSBzZWxmLnBsYXlpbmcoaWQpO1xuICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkLCB0cnVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBNb3ZlIHRoZSBwb3NpdGlvbiBvZiB0aGUgdHJhY2sgYW5kIGNhbmNlbCB0aW1lci5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHNlZWsgcG9zaXRpb24gZm9yIEhUTUw1IEF1ZGlvLlxuICAgICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFNlZWsgYW5kIGVtaXQgd2hlbiByZWFkeS5cbiAgICAgICAgICB2YXIgc2Vla0FuZEVtaXQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGlmIHRoZSBzb3VuZCB3YXMgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHNlbGYucGxheShpZCwgdHJ1ZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3NlZWsnLCBpZCk7XG4gICAgICAgICAgfTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBwbGF5IGxvY2sgdG8gYmUgdW5zZXQgYmVmb3JlIGVtaXR0aW5nIChIVE1MNSBBdWRpbykuXG4gICAgICAgICAgaWYgKHBsYXlpbmcgJiYgIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgZW1pdFNlZWsgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgcmVhbFRpbWUgPSBzZWxmLnBsYXlpbmcoaWQpID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSAtIHNvdW5kLl9wbGF5U3RhcnQgOiAwO1xuICAgICAgICAgICAgdmFyIHJhdGVTZWVrID0gc291bmQuX3JhdGVTZWVrID8gc291bmQuX3JhdGVTZWVrIC0gc291bmQuX3NlZWsgOiAwO1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9zZWVrICsgKHJhdGVTZWVrICsgcmVhbFRpbWUgKiBNYXRoLmFicyhzb3VuZC5fcmF0ZSkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX25vZGUuY3VycmVudFRpbWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBpZiBhIHNwZWNpZmljIHNvdW5kIGlzIGN1cnJlbnRseSBwbGF5aW5nIG9yIG5vdCAoaWYgaWQgaXMgcHJvdmlkZWQpLCBvciBjaGVjayBpZiBhdCBsZWFzdCBvbmUgb2YgdGhlIHNvdW5kcyBpbiB0aGUgZ3JvdXAgaXMgcGxheWluZyBvciBub3QuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgdGhlIHdob2xlIHNvdW5kIGdyb3VwIGlzIGNoZWNrZWQuXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn0gVHJ1ZSBpZiBwbGF5aW5nIGFuZCBmYWxzZSBpZiBub3QuXG4gICAgICovXG4gICAgcGxheWluZzogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gQ2hlY2sgdGhlIHBhc3NlZCBzb3VuZCBJRCAoaWYgYW55KS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICdudW1iZXInKSB7XG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/ICFzb3VuZC5fcGF1c2VkIDogZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSwgbG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoZWNrIGlmIGFueSBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IHRoZSBkdXJhdGlvbiBvZiB0aGlzIHNvdW5kLiBQYXNzaW5nIGEgc291bmQgaWQgd2lsbCByZXR1cm4gdGhlIHNwcml0ZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHJldHVybiBmdWxsIHNvdXJjZSBkdXJhdGlvbi5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9IEF1ZGlvIGR1cmF0aW9uIGluIHNlY29uZHMuXG4gICAgICovXG4gICAgZHVyYXRpb246IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZHVyYXRpb24gPSBzZWxmLl9kdXJhdGlvbjtcblxuICAgICAgLy8gSWYgd2UgcGFzcyBhbiBJRCwgZ2V0IHRoZSBzb3VuZCBhbmQgcmV0dXJuIHRoZSBzcHJpdGUgbGVuZ3RoLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBkdXJhdGlvbiA9IHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSAvIDEwMDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBkdXJhdGlvbjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJucyB0aGUgY3VycmVudCBsb2FkZWQgc3RhdGUgb2YgdGhpcyBIb3dsLlxuICAgICAqIEByZXR1cm4ge1N0cmluZ30gJ3VubG9hZGVkJywgJ2xvYWRpbmcnLCAnbG9hZGVkJ1xuICAgICAqL1xuICAgIHN0YXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB0aGlzLl9zdGF0ZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IHRoZSBjdXJyZW50IEhvd2wgb2JqZWN0LlxuICAgICAqIFRoaXMgd2lsbCBpbW1lZGlhdGVseSBzdG9wIGFsbCBzb3VuZCBpbnN0YW5jZXMgYXR0YWNoZWQgdG8gdGhpcyBncm91cC5cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTdG9wIHBsYXlpbmcgYW55IGFjdGl2ZSBzb3VuZHMuXG4gICAgICB2YXIgc291bmRzID0gc2VsZi5fc291bmRzO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPHNvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBTdG9wIHRoZSBzb3VuZCBpZiBpdCBpcyBjdXJyZW50bHkgcGxheWluZy5cbiAgICAgICAgaWYgKCFzb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHNlbGYuc3RvcChzb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlbW92ZSB0aGUgc291cmNlIG9yIGRpc2Nvbm5lY3QuXG4gICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBTZXQgdGhlIHNvdXJjZSB0byAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmRzW2ldLl9ub2RlKTtcblxuICAgICAgICAgIC8vIFJlbW92ZSBhbnkgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNvdW5kc1tpXS5fZXJyb3JGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzb3VuZHNbaV0uX2xvYWRGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNvdW5kc1tpXS5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAgIC8vIFJlbGVhc2UgdGhlIEF1ZGlvIG9iamVjdCBiYWNrIHRvIHRoZSBwb29sLlxuICAgICAgICAgIEhvd2xlci5fcmVsZWFzZUh0bWw1QXVkaW8oc291bmRzW2ldLl9ub2RlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEVtcHR5IG91dCBhbGwgb2YgdGhlIG5vZGVzLlxuICAgICAgICBkZWxldGUgc291bmRzW2ldLl9ub2RlO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSBhbGwgdGltZXJzIGFyZSBjbGVhcmVkIG91dC5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZHNbaV0uX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIHRoZSByZWZlcmVuY2VzIGluIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgIHZhciBpbmRleCA9IEhvd2xlci5faG93bHMuaW5kZXhPZihzZWxmKTtcbiAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgIEhvd2xlci5faG93bHMuc3BsaWNlKGluZGV4LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVsZXRlIHRoaXMgc291bmQgZnJvbSB0aGUgY2FjaGUgKGlmIG5vIG90aGVyIEhvd2wgaXMgdXNpbmcgaXQpLlxuICAgICAgdmFyIHJlbUNhY2hlID0gdHJ1ZTtcbiAgICAgIGZvciAoaT0wOyBpPEhvd2xlci5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKEhvd2xlci5faG93bHNbaV0uX3NyYyA9PT0gc2VsZi5fc3JjIHx8IHNlbGYuX3NyYy5pbmRleE9mKEhvd2xlci5faG93bHNbaV0uX3NyYykgPj0gMCkge1xuICAgICAgICAgIHJlbUNhY2hlID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNhY2hlICYmIHJlbUNhY2hlKSB7XG4gICAgICAgIGRlbGV0ZSBjYWNoZVtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciBnbG9iYWwgZXJyb3JzLlxuICAgICAgSG93bGVyLm5vQXVkaW8gPSBmYWxzZTtcblxuICAgICAgLy8gQ2xlYXIgb3V0IGBzZWxmYC5cbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZiA9IG51bGw7XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBvbmNlICAoSU5URVJOQUwpIE1hcmtzIGV2ZW50IHRvIGZpcmUgb25seSBvbmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb246IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQsIG9uY2UpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKG9uY2UgPyB7aWQ6IGlkLCBmbjogZm4sIG9uY2U6IG9uY2V9IDoge2lkOiBpZCwgZm46IGZufSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZW1vdmUgYSBjdXN0b20gZXZlbnQuIENhbGwgd2l0aG91dCBwYXJhbWV0ZXJzIHRvIHJlbW92ZSBhbGwgZXZlbnRzLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byByZW1vdmUuIExlYXZlIGVtcHR5IHRvIHJlbW92ZSBhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSByZW1vdmUgZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb2ZmOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gQWxsb3cgcGFzc2luZyBqdXN0IGFuIGV2ZW50IGFuZCBJRC5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gZm47XG4gICAgICAgIGZuID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKGZuIHx8IGlkKSB7XG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgcmVtb3ZlIHRoZSBwYXNzZWQgZnVuY3Rpb24uXG4gICAgICAgIGZvciAoaT0wOyBpPGV2ZW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIHZhciBpc0lkID0gKGlkID09PSBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIGlmIChmbiA9PT0gZXZlbnRzW2ldLmZuICYmIGlzSWQgfHwgIWZuICYmIGlzSWQpIHtcbiAgICAgICAgICAgIGV2ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXZlbnQpIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgdGhpcyB0eXBlLlxuICAgICAgICBzZWxmWydfb24nICsgZXZlbnRdID0gW107XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiBldmVyeSB0eXBlLlxuICAgICAgICB2YXIga2V5cyA9IE9iamVjdC5rZXlzKHNlbGYpO1xuICAgICAgICBmb3IgKGk9MDsgaTxrZXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKChrZXlzW2ldLmluZGV4T2YoJ19vbicpID09PSAwKSAmJiBBcnJheS5pc0FycmF5KHNlbGZba2V5c1tpXV0pKSB7XG4gICAgICAgICAgICBzZWxmW2tleXNbaV1dID0gW107XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQgYW5kIHJlbW92ZSBpdCBvbmNlIGZpcmVkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uY2U6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5vbihldmVudCwgZm4sIGlkLCAxKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEVtaXQgYWxsIGV2ZW50cyBvZiBhIHNwZWNpZmljIHR5cGUgYW5kIHBhc3MgdGhlIHNvdW5kIGlkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFNvdW5kIElELlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbXNnICAgTWVzc2FnZSB0byBnbyB3aXRoIGV2ZW50LlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VtaXQ6IGZ1bmN0aW9uKGV2ZW50LCBpZCwgbXNnKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCBmaXJlIGFsbCBmdW5jdGlvbnMuXG4gICAgICBmb3IgKHZhciBpPWV2ZW50cy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIC8vIE9ubHkgZmlyZSB0aGUgbGlzdGVuZXIgaWYgdGhlIGNvcnJlY3QgSUQgaXMgdXNlZC5cbiAgICAgICAgaWYgKCFldmVudHNbaV0uaWQgfHwgZXZlbnRzW2ldLmlkID09PSBpZCB8fCBldmVudCA9PT0gJ2xvYWQnKSB7XG4gICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbihmbikge1xuICAgICAgICAgICAgZm4uY2FsbCh0aGlzLCBpZCwgbXNnKTtcbiAgICAgICAgICB9LmJpbmQoc2VsZiwgZXZlbnRzW2ldLmZuKSwgMCk7XG5cbiAgICAgICAgICAvLyBJZiB0aGlzIGV2ZW50IHdhcyBzZXR1cCB3aXRoIGBvbmNlYCwgcmVtb3ZlIGl0LlxuICAgICAgICAgIGlmIChldmVudHNbaV0ub25jZSkge1xuICAgICAgICAgICAgc2VsZi5vZmYoZXZlbnQsIGV2ZW50c1tpXS5mbiwgZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGFzcyB0aGUgZXZlbnQgdHlwZSBpbnRvIGxvYWQgcXVldWUgc28gdGhhdCBpdCBjYW4gY29udGludWUgc3RlcHBpbmcuXG4gICAgICBzZWxmLl9sb2FkUXVldWUoZXZlbnQpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUXVldWUgb2YgYWN0aW9ucyBpbml0aWF0ZWQgYmVmb3JlIHRoZSBzb3VuZCBoYXMgbG9hZGVkLlxuICAgICAqIFRoZXNlIHdpbGwgYmUgY2FsbGVkIGluIHNlcXVlbmNlLCB3aXRoIHRoZSBuZXh0IG9ubHkgZmlyaW5nXG4gICAgICogYWZ0ZXIgdGhlIHByZXZpb3VzIGhhcyBmaW5pc2hlZCBleGVjdXRpbmcgKGV2ZW4gaWYgYXN5bmMgbGlrZSBwbGF5KS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9sb2FkUXVldWU6IGZ1bmN0aW9uKGV2ZW50KSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9xdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgIHZhciB0YXNrID0gc2VsZi5fcXVldWVbMF07XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoaXMgdGFzayBpZiBhIG1hdGNoaW5nIGV2ZW50IHdhcyBwYXNzZWQuXG4gICAgICAgIGlmICh0YXNrLmV2ZW50ID09PSBldmVudCkge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHRhc2sgaWYgbm8gZXZlbnQgdHlwZSBpcyBwYXNzZWQuXG4gICAgICAgIGlmICghZXZlbnQpIHtcbiAgICAgICAgICB0YXNrLmFjdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGaXJlZCB3aGVuIHBsYXliYWNrIGVuZHMgYXQgdGhlIGVuZCBvZiB0aGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VuZGVkOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGU7XG5cbiAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBJRSBhbmQgdGhlcmUgd2FzIG5ldHdvcmsgbGF0ZW5jeSB3ZSBtYXkgYmUgY2xpcHBpbmdcbiAgICAgIC8vIGF1ZGlvIGJlZm9yZSBpdCBjb21wbGV0ZXMgcGxheWluZy4gTGV0cyBjaGVjayB0aGUgbm9kZSB0byBtYWtlIHN1cmUgaXRcbiAgICAgIC8vIGJlbGlldmVzIGl0IGhhcyBjb21wbGV0ZWQsIGJlZm9yZSBlbmRpbmcgdGhlIHBsYXliYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUucGF1c2VkICYmICFzb3VuZC5fbm9kZS5lbmRlZCAmJiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA8IHNvdW5kLl9zdG9wKSB7XG4gICAgICAgIHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIDEwMCk7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBTaG91bGQgdGhpcyBzb3VuZCBsb29wP1xuICAgICAgdmFyIGxvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG5cbiAgICAgIC8vIEZpcmUgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgc2VsZi5fZW1pdCgnZW5kJywgc291bmQuX2lkKTtcblxuICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgZm9yIEhUTUw1IEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXN0YXJ0IHRoaXMgdGltZXIgaWYgb24gYSBXZWIgQXVkaW8gbG9vcC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICB2YXIgdGltZW91dCA9ICgoc291bmQuX3N0b3AgLSBzb3VuZC5fc3RhcnQpICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hcmsgdGhlIG5vZGUgYXMgcGF1c2VkLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG5cbiAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcblxuICAgICAgICAvLyBBdHRlbXB0IHRvIGF1dG8tc3VzcGVuZCBBdWRpb0NvbnRleHQgaWYgbm8gc291bmRzIGFyZSBzdGlsbCBwbGF5aW5nLlxuICAgICAgICBIb3dsZXIuX2F1dG9TdXNwZW5kKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFdoZW4gdXNpbmcgYSBzcHJpdGUsIGVuZCB0aGUgdHJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2xlYXIgdGhlIGVuZCB0aW1lciBmb3IgYSBzb3VuZCBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhclRpbWVyOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkXSkge1xuICAgICAgICAvLyBDbGVhciB0aGUgdGltZW91dCBvciByZW1vdmUgdGhlIGVuZGVkIGxpc3RlbmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuX2VuZFRpbWVyc1tpZF0gIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fZW5kVGltZXJzW2lkXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW2lkXSwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGRlbGV0ZSBzZWxmLl9lbmRUaW1lcnNbaWRdO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIHRoZSBzb3VuZCBpZGVudGlmaWVkIGJ5IHRoaXMgSUQsIG9yIHJldHVybiBudWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgU291bmQgSURcbiAgICAgKiBAcmV0dXJuIHtPYmplY3R9ICAgIFNvdW5kIG9iamVjdCBvciBudWxsLlxuICAgICAqL1xuICAgIF9zb3VuZEJ5SWQ6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBmaW5kIHRoZSBvbmUgd2l0aCB0aGlzIElELlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaWQgPT09IHNlbGYuX3NvdW5kc1tpXS5faWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gaW5hY3RpdmUgc291bmQgZnJvbSB0aGUgcG9vbCBvciBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfSBTb3VuZCBwbGF5YmFjayBvYmplY3QuXG4gICAgICovXG4gICAgX2luYWN0aXZlU291bmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBzZWxmLl9kcmFpbigpO1xuXG4gICAgICAvLyBGaW5kIHRoZSBmaXJzdCBpbmFjdGl2ZSBub2RlIHRvIHJlY3ljbGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXS5yZXNldCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGluYWN0aXZlIG5vZGUgd2FzIGZvdW5kLCBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAgcmV0dXJuIG5ldyBTb3VuZChzZWxmKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRHJhaW4gZXhjZXNzIGluYWN0aXZlIHNvdW5kcyBmcm9tIHRoZSBwb29sLlxuICAgICAqL1xuICAgIF9kcmFpbjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgbGltaXQgPSBzZWxmLl9wb29sO1xuICAgICAgdmFyIGNudCA9IDA7XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIElmIHRoZXJlIGFyZSBsZXNzIHNvdW5kcyB0aGFuIHRoZSBtYXggcG9vbCBzaXplLCB3ZSBhcmUgZG9uZS5cbiAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoIDwgbGltaXQpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDb3VudCB0aGUgbnVtYmVyIG9mIGluYWN0aXZlIHNvdW5kcy5cbiAgICAgIGZvciAoaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIGNudCsrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBleGNlc3MgaW5hY3RpdmUgc291bmRzLCBnb2luZyBpbiByZXZlcnNlIG9yZGVyLlxuICAgICAgZm9yIChpPXNlbGYuX3NvdW5kcy5sZW5ndGggLSAxOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgaWYgKGNudCA8PSBsaW1pdCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgYXVkaW8gc291cmNlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzZWxmLl9zb3VuZHNbaV0uX25vZGUpIHtcbiAgICAgICAgICAgIHNlbGYuX3NvdW5kc1tpXS5fbm9kZS5kaXNjb25uZWN0KDApO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFJlbW92ZSBzb3VuZHMgdW50aWwgd2UgaGF2ZSB0aGUgcG9vbCBzaXplLlxuICAgICAgICAgIHNlbGYuX3NvdW5kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY250LS07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFsbCBJRCdzIGZyb20gdGhlIHNvdW5kcyBwb29sLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgT25seSByZXR1cm4gb25lIElEIGlmIG9uZSBpcyBwYXNzZWQuXG4gICAgICogQHJldHVybiB7QXJyYXl9ICAgIEFycmF5IG9mIElEcy5cbiAgICAgKi9cbiAgICBfZ2V0U291bmRJZHM6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHZhciBpZHMgPSBbXTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlkcy5wdXNoKHNlbGYuX3NvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGlkcztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBbaWRdO1xuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBzb3VuZCBiYWNrIGludG8gdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3JlZnJlc2hCdWZmZXI6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBidWZmZXIgc291cmNlIGZvciBwbGF5YmFjay5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSA9IEhvd2xlci5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gY2FjaGVbc2VsZi5fc3JjXTtcblxuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgY29ycmVjdCBub2RlLlxuICAgICAgaWYgKHNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX3Bhbm5lcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fbm9kZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIGxvb3BpbmcgYW5kIHBsYXliYWNrIHJhdGUuXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IHNvdW5kLl9sb29wO1xuICAgICAgaWYgKHNvdW5kLl9sb29wKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcCB8fCAwO1xuICAgICAgfVxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQcmV2ZW50IG1lbW9yeSBsZWFrcyBieSBjbGVhbmluZyB1cCB0aGUgYnVmZmVyIHNvdXJjZSBhZnRlciBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgU291bmQncyBhdWRpbyBub2RlIGNvbnRhaW5pbmcgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYW5CdWZmZXI6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpc0lPUyA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnZlbmRvci5pbmRleE9mKCdBcHBsZScpID49IDA7XG5cbiAgICAgIGlmICghbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmIChIb3dsZXIuX3NjcmF0Y2hCdWZmZXIgJiYgbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2Uub25lbmRlZCA9IG51bGw7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIGlmIChpc0lPUykge1xuICAgICAgICAgIHRyeSB7IG5vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IEhvd2xlci5fc2NyYXRjaEJ1ZmZlcjsgfSBjYXRjaChlKSB7fVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmJ1ZmZlclNvdXJjZSA9IG51bGw7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXQgdGhlIHNvdXJjZSB0byBhIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIEF1ZGlvIG5vZGUgdG8gY2xlYXIuXG4gICAgICovXG4gICAgX2NsZWFyU291bmQ6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBjaGVja0lFID0gL01TSUUgfFRyaWRlbnRcXC8vLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50KTtcbiAgICAgIGlmICghY2hlY2tJRSkge1xuICAgICAgICBub2RlLnNyYyA9ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQSc7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogU2V0dXAgdGhlIHNvdW5kIG9iamVjdCwgd2hpY2ggZWFjaCBub2RlIGF0dGFjaGVkIHRvIGEgSG93bCBncm91cCBpcyBjb250YWluZWQgaW4uXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBob3dsIFRoZSBIb3dsIHBhcmVudCBncm91cC5cbiAgICovXG4gIHZhciBTb3VuZCA9IGZ1bmN0aW9uKGhvd2wpIHtcbiAgICB0aGlzLl9wYXJlbnQgPSBob3dsO1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBTb3VuZC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBTb3VuZCBvYmplY3QuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZGVmYXVsdCBwYXJhbWV0ZXJzLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIHVuaXF1ZSBJRCBmb3IgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIC8vIEFkZCBpdHNlbGYgdG8gdGhlIHBhcmVudCdzIHBvb2wuXG4gICAgICBwYXJlbnQuX3NvdW5kcy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBDcmVhdGUgdGhlIG5ldyBub2RlLlxuICAgICAgc2VsZi5jcmVhdGUoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENyZWF0ZSBhbmQgc2V0dXAgYSBuZXcgc291bmQgb2JqZWN0LCB3aGV0aGVyIEhUTUw1IEF1ZGlvIG9yIFdlYiBBdWRpby5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBjcmVhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcbiAgICAgIHZhciB2b2x1bWUgPSAoSG93bGVyLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBzZWxmLl9wYXJlbnQuX211dGVkKSA/IDAgOiBzZWxmLl92b2x1bWU7XG5cbiAgICAgIGlmIChwYXJlbnQuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIENyZWF0ZSB0aGUgZ2FpbiBub2RlIGZvciBjb250cm9sbGluZyB2b2x1bWUgKHRoZSBzb3VyY2Ugd2lsbCBjb25uZWN0IHRvIHRoaXMpLlxuICAgICAgICBzZWxmLl9ub2RlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzZWxmLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc2VsZi5fbm9kZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLl9ub2RlLmNvbm5lY3QoSG93bGVyLm1hc3RlckdhaW4pO1xuICAgICAgfSBlbHNlIGlmICghSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgLy8gR2V0IGFuIHVubG9ja2VkIEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLlxuICAgICAgICBzZWxmLl9ub2RlID0gSG93bGVyLl9vYnRhaW5IdG1sNUF1ZGlvKCk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciBlcnJvcnMgKGh0dHA6Ly9kZXYudzMub3JnL2h0bWw1L3NwZWMtYXV0aG9yLXZpZXcvc3BlYy5odG1sI21lZGlhZXJyb3IpLlxuICAgICAgICBzZWxmLl9lcnJvckZuID0gc2VsZi5fZXJyb3JMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgJ2NhbnBsYXl0aHJvdWdoJyBldmVudCB0byBsZXQgdXMga25vdyB0aGUgc291bmQgaXMgcmVhZHkuXG4gICAgICAgIHNlbGYuX2xvYWRGbiA9IHNlbGYuX2xvYWRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgdGhlICdlbmRlZCcgZXZlbnQgb24gdGhlIHNvdW5kIHRvIGFjY291bnQgZm9yIGVkZ2UtY2FzZSB3aGVyZVxuICAgICAgICAvLyBhIGZpbml0ZSBzb3VuZCBoYXMgYSBkdXJhdGlvbiBvZiBJbmZpbml0eS5cbiAgICAgICAgc2VsZi5fZW5kRm4gPSBzZWxmLl9lbmRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBTZXR1cCB0aGUgbmV3IGF1ZGlvIG5vZGUuXG4gICAgICAgIHNlbGYuX25vZGUuc3JjID0gcGFyZW50Ll9zcmM7XG4gICAgICAgIHNlbGYuX25vZGUucHJlbG9hZCA9IHBhcmVudC5fcHJlbG9hZCA9PT0gdHJ1ZSA/ICdhdXRvJyA6IHBhcmVudC5fcHJlbG9hZDtcbiAgICAgICAgc2VsZi5fbm9kZS52b2x1bWUgPSB2b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG5cbiAgICAgICAgLy8gQmVnaW4gbG9hZGluZyB0aGUgc291cmNlLlxuICAgICAgICBzZWxmLl9ub2RlLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlc2V0IHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQgdG8gdGhlIG9yaWdpbmFsIHN0YXRlIChmb3IgcmVjeWNsZSkuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgcmVzZXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIG9mIHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9yYXRlU2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgbmV3IElEIHNvIHRoYXQgaXQgaXNuJ3QgY29uZnVzZWQgd2l0aCB0aGUgcHJldmlvdXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZXJyb3IgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2Vycm9yTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBGaXJlIGFuIGVycm9yIGV2ZW50IGFuZCBwYXNzIGJhY2sgdGhlIGNvZGUuXG4gICAgICBzZWxmLl9wYXJlbnQuX2VtaXQoJ2xvYWRlcnJvcicsIHNlbGYuX2lkLCBzZWxmLl9ub2RlLmVycm9yID8gc2VsZi5fbm9kZS5lcnJvci5jb2RlIDogMCk7XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGNhbnBsYXl0aHJvdWdoIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9sb2FkTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgICAgaWYgKE9iamVjdC5rZXlzKHBhcmVudC5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgICAgcGFyZW50Ll9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBhcmVudC5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIHBhcmVudC5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgcGFyZW50Ll9lbWl0KCdsb2FkJyk7XG4gICAgICAgIHBhcmVudC5fbG9hZFF1ZXVlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVuZGVkIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lbmRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBPbmx5IGhhbmRsZSB0aGUgYGVuZGVkYGAgZXZlbnQgaWYgdGhlIGR1cmF0aW9uIGlzIEluZmluaXR5LlxuICAgICAgaWYgKHBhcmVudC5fZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyZW50IGR1cmF0aW9uIHRvIG1hdGNoIHRoZSByZWFsIGF1ZGlvIGR1cmF0aW9uLlxuICAgICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBzcHJpdGUgdGhhdCBjb3JyZXNwb25kcyB0byB0aGUgcmVhbCBkdXJhdGlvbi5cbiAgICAgICAgaWYgKHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICBwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPSBwYXJlbnQuX2R1cmF0aW9uICogMTAwMDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgcmVndWxhciBlbmRlZCBtZXRob2QuXG4gICAgICAgIHBhcmVudC5fZW5kZWQoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lciBzaW5jZSB0aGUgZHVyYXRpb24gaXMgbm93IGNvcnJlY3QuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIHZhciBjYWNoZSA9IHt9O1xuXG4gIC8qKlxuICAgKiBCdWZmZXIgYSBzb3VuZCBmcm9tIFVSTCwgRGF0YSBVUkkgb3IgY2FjaGUgYW5kIGRlY29kZSB0byBhdWRpbyBzb3VyY2UgKFdlYiBBdWRpbyBBUEkpLlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqL1xuICB2YXIgbG9hZEJ1ZmZlciA9IGZ1bmN0aW9uKHNlbGYpIHtcbiAgICB2YXIgdXJsID0gc2VsZi5fc3JjO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhlIGJ1ZmZlciBoYXMgYWxyZWFkeSBiZWVuIGNhY2hlZCBhbmQgdXNlIGl0IGluc3RlYWQuXG4gICAgaWYgKGNhY2hlW3VybF0pIHtcbiAgICAgIC8vIFNldCB0aGUgZHVyYXRpb24gZnJvbSB0aGUgY2FjaGUuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGNhY2hlW3VybF0uZHVyYXRpb247XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdW5kIGludG8gdGhpcyBIb3dsLlxuICAgICAgbG9hZFNvdW5kKHNlbGYpO1xuXG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKC9eZGF0YTpbXjtdKztiYXNlNjQsLy50ZXN0KHVybCkpIHtcbiAgICAgIC8vIERlY29kZSB0aGUgYmFzZTY0IGRhdGEgVVJJIHdpdGhvdXQgWEhSLCBzaW5jZSBzb21lIGJyb3dzZXJzIGRvbid0IHN1cHBvcnQgaXQuXG4gICAgICB2YXIgZGF0YSA9IGF0b2IodXJsLnNwbGl0KCcsJylbMV0pO1xuICAgICAgdmFyIGRhdGFWaWV3ID0gbmV3IFVpbnQ4QXJyYXkoZGF0YS5sZW5ndGgpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGRhdGEubGVuZ3RoOyArK2kpIHtcbiAgICAgICAgZGF0YVZpZXdbaV0gPSBkYXRhLmNoYXJDb2RlQXQoaSk7XG4gICAgICB9XG5cbiAgICAgIGRlY29kZUF1ZGlvRGF0YShkYXRhVmlldy5idWZmZXIsIHNlbGYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb2FkIHRoZSBidWZmZXIgZnJvbSB0aGUgVVJMLlxuICAgICAgdmFyIHhociA9IG5ldyBYTUxIdHRwUmVxdWVzdCgpO1xuICAgICAgeGhyLm9wZW4oc2VsZi5feGhyLm1ldGhvZCwgdXJsLCB0cnVlKTtcbiAgICAgIHhoci53aXRoQ3JlZGVudGlhbHMgPSBzZWxmLl94aHIud2l0aENyZWRlbnRpYWxzO1xuICAgICAgeGhyLnJlc3BvbnNlVHlwZSA9ICdhcnJheWJ1ZmZlcic7XG5cbiAgICAgIC8vIEFwcGx5IGFueSBjdXN0b20gaGVhZGVycyB0byB0aGUgcmVxdWVzdC5cbiAgICAgIGlmIChzZWxmLl94aHIuaGVhZGVycykge1xuICAgICAgICBPYmplY3Qua2V5cyhzZWxmLl94aHIuaGVhZGVycykuZm9yRWFjaChmdW5jdGlvbihrZXkpIHtcbiAgICAgICAgICB4aHIuc2V0UmVxdWVzdEhlYWRlcihrZXksIHNlbGYuX3hoci5oZWFkZXJzW2tleV0pO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgeGhyLm9ubG9hZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBNYWtlIHN1cmUgd2UgZ2V0IGEgc3VjY2Vzc2Z1bCByZXNwb25zZSBiYWNrLlxuICAgICAgICB2YXIgY29kZSA9ICh4aHIuc3RhdHVzICsgJycpWzBdO1xuICAgICAgICBpZiAoY29kZSAhPT0gJzAnICYmIGNvZGUgIT09ICcyJyAmJiBjb2RlICE9PSAnMycpIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRmFpbGVkIGxvYWRpbmcgYXVkaW8gZmlsZSB3aXRoIHN0YXR1czogJyArIHhoci5zdGF0dXMgKyAnLicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGRlY29kZUF1ZGlvRGF0YSh4aHIucmVzcG9uc2UsIHNlbGYpO1xuICAgICAgfTtcbiAgICAgIHhoci5vbmVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIElmIHRoZXJlIGlzIGFuIGVycm9yLCBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgICAgIGRlbGV0ZSBjYWNoZVt1cmxdO1xuICAgICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc2FmZVhoclNlbmQoeGhyKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNlbmQgdGhlIFhIUiByZXF1ZXN0IHdyYXBwZWQgaW4gYSB0cnkvY2F0Y2guXG4gICAqIEBwYXJhbSAge09iamVjdH0geGhyIFhIUiB0byBzZW5kLlxuICAgKi9cbiAgdmFyIHNhZmVYaHJTZW5kID0gZnVuY3Rpb24oeGhyKSB7XG4gICAgdHJ5IHtcbiAgICAgIHhoci5zZW5kKCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgeGhyLm9uZXJyb3IoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIERlY29kZSBhdWRpbyBkYXRhIGZyb20gYW4gYXJyYXkgYnVmZmVyLlxuICAgKiBAcGFyYW0gIHtBcnJheUJ1ZmZlcn0gYXJyYXlidWZmZXIgVGhlIGF1ZGlvIGRhdGEuXG4gICAqIEBwYXJhbSAge0hvd2x9ICAgICAgICBzZWxmXG4gICAqL1xuICB2YXIgZGVjb2RlQXVkaW9EYXRhID0gZnVuY3Rpb24oYXJyYXlidWZmZXIsIHNlbGYpIHtcbiAgICAvLyBGaXJlIGEgbG9hZCBlcnJvciBpZiBzb21ldGhpbmcgYnJva2UuXG4gICAgdmFyIGVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRGVjb2RpbmcgYXVkaW8gZGF0YSBmYWlsZWQuJyk7XG4gICAgfTtcblxuICAgIC8vIExvYWQgdGhlIHNvdW5kIG9uIHN1Y2Nlc3MuXG4gICAgdmFyIHN1Y2Nlc3MgPSBmdW5jdGlvbihidWZmZXIpIHtcbiAgICAgIGlmIChidWZmZXIgJiYgc2VsZi5fc291bmRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY2FjaGVbc2VsZi5fc3JjXSA9IGJ1ZmZlcjtcbiAgICAgICAgbG9hZFNvdW5kKHNlbGYsIGJ1ZmZlcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlcnJvcigpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBEZWNvZGUgdGhlIGJ1ZmZlciBpbnRvIGFuIGF1ZGlvIHNvdXJjZS5cbiAgICBpZiAodHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhLmxlbmd0aCA9PT0gMSkge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIpLnRoZW4oc3VjY2VzcykuY2F0Y2goZXJyb3IpO1xuICAgIH0gZWxzZSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlciwgc3VjY2VzcywgZXJyb3IpO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBTb3VuZCBpcyBub3cgbG9hZGVkLCBzbyBmaW5pc2ggc2V0dGluZyBldmVyeXRoaW5nIHVwIGFuZCBmaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICogQHBhcmFtICB7T2JqZWN0fSBidWZmZXIgVGhlIGRlY29kZWQgYnVmZmVyIHNvdW5kIHNvdXJjZS5cbiAgICovXG4gIHZhciBsb2FkU291bmQgPSBmdW5jdGlvbihzZWxmLCBidWZmZXIpIHtcbiAgICAvLyBTZXQgdGhlIGR1cmF0aW9uLlxuICAgIGlmIChidWZmZXIgJiYgIXNlbGYuX2R1cmF0aW9uKSB7XG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGJ1ZmZlci5kdXJhdGlvbjtcbiAgICB9XG5cbiAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgaWYgKE9iamVjdC5rZXlzKHNlbGYuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICBzZWxmLl9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgc2VsZi5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgfVxuXG4gICAgLy8gRmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkJyk7XG4gICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBhdWRpbyBjb250ZXh0IHdoZW4gYXZhaWxhYmxlLCBvciBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8gbW9kZS5cbiAgICovXG4gIHZhciBzZXR1cEF1ZGlvQ29udGV4dCA9IGZ1bmN0aW9uKCkge1xuICAgIC8vIElmIHdlIGhhdmUgYWxyZWFkeSBkZXRlY3RlZCB0aGF0IFdlYiBBdWRpbyBpc24ndCBzdXBwb3J0ZWQsIGRvbid0IHJ1biB0aGlzIHN0ZXAgYWdhaW4uXG4gICAgaWYgKCFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8gYW5kIHNldHVwIHRoZSBBdWRpb0NvbnRleHQgaWYgd2UgYXJlLlxuICAgIHRyeSB7XG4gICAgICBpZiAodHlwZW9mIEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHdlYmtpdEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyB3ZWJraXRBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBjYXRjaChlKSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBhdWRpbyBjb250ZXh0IGNyZWF0aW9uIHN0aWxsIGZhaWxlZCwgc2V0IHVzaW5nIHdlYiBhdWRpbyB0byBmYWxzZS5cbiAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYSB3ZWJ2aWV3IGlzIGJlaW5nIHVzZWQgb24gaU9TOCBvciBlYXJsaWVyIChyYXRoZXIgdGhhbiB0aGUgYnJvd3NlcikuXG4gICAgLy8gSWYgaXQgaXMsIGRpc2FibGUgV2ViIEF1ZGlvIGFzIGl0IGNhdXNlcyBjcmFzaGluZy5cbiAgICB2YXIgaU9TID0gKC9pUChob25lfG9kfGFkKS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5wbGF0Zm9ybSkpO1xuICAgIHZhciBhcHBWZXJzaW9uID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IuYXBwVmVyc2lvbi5tYXRjaCgvT1MgKFxcZCspXyhcXGQrKV8/KFxcZCspPy8pO1xuICAgIHZhciB2ZXJzaW9uID0gYXBwVmVyc2lvbiA/IHBhcnNlSW50KGFwcFZlcnNpb25bMV0sIDEwKSA6IG51bGw7XG4gICAgaWYgKGlPUyAmJiB2ZXJzaW9uICYmIHZlcnNpb24gPCA5KSB7XG4gICAgICB2YXIgc2FmYXJpID0gL3NhZmFyaS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQudG9Mb3dlckNhc2UoKSk7XG4gICAgICBpZiAoSG93bGVyLl9uYXZpZ2F0b3IgJiYgIXNhZmFyaSkge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSBhbmQgZXhwb3NlIHRoZSBtYXN0ZXIgR2Fpbk5vZGUgd2hlbiB1c2luZyBXZWIgQXVkaW8gKHVzZWZ1bCBmb3IgcGx1Z2lucyBvciBhZHZhbmNlZCB1c2FnZSkuXG4gICAgaWYgKEhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICBIb3dsZXIubWFzdGVyR2FpbiA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoSG93bGVyLl9tdXRlZCA/IDAgOiBIb3dsZXIuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5jb25uZWN0KEhvd2xlci5jdHguZGVzdGluYXRpb24pO1xuICAgIH1cblxuICAgIC8vIFJlLXJ1biB0aGUgc2V0dXAgb24gSG93bGVyLlxuICAgIEhvd2xlci5fc2V0dXAoKTtcbiAgfTtcblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQU1EIChBc3luY2hyb25vdXMgTW9kdWxlIERlZmluaXRpb24pIGxpYnJhcmllcyBzdWNoIGFzIHJlcXVpcmUuanMuXG4gIGlmICh0eXBlb2YgZGVmaW5lID09PSAnZnVuY3Rpb24nICYmIGRlZmluZS5hbWQpIHtcbiAgICBkZWZpbmUoW10sIGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgSG93bGVyOiBIb3dsZXIsXG4gICAgICAgIEhvd2w6IEhvd2xcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQ29tbW9uSlMgbGlicmFyaWVzIHN1Y2ggYXMgYnJvd3NlcmlmeS5cbiAgaWYgKHR5cGVvZiBleHBvcnRzICE9PSAndW5kZWZpbmVkJykge1xuICAgIGV4cG9ydHMuSG93bGVyID0gSG93bGVyO1xuICAgIGV4cG9ydHMuSG93bCA9IEhvd2w7XG4gIH1cblxuICAvLyBBZGQgdG8gZ2xvYmFsIGluIE5vZGUuanMgKGZvciB0ZXN0aW5nLCBldGMpLlxuICBpZiAodHlwZW9mIGdsb2JhbCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBnbG9iYWwuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIGdsb2JhbC5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZ2xvYmFsLkhvd2wgPSBIb3dsO1xuICAgIGdsb2JhbC5Tb3VuZCA9IFNvdW5kO1xuICB9IGVsc2UgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnKSB7ICAvLyBEZWZpbmUgZ2xvYmFsbHkgaW4gY2FzZSBBTUQgaXMgbm90IGF2YWlsYWJsZSBvciB1bnVzZWQuXG4gICAgd2luZG93Lkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICB3aW5kb3cuSG93bGVyID0gSG93bGVyO1xuICAgIHdpbmRvdy5Ib3dsID0gSG93bDtcbiAgICB3aW5kb3cuU291bmQgPSBTb3VuZDtcbiAgfVxufSkoKTtcblxuXG4vKiFcbiAqICBTcGF0aWFsIFBsdWdpbiAtIEFkZHMgc3VwcG9ydCBmb3Igc3RlcmVvIGFuZCAzRCBhdWRpbyB3aGVyZSBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkLlxuICogIFxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLy8gU2V0dXAgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9wb3MgPSBbMCwgMCwgMF07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX29yaWVudGF0aW9uID0gWzAsIDAsIC0xLCAwLCAxLCAwXTtcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEhlbHBlciBtZXRob2QgdG8gdXBkYXRlIHRoZSBzdGVyZW8gcGFubmluZyBwb3NpdGlvbiBvZiBhbGwgY3VycmVudCBIb3dscy5cbiAgICogRnV0dXJlIEhvd2xzIHdpbGwgbm90IHVzZSB0aGlzIHZhbHVlIHVubGVzcyBleHBsaWNpdGx5IHNldC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHJldHVybiB7SG93bGVyL051bWJlcn0gICAgIFNlbGYgb3IgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHVwZGF0ZSB0aGVpciBzdGVyZW8gcGFubmluZy5cbiAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgIHNlbGYuX2hvd2xzW2ldLnN0ZXJlbyhwYW4pO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIgaW4gM0QgY2FydGVzaWFuIHNwYWNlLiBTb3VuZHMgdXNpbmdcbiAgICogM0QgcG9zaXRpb24gd2lsbCBiZSByZWxhdGl2ZSB0byB0aGUgbGlzdGVuZXIncyBwb3NpdGlvbi5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4IFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5IFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6IFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgIFNlbGYgb3IgY3VycmVudCBsaXN0ZW5lciBwb3NpdGlvbi5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMl0gOiB6O1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWS5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblouc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldFBvc2l0aW9uKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gc3BhY2UuXG4gICAqIEEgZnJvbnQgYW5kIHVwIHZlY3RvciBtdXN0IGJlIHByb3ZpZGVkLiBUaGUgZnJvbnQgaXMgdGhlIGRpcmVjdGlvbiB0aGVcbiAgICogZmFjZSBvZiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcsIGFuZCB1cCBpcyB0aGUgZGlyZWN0aW9uIHRoZSB0b3Agb2YgdGhlXG4gICAqIGxpc3RlbmVyIGlzIHBvaW50aW5nLiBUaHVzLCB0aGVzZSB2YWx1ZXMgYXJlIGV4cGVjdGVkIHRvIGJlIGF0IHJpZ2h0IGFuZ2xlc1xuICAgKiBmcm9tIGVhY2ggb3RoZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geFVwIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHlVcCBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6VXAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBvcmllbnRhdGlvbiB2ZWN0b3JzLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHZhciBvciA9IHNlbGYuX29yaWVudGF0aW9uO1xuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IG9yWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBvclsyXSA6IHo7XG4gICAgeFVwID0gKHR5cGVvZiB4VXAgIT09ICdudW1iZXInKSA/IG9yWzNdIDogeFVwO1xuICAgIHlVcCA9ICh0eXBlb2YgeVVwICE9PSAnbnVtYmVyJykgPyBvcls0XSA6IHlVcDtcbiAgICB6VXAgPSAodHlwZW9mIHpVcCAhPT0gJ251bWJlcicpID8gb3JbNV0gOiB6VXA7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6LCB4VXAsIHlVcCwgelVwXTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFguc2V0VGFyZ2V0QXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRZLnNldFRhcmdldEF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWi5zZXRUYXJnZXRBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBYLnNldFRhcmdldEF0VGltZSh4VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWS5zZXRUYXJnZXRBdFRpbWUoeVVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFouc2V0VGFyZ2V0QXRUaW1lKHpVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gb3I7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge0hvd2x9XG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IG8ub3JpZW50YXRpb24gfHwgWzEsIDAsIDBdO1xuICAgICAgc2VsZi5fc3RlcmVvID0gby5zdGVyZW8gfHwgbnVsbDtcbiAgICAgIHNlbGYuX3BvcyA9IG8ucG9zIHx8IG51bGw7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogMCxcbiAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiAnaW52ZXJzZScsXG4gICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogMTAwMDAsXG4gICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogJ0hSVEYnLFxuICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IDEsXG4gICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogMVxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25zdGVyZW8gPSBvLm9uc3RlcmVvID8gW3tmbjogby5vbnN0ZXJlb31dIDogW107XG4gICAgICBzZWxmLl9vbnBvcyA9IG8ub25wb3MgPyBbe2ZuOiBvLm9ucG9zfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ub3JpZW50YXRpb24gPSBvLm9ub3JpZW50YXRpb24gPyBbe2ZuOiBvLm9ub3JpZW50YXRpb259XSA6IFtdO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMsIG8pO1xuICAgIH07XG4gIH0pKEhvd2wucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBzdGVyZW8gcGFubmluZyBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGFsbCBpbiB0aGUgZ3JvdXAuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuICBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBzdGVyZW8gcGFuIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdzdGVyZW8nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RlcmVvKHBhbiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZm9yIFBhbm5lclN0ZXJlb05vZGUgc3VwcG9ydCBhbmQgZmFsbGJhY2sgdG8gUGFubmVyTm9kZSBpZiBpdCBkb2Vzbid0IGV4aXN0LlxuICAgIHZhciBwYW5uZXJUeXBlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lciA9PT0gJ3VuZGVmaW5lZCcpID8gJ3NwYXRpYWwnIDogJ3N0ZXJlbyc7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fc3RlcmVvID0gcGFuO1xuICAgICAgICBzZWxmLl9wb3MgPSBbcGFuLCAwLCAwXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9zdGVyZW87XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzdHJlbyBwYW5uaW5nIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3BhbiwgMCwgMF07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIElmIHdlIGFyZSBmYWxsaW5nIGJhY2ssIG1ha2Ugc3VyZSB0aGUgcGFubmluZ01vZGVsIGlzIGVxdWFscG93ZXIuXG4gICAgICAgICAgICBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgPSAnZXF1YWxwb3dlcic7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCAhc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsIHBhbm5lclR5cGUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAocGFubmVyVHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHBhbiwgMCwgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnc3RlcmVvJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3N0ZXJlbztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSAzRCBzcGF0aWFsIHBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgZ3JvdXAgcmVsYXRpdmUgdG8gdGhlIGdsb2JhbCBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIHBvc2l0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBvc2l0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdwb3MnLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYucG9zKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyAwIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyAtMC41IDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIHBvc2l0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCBzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgncG9zJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3BvcztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGF1ZGlvIHNvdXJjZSBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIGNvb3JkaW5hdGVcbiAgICogc3BhY2UuIERlcGVuZGluZyBvbiBob3cgZGlyZWN0aW9uIHRoZSBzb3VuZCBpcywgYmFzZWQgb24gdGhlIGBjb25lYCBhdHRyaWJ1dGVzLFxuICAgKiBhIHNvdW5kIHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgbGlzdGVuZXIgY2FuIGJlIHF1aWV0IG9yIHNpbGVudC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIG9yaWVudGF0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugb3JpZW50YXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ29yaWVudGF0aW9uJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLm9yaWVudGF0aW9uKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMl0gOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fb3JpZW50YXRpb247XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIG9yaWVudGF0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnb3JpZW50YXRpb24nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fb3JpZW50YXRpb247XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcGFubmVyIG5vZGUncyBhdHRyaWJ1dGVzIGZvciBhIHNvdW5kIG9yIGdyb3VwIG9mIHNvdW5kcy5cbiAgICogVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbCB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAqICAgcGFubmVyQXR0cigpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIobykgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICogICBwYW5uZXJBdHRyKG8sIGlkKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICpcbiAgICogICBBdHRyaWJ1dGVzOlxuICAgKiAgICAgY29uZUlubmVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBpbnNpZGUgb2Ygd2hpY2ggdGhlcmUgd2lsbCBiZSBubyB2b2x1bWUgcmVkdWN0aW9uLlxuICAgKiAgICAgY29uZU91dGVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBvdXRzaWRlIG9mIHdoaWNoIHRoZSB2b2x1bWUgd2lsbCBiZSByZWR1Y2VkIHRvIGEgY29uc3RhbnQgdmFsdWUgb2YgYGNvbmVPdXRlckdhaW5gLlxuICAgKiAgICAgY29uZU91dGVyR2FpbiAtICgwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIHRoZSBnYWluIG91dHNpZGUgb2YgdGhlXG4gICAqICAgICAgICAgICAgICAgICAgICAgYGNvbmVPdXRlckFuZ2xlYC4gSXQgaXMgYSBsaW5lYXIgdmFsdWUgaW4gdGhlIHJhbmdlIGBbMCwgMV1gLlxuICAgKiAgICAgZGlzdGFuY2VNb2RlbCAtICgnaW52ZXJzZScgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyBhbGdvcml0aG0gdXNlZCB0byByZWR1Y2Ugdm9sdW1lIGFzIGF1ZGlvIG1vdmVzIGF3YXkgZnJvbVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGxpc3RlbmVyLiBDYW4gYmUgYGxpbmVhcmAsIGBpbnZlcnNlYCBvciBgZXhwb25lbnRpYWwuXG4gICAqICAgICBtYXhEaXN0YW5jZSAtICgxMDAwMCBieSBkZWZhdWx0KSBUaGUgbWF4aW11bSBkaXN0YW5jZSBiZXR3ZWVuIHNvdXJjZSBhbmQgbGlzdGVuZXIsIGFmdGVyIHdoaWNoIHRoZSB2b2x1bWVcbiAgICogICAgICAgICAgICAgICAgICAgd2lsbCBub3QgYmUgcmVkdWNlZCBhbnkgZnVydGhlci5cbiAgICogICAgIHJlZkRpc3RhbmNlIC0gKDEgYnkgZGVmYXVsdCkgQSByZWZlcmVuY2UgZGlzdGFuY2UgZm9yIHJlZHVjaW5nIHZvbHVtZSBhcyBzb3VyY2UgbW92ZXMgZnVydGhlciBmcm9tIHRoZSBsaXN0ZW5lci5cbiAgICogICAgICAgICAgICAgICAgICAgVGhpcyBpcyBzaW1wbHkgYSB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGhhcyBhIGRpZmZlcmVudCBlZmZlY3QgZGVwZW5kaW5nIG9uIHdoaWNoIG1vZGVsXG4gICAqICAgICAgICAgICAgICAgICAgIGlzIHVzZWQgYW5kIHRoZSBzY2FsZSBvZiB5b3VyIGNvb3JkaW5hdGVzLiBHZW5lcmFsbHksIHZvbHVtZSB3aWxsIGJlIGVxdWFsIHRvIDEgYXQgdGhpcyBkaXN0YW5jZS5cbiAgICogICAgIHJvbGxvZmZGYWN0b3IgLSAoMSBieSBkZWZhdWx0KSBIb3cgcXVpY2tseSB0aGUgdm9sdW1lIHJlZHVjZXMgYXMgc291cmNlIG1vdmVzIGZyb20gbGlzdGVuZXIuIFRoaXMgaXMgc2ltcGx5IGFcbiAgICogICAgICAgICAgICAgICAgICAgICB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGNhbiBiZSBpbiB0aGUgcmFuZ2Ugb2YgYFswLCAxXWAgd2l0aCBgbGluZWFyYCBhbmQgYFswLCBcdTIyMUVdYFxuICAgKiAgICAgICAgICAgICAgICAgICAgIHdpdGggYGludmVyc2VgIGFuZCBgZXhwb25lbnRpYWxgLlxuICAgKiAgICAgcGFubmluZ01vZGVsIC0gKCdIUlRGJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIHdoaWNoIHNwYXRpYWxpemF0aW9uIGFsZ29yaXRobSBpcyB1c2VkIHRvIHBvc2l0aW9uIGF1ZGlvLlxuICAgKiAgICAgICAgICAgICAgICAgICAgIENhbiBiZSBgSFJURmAgb3IgYGVxdWFscG93ZXJgLlxuICAgKlxuICAgKiBAcmV0dXJuIHtIb3dsL09iamVjdH0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgcGFubmVyIGF0dHJpYnV0ZXMuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wYW5uZXJBdHRyID0gZnVuY3Rpb24oKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgIHZhciBvLCBpZCwgc291bmQ7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICByZXR1cm4gc2VsZi5fcGFubmVyQXR0cjtcbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdvYmplY3QnKSB7XG4gICAgICAgIG8gPSBhcmdzWzBdO1xuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdSdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIGlmICghby5wYW5uZXJBdHRyKSB7XG4gICAgICAgICAgICBvLnBhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiBvLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogby5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyR2Fpbjogby5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiBvLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICAgIG1heERpc3RhbmNlOiBvLm1heERpc3RhbmNlLFxuICAgICAgICAgICAgICByZWZEaXN0YW5jZTogby5yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcm9sbG9mZkZhY3Rvcjogby5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgICBwYW5uaW5nTW9kZWw6IG8ucGFubmluZ01vZGVsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgOiBzZWxmLl9jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSA6IHNlbGYuX2NvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluIDogc2VsZi5fY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCA6IHNlbGYuX2Rpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgOiBzZWxmLl9tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSA6IHNlbGYuX3JlZkRpc3RhbmNlLFxuICAgICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yIDogc2VsZi5fcm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA6IHNlbGYuX3Bhbm5pbmdNb2RlbFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9wYW5uZXJBdHRyIDogc2VsZi5fcGFubmVyQXR0cjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICBvID0gYXJnc1swXTtcbiAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0aGUgdmFsdWVzIG9mIHRoZSBzcGVjaWZpZWQgc291bmRzLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIC8vIE1lcmdlIHRoZSBuZXcgdmFsdWVzIGludG8gdGhlIHNvdW5kLlxuICAgICAgICB2YXIgcGEgPSBzb3VuZC5fcGFubmVyQXR0cjtcbiAgICAgICAgcGEgPSB7XG4gICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiBwYS5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IHBhLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogcGEuY29uZU91dGVyR2FpbixcbiAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6IHBhLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiBwYS5tYXhEaXN0YW5jZSxcbiAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IHBhLnJlZkRpc3RhbmNlLFxuICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogcGEucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6IHBhLnBhbm5pbmdNb2RlbFxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBpZiBvbmUgZG9lc24ndCBhbHJlYWR5IGV4aXN0LlxuICAgICAgICB2YXIgcGFubmVyID0gc291bmQuX3Bhbm5lcjtcbiAgICAgICAgaWYgKCFwYW5uZXIpIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUuXG4gICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgcGFubmVyID0gc291bmQuX3Bhbm5lclxuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYW5uZXIgdmFsdWVzIG9yIGNyZWF0ZSBhIG5ldyBwYW5uZXIgaWYgbm9uZSBleGlzdHMuXG4gICAgICAgIHBhbm5lci5jb25lSW5uZXJBbmdsZSA9IHBhLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyQW5nbGUgPSBwYS5jb25lT3V0ZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckdhaW4gPSBwYS5jb25lT3V0ZXJHYWluO1xuICAgICAgICBwYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHBhLmRpc3RhbmNlTW9kZWw7XG4gICAgICAgIHBhbm5lci5tYXhEaXN0YW5jZSA9IHBhLm1heERpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucmVmRGlzdGFuY2UgPSBwYS5yZWZEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBwYS5yb2xsb2ZmRmFjdG9yO1xuICAgICAgICBwYW5uZXIucGFubmluZ01vZGVsID0gcGEucGFubmluZ01vZGVsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIFNvdW5kIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBTb3VuZCBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSBTb3VuZCdzIGluaXQgZnVuY3Rpb24uXG4gICAgICBfc3VwZXIuY2FsbCh0aGlzKTtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH1cbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIE92ZXJyaWRlIHRoZSBTb3VuZC5yZXNldCBtZXRob2QgdG8gY2xlYW4gdXAgcHJvcGVydGllcyBmcm9tIHRoZSBzcGF0aWFsIHBsdWdpbi5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBTb3VuZCByZXNldCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLnJlc2V0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBzcGF0aWFsIHBsdWdpbiBwcm9wZXJ0aWVzIG9uIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcGFubmVyKSB7XG4gICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIHBhbm5lci5cbiAgICAgICAgc2VsZi5fcGFubmVyLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIHNlbGYuX3Bhbm5lciA9IHVuZGVmaW5lZDtcbiAgICAgICAgcGFyZW50Ll9yZWZyZXNoQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wbGV0ZSByZXNldHRpbmcgb2YgdGhlIHNvdW5kLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMpO1xuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5yZXNldCk7XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgYW5kIHNhdmUgaXQgb24gdGhlIHNvdW5kLlxuICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgU3BlY2lmaWMgc291bmQgdG8gc2V0dXAgcGFubmluZyBvbi5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHR5cGUgVHlwZSBvZiBwYW5uZXIgdG8gY3JlYXRlOiAnc3RlcmVvJyBvciAnc3BhdGlhbCcuXG4gICAqL1xuICB2YXIgc2V0dXBQYW5uZXIgPSBmdW5jdGlvbihzb3VuZCwgdHlwZSkge1xuICAgIHR5cGUgPSB0eXBlIHx8ICdzcGF0aWFsJztcblxuICAgIC8vIENyZWF0ZSB0aGUgbmV3IHBhbm5lciBub2RlLlxuICAgIGlmICh0eXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVBhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lSW5uZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJHYWluID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyR2FpbjtcbiAgICAgIHNvdW5kLl9wYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWw7XG4gICAgICBzb3VuZC5fcGFubmVyLm1heERpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIubWF4RGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJlZkRpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIucmVmRGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBzb3VuZC5fcGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW5uaW5nTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWw7XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHNvdW5kLl9wb3NbMF0sIHNvdW5kLl9wb3NbMV0sIHNvdW5kLl9wb3NbMl0pO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbihzb3VuZC5fb3JpZW50YXRpb25bMF0sIHNvdW5kLl9vcmllbnRhdGlvblsxXSwgc291bmQuX29yaWVudGF0aW9uWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fc3RlcmVvLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICB9XG5cbiAgICBzb3VuZC5fcGFubmVyLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuXG4gICAgLy8gVXBkYXRlIHRoZSBjb25uZWN0aW9ucy5cbiAgICBpZiAoIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgIHNvdW5kLl9wYXJlbnQucGF1c2Uoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgfVxuICB9O1xufSkoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBUQVJHRVRfQVRPTVMgfSBmcm9tICcuL2NoZW1pc3RyeSc7XG5pbXBvcnQgeyBnZXRDYWNoZWRTYXZlIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgR2FtZU92ZXJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVPdmVyU2NlbmUnO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IEdhbWVIYW5kbGUsIEdhbWVTdGF0ZVNuYXBzaG90LCBQYXJ0aWNsZVR5cGUgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gY3JlYXRlR2FtZSgpOiB2b2lkIHtcbiAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJyk7XG4gIGNvbnN0IHdpZHRoID0gY29udGFpbmVyPy5jbGllbnRXaWR0aCB8fCB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwO1xuICBjb25zdCBoZWlnaHQgPSBjb250YWluZXI/LmNsaWVudEhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aCxcbiAgICBoZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA1MGExMicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgR2FtZVNjZW5lLCBHYW1lT3ZlclNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgIGNvbnN0IHNhdmUgPSBnZXRDYWNoZWRTYXZlKCk7XG4gICAgICBpZiAoZ2FtZS5zY2VuZS5pc0FjdGl2ZSgnR2FtZVNjZW5lJykpIHtcbiAgICAgICAgY29uc3Qgc2NlbmUgPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdHYW1lU2NlbmUnKSBhcyBHYW1lU2NlbmU7XG4gICAgICAgIHJldHVybiBzY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9XG4gICAgICBpZiAoZ2FtZS5zY2VuZS5pc0FjdGl2ZSgnR2FtZU92ZXJTY2VuZScpKSB7XG4gICAgICAgIGNvbnN0IHNjZW5lID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnR2FtZU92ZXJTY2VuZScpIGFzIEdhbWVPdmVyU2NlbmU7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiAnZ2FtZW92ZXInLFxuICAgICAgICAgIHNjb3JlOiBzY2VuZS5nZXRGaW5hbFNjb3JlKCksXG4gICAgICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heChzYXZlLmhpZ2hTY29yZSwgc2NlbmUuZ2V0RmluYWxTY29yZSgpKSxcbiAgICAgICAgICBsaXZlczogMCxcbiAgICAgICAgICBzdGFnZTogMCxcbiAgICAgICAgICB0b3RhbFN0YWdlczogVEFSR0VUX0FUT01TLmxlbmd0aCxcbiAgICAgICAgICBzdGFiaWxpdHk6IDAsXG4gICAgICAgICAgc3RyZWFrOiAwLFxuICAgICAgICAgIHZpY3Rvcnk6IHNjZW5lLmdldFZpY3RvcnkoKSxcbiAgICAgICAgICB0YXJnZXQ6IG51bGwsXG4gICAgICAgICAgY3VycmVudDogeyBwOiAwLCBuOiAwLCBlOiAwLCBzeW1ib2w6ICctLScsIG1hc3M6IDAsIGNoYXJnZTogMCwgaXNSYWRpb2FjdGl2ZTogZmFsc2UgfSxcbiAgICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgICBzY29yZTogMCxcbiAgICAgICAgaGlnaFNjb3JlOiBzYXZlLmhpZ2hTY29yZSxcbiAgICAgICAgbGl2ZXM6IDEsXG4gICAgICAgIHN0YWdlOiAwLFxuICAgICAgICB0b3RhbFN0YWdlczogVEFSR0VUX0FUT01TLmxlbmd0aCxcbiAgICAgICAgc3RhYmlsaXR5OiAxMDAsXG4gICAgICAgIHN0cmVhazogMCxcbiAgICAgICAgdmljdG9yeTogZmFsc2UsXG4gICAgICAgIHRhcmdldDogbnVsbCxcbiAgICAgICAgY3VycmVudDogeyBwOiAwLCBuOiAwLCBlOiAwLCBzeW1ib2w6ICctLScsIG1hc3M6IDAsIGNoYXJnZTogMCwgaXNSYWRpb2FjdGl2ZTogZmFsc2UgfSxcbiAgICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICAgIH07XG4gICAgfSxcblxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGlmICghZ2FtZS5zY2VuZS5pc0FjdGl2ZSgnR2FtZVNjZW5lJykpIHJldHVybjtcbiAgICAgIGNvbnN0IHNjZW5lID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnR2FtZVNjZW5lJykgYXMgR2FtZVNjZW5lO1xuICAgICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICAgIHdoaWxlIChyZW1haW5pbmcgPiAwKSB7XG4gICAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtYWluaW5nKTtcbiAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgICB9XG4gICAgfSxcblxuICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgaWYgKGdhbWUuc2NlbmUuaXNBY3RpdmUoJ0dhbWVTY2VuZScpKSB7XG4gICAgICAgIChnYW1lLnNjZW5lLmdldFNjZW5lKCdHYW1lU2NlbmUnKSBhcyBHYW1lU2NlbmUpLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIH1cbiAgICB9LFxuXG4gICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgaWYgKGdhbWUuc2NlbmUuaXNBY3RpdmUoJ0dhbWVTY2VuZScpKSB7XG4gICAgICAgIChnYW1lLnNjZW5lLmdldFNjZW5lKCdHYW1lU2NlbmUnKSBhcyBHYW1lU2NlbmUpLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICB9XG4gICAgfSxcblxuICAgIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICAgIGlmIChnYW1lLnNjZW5lLmlzQWN0aXZlKCdUaXRsZVNjZW5lJykpIHtcbiAgICAgICAgKGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1RpdGxlU2NlbmUnKSBhcyBUaXRsZVNjZW5lKS5sYXVuY2hHYW1lKCk7XG4gICAgICB9IGVsc2UgaWYgKGdhbWUuc2NlbmUuaXNBY3RpdmUoJ0dhbWVPdmVyU2NlbmUnKSkge1xuICAgICAgICAoZ2FtZS5zY2VuZS5nZXRTY2VuZSgnR2FtZU92ZXJTY2VuZScpIGFzIEdhbWVPdmVyU2NlbmUpLnJlc3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgfSxcblxuICAgIGFkZFBhcnRpY2xlKHR5cGU6IFBhcnRpY2xlVHlwZSk6IHZvaWQge1xuICAgICAgaWYgKGdhbWUuc2NlbmUuaXNBY3RpdmUoJ0dhbWVTY2VuZScpKSB7XG4gICAgICAgIChnYW1lLnNjZW5lLmdldFNjZW5lKCdHYW1lU2NlbmUnKSBhcyBHYW1lU2NlbmUpLnF1aWNrQWRkUGFydGljbGUodHlwZSk7XG4gICAgICB9XG4gICAgfSxcblxuICAgIHB1cmdlQWxsKCk6IHZvaWQge1xuICAgICAgaWYgKGdhbWUuc2NlbmUuaXNBY3RpdmUoJ0dhbWVTY2VuZScpKSB7XG4gICAgICAgIChnYW1lLnNjZW5lLmdldFNjZW5lKCdHYW1lU2NlbmUnKSBhcyBHYW1lU2NlbmUpLnB1cmdlQWxsUGFydGljbGVzKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG5pZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbihjcmVhdGVHYW1lKS5jYXRjaChjcmVhdGVHYW1lKTtcbn0gZWxzZSB7XG4gIGNyZWF0ZUdhbWUoKTtcbn1cbiIsICJpbXBvcnQgeyBBdG9tQW5hbHlzaXMsIEF0b21UYXJnZXQsIEVsZW1lbnRJbmZvIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTSEVMTF9DQVBBQ0lUSUVTID0gWzIsIDgsIDhdIGFzIGNvbnN0O1xuZXhwb3J0IGNvbnN0IFNIRUxMX05BTUVTID0gWydLJywgJ0wnLCAnTSddIGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgRUxFTUVOVFM6IFJlY29yZDxudW1iZXIsIEVsZW1lbnRJbmZvPiA9IHtcbiAgMTogIHsgejogMSwgIHN5bWJvbDogJ0gnLCAgbmFtZTogJ0h5ZHJvZ2VuJywgICB0eXBpY2FsTjogMCwgIG1pblN0YWJsZU46IDAsICBtYXhTdGFibGVOOiAxIH0sXG4gIDI6ICB7IHo6IDIsICBzeW1ib2w6ICdIZScsIG5hbWU6ICdIZWxpdW0nLCAgICAgdHlwaWNhbE46IDIsICBtaW5TdGFibGVOOiAxLCAgbWF4U3RhYmxlTjogMiB9LFxuICAzOiAgeyB6OiAzLCAgc3ltYm9sOiAnTGknLCBuYW1lOiAnTGl0aGl1bScsICAgIHR5cGljYWxOOiA0LCAgbWluU3RhYmxlTjogMywgIG1heFN0YWJsZU46IDQgfSxcbiAgNDogIHsgejogNCwgIHN5bWJvbDogJ0JlJywgbmFtZTogJ0JlcnlsbGl1bScsICB0eXBpY2FsTjogNSwgIG1pblN0YWJsZU46IDUsICBtYXhTdGFibGVOOiA1IH0sXG4gIDU6ICB7IHo6IDUsICBzeW1ib2w6ICdCJywgIG5hbWU6ICdCb3JvbicsICAgICAgdHlwaWNhbE46IDYsICBtaW5TdGFibGVOOiA1LCAgbWF4U3RhYmxlTjogNiB9LFxuICA2OiAgeyB6OiA2LCAgc3ltYm9sOiAnQycsICBuYW1lOiAnQ2FyYm9uJywgICAgIHR5cGljYWxOOiA2LCAgbWluU3RhYmxlTjogNiwgIG1heFN0YWJsZU46IDcgfSxcbiAgNzogIHsgejogNywgIHN5bWJvbDogJ04nLCAgbmFtZTogJ05pdHJvZ2VuJywgICB0eXBpY2FsTjogNywgIG1pblN0YWJsZU46IDcsICBtYXhTdGFibGVOOiA4IH0sXG4gIDg6ICB7IHo6IDgsICBzeW1ib2w6ICdPJywgIG5hbWU6ICdPeHlnZW4nLCAgICAgdHlwaWNhbE46IDgsICBtaW5TdGFibGVOOiA4LCAgbWF4U3RhYmxlTjogMTAgfSxcbiAgOTogIHsgejogOSwgIHN5bWJvbDogJ0YnLCAgbmFtZTogJ0ZsdW9yaW5lJywgICB0eXBpY2FsTjogMTAsIG1pblN0YWJsZU46IDEwLCBtYXhTdGFibGVOOiAxMCB9LFxuICAxMDogeyB6OiAxMCwgc3ltYm9sOiAnTmUnLCBuYW1lOiAnTmVvbicsICAgICAgIHR5cGljYWxOOiAxMCwgbWluU3RhYmxlTjogMTAsIG1heFN0YWJsZU46IDEyIH0sXG4gIDExOiB7IHo6IDExLCBzeW1ib2w6ICdOYScsIG5hbWU6ICdTb2RpdW0nLCAgICAgdHlwaWNhbE46IDEyLCBtaW5TdGFibGVOOiAxMiwgbWF4U3RhYmxlTjogMTIgfSxcbiAgMTI6IHsgejogMTIsIHN5bWJvbDogJ01nJywgbmFtZTogJ01hZ25lc2l1bScsICB0eXBpY2FsTjogMTIsIG1pblN0YWJsZU46IDEyLCBtYXhTdGFibGVOOiAxNCB9LFxuICAxMzogeyB6OiAxMywgc3ltYm9sOiAnQWwnLCBuYW1lOiAnQWx1bWludW0nLCAgIHR5cGljYWxOOiAxNCwgbWluU3RhYmxlTjogMTQsIG1heFN0YWJsZU46IDE0IH0sXG4gIDE0OiB7IHo6IDE0LCBzeW1ib2w6ICdTaScsIG5hbWU6ICdTaWxpY29uJywgICAgdHlwaWNhbE46IDE0LCBtaW5TdGFibGVOOiAxNCwgbWF4U3RhYmxlTjogMTYgfSxcbiAgMTU6IHsgejogMTUsIHN5bWJvbDogJ1AnLCAgbmFtZTogJ1Bob3NwaG9ydXMnLCB0eXBpY2FsTjogMTYsIG1pblN0YWJsZU46IDE2LCBtYXhTdGFibGVOOiAxNiB9LFxuICAxNjogeyB6OiAxNiwgc3ltYm9sOiAnUycsICBuYW1lOiAnU3VsZnVyJywgICAgIHR5cGljYWxOOiAxNiwgbWluU3RhYmxlTjogMTYsIG1heFN0YWJsZU46IDE4IH0sXG4gIDE3OiB7IHo6IDE3LCBzeW1ib2w6ICdDbCcsIG5hbWU6ICdDaGxvcmluZScsICAgdHlwaWNhbE46IDE4LCBtaW5TdGFibGVOOiAxOCwgbWF4U3RhYmxlTjogMjAgfSxcbiAgMTg6IHsgejogMTgsIHN5bWJvbDogJ0FyJywgbmFtZTogJ0FyZ29uJywgICAgICB0eXBpY2FsTjogMjIsIG1pblN0YWJsZU46IDE4LCBtYXhTdGFibGVOOiAyMiB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFRBUkdFVF9BVE9NUzogQXRvbVRhcmdldFtdID0gW1xuICB7IGlkOiAnSC0xJywgICBuYW1lOiAnSHlkcm9nZW4tMScsICAgc3ltYm9sOiAnSCcsICB6OiAxLCAgbjogMCwgIGU6IDEsICBtYXNzOiAxLCAgc3VidGl0bGU6ICdDb3NtaWMgRnVlbCcsICAgICAgICB0aW1lQnVkZ2V0OiA0OCB9LFxuICB7IGlkOiAnSGUtNCcsICBuYW1lOiAnSGVsaXVtLTQnLCAgICAgc3ltYm9sOiAnSGUnLCB6OiAyLCAgbjogMiwgIGU6IDIsICBtYXNzOiA0LCAgc3VidGl0bGU6ICdGdWxsIEstU2hlbGwnLCAgICAgICB0aW1lQnVkZ2V0OiA1MCB9LFxuICB7IGlkOiAnTGktNycsICBuYW1lOiAnTGl0aGl1bS03JywgICAgc3ltYm9sOiAnTGknLCB6OiAzLCAgbjogNCwgIGU6IDMsICBtYXNzOiA3LCAgc3VidGl0bGU6ICdPcGVucyBMLVNoZWxsJywgICAgICB0aW1lQnVkZ2V0OiA1MiB9LFxuICB7IGlkOiAnQmUtOScsICBuYW1lOiAnQmVyeWxsaXVtLTknLCAgc3ltYm9sOiAnQmUnLCB6OiA0LCAgbjogNSwgIGU6IDQsICBtYXNzOiA5LCAgc3VidGl0bGU6ICdBbGthbGluZSBFYXJ0aCcsICAgICB0aW1lQnVkZ2V0OiA1NSB9LFxuICB7IGlkOiAnQi0xMScsICBuYW1lOiAnQm9yb24tMTEnLCAgICAgc3ltYm9sOiAnQicsICB6OiA1LCAgbjogNiwgIGU6IDUsICBtYXNzOiAxMSwgc3VidGl0bGU6ICdNZXRhbGxvaWQgQ29yZScsICAgICB0aW1lQnVkZ2V0OiA1OCB9LFxuICB7IGlkOiAnQy0xMicsICBuYW1lOiAnQ2FyYm9uLTEyJywgICAgc3ltYm9sOiAnQycsICB6OiA2LCAgbjogNiwgIGU6IDYsICBtYXNzOiAxMiwgc3VidGl0bGU6ICdPcmdhbmljIFN0YW5kYXJkJywgICB0aW1lQnVkZ2V0OiA2MiB9LFxuICB7IGlkOiAnTi0xNCcsICBuYW1lOiAnTml0cm9nZW4tMTQnLCAgc3ltYm9sOiAnTicsICB6OiA3LCAgbjogNywgIGU6IDcsICBtYXNzOiAxNCwgc3VidGl0bGU6ICdBdG1vc3BoZXJlIENvcmUnLCAgICB0aW1lQnVkZ2V0OiA2NSB9LFxuICB7IGlkOiAnTy0xNicsICBuYW1lOiAnT3h5Z2VuLTE2JywgICAgc3ltYm9sOiAnTycsICB6OiA4LCAgbjogOCwgIGU6IDgsICBtYXNzOiAxNiwgc3VidGl0bGU6ICdWaXRhbCBPeGlkaXplcicsICAgICB0aW1lQnVkZ2V0OiA2OCB9LFxuICB7IGlkOiAnRi0xOScsICBuYW1lOiAnRmx1b3JpbmUtMTknLCAgc3ltYm9sOiAnRicsICB6OiA5LCAgbjogMTAsIGU6IDksICBtYXNzOiAxOSwgc3VidGl0bGU6ICdSZWFjdGl2ZSBIYWxvZ2VuJywgICB0aW1lQnVkZ2V0OiA3MiB9LFxuICB7IGlkOiAnTmUtMjAnLCBuYW1lOiAnTmVvbi0yMCcsICAgICAgc3ltYm9sOiAnTmUnLCB6OiAxMCwgbjogMTAsIGU6IDEwLCBtYXNzOiAyMCwgc3VidGl0bGU6ICdGdWxsIEwtU2hlbGwnLCAgICAgICB0aW1lQnVkZ2V0OiA3NSB9LFxuICB7IGlkOiAnTmEtMjMnLCBuYW1lOiAnU29kaXVtLTIzJywgICAgc3ltYm9sOiAnTmEnLCB6OiAxMSwgbjogMTIsIGU6IDExLCBtYXNzOiAyMywgc3VidGl0bGU6ICdPcGVucyBNLVNoZWxsJywgICAgICB0aW1lQnVkZ2V0OiA4MCB9LFxuICB7IGlkOiAnTWctMjQnLCBuYW1lOiAnTWFnbmVzaXVtLTI0Jywgc3ltYm9sOiAnTWcnLCB6OiAxMiwgbjogMTIsIGU6IDEyLCBtYXNzOiAyNCwgc3VidGl0bGU6ICdTdGVsbGFyIEZvcmdlJywgICAgICB0aW1lQnVkZ2V0OiA4NSB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdENoYXJnZShjaGFyZ2U6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmIChjaGFyZ2UgPT09IDApIHJldHVybiAnTkVVVFJBTCAoMCknO1xuICBpZiAoY2hhcmdlID4gMCkgcmV0dXJuIGArJHtjaGFyZ2V9IENBVElPTmA7XG4gIHJldHVybiBgJHtjaGFyZ2V9IEFOSU9OYDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGFuYWx5emVBdG9tKHA6IG51bWJlciwgbjogbnVtYmVyLCBlOiBudW1iZXIsIHRhcmdldDogQXRvbVRhcmdldCk6IEF0b21BbmFseXNpcyB7XG4gIGNvbnN0IG1hc3NOdW1iZXIgPSBwICsgbjtcbiAgY29uc3QgbmV0Q2hhcmdlID0gcCAtIGU7XG4gIGNvbnN0IGNoYXJnZVRleHQgPSBmb3JtYXRDaGFyZ2UobmV0Q2hhcmdlKTtcbiAgY29uc3QgaW5mbyA9IEVMRU1FTlRTW3BdO1xuXG4gIGxldCBzeW1ib2wgPSAnLS0nO1xuICBsZXQgZWxlbWVudE5hbWUgPSAnVmFjdXVtJztcbiAgaWYgKHAgPiAwICYmIGluZm8pIHtcbiAgICBzeW1ib2wgPSBpbmZvLnN5bWJvbDtcbiAgICBlbGVtZW50TmFtZSA9IGluZm8ubmFtZTtcbiAgfSBlbHNlIGlmIChwID4gMTgpIHtcbiAgICBzeW1ib2wgPSAnPz8nO1xuICAgIGVsZW1lbnROYW1lID0gJ1N1cGVyaGVhdnknO1xuICB9XG5cbiAgLy8gRGV0ZXJtaW5lIHJhZGlvYWN0aXZlIHdvYmJsZTpcbiAgLy8gLSBOZXV0cm9ucyBhbG9uZSB3aXRob3V0IHByb3RvbnMgYXJlIHVuc3RhYmxlIChmcmVlIG5ldXRyb24gZGVjYXkpXG4gIC8vIC0gUHJvdG9ucyA+IDE4IGFyZSBvdmVybG9hZGVkXG4gIC8vIC0gUHJvdG9ucyBpbiAxLi4xOCBhcmUgcmFkaW9hY3RpdmUgaWYgbmV1dHJvbiBjb3VudCBpcyBvdXRzaWRlIHRoZSBuYXR1cmFsIHN0YWJpbGl0eSBiYW5kXG4gIGxldCBpc1JhZGlvYWN0aXZlID0gZmFsc2U7XG4gIGlmIChwID09PSAwICYmIG4gPiAwKSB7XG4gICAgaXNSYWRpb2FjdGl2ZSA9IHRydWU7XG4gIH0gZWxzZSBpZiAocCA+IDE4KSB7XG4gICAgaXNSYWRpb2FjdGl2ZSA9IHRydWU7XG4gIH0gZWxzZSBpZiAoaW5mbykge1xuICAgIGlmIChuIDwgaW5mby5taW5TdGFibGVOIHx8IG4gPiBpbmZvLm1heFN0YWJsZU4pIHtcbiAgICAgIGlzUmFkaW9hY3RpdmUgPSB0cnVlO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGlzSW9uID0gcCAhPT0gZTtcbiAgY29uc3QgaXNQcm90b25NYXRjaCA9IHAgPT09IHRhcmdldC56O1xuICBjb25zdCBpc05ldXRyb25NYXRjaCA9IG4gPT09IHRhcmdldC5uO1xuICBjb25zdCBpc0VsZWN0cm9uTWF0Y2ggPSBlID09PSB0YXJnZXQuZTtcbiAgY29uc3QgaXNFeGFjdE1hdGNoID0gaXNQcm90b25NYXRjaCAmJiBpc05ldXRyb25NYXRjaCAmJiBpc0VsZWN0cm9uTWF0Y2g7XG5cbiAgbGV0IHN0YXR1c1RleHQgPSAnTE9BRCBQQVJUSUNMRVMnO1xuICBsZXQgc3RhdHVzQ29sb3IgPSAweDY3ZThmOTtcblxuICBpZiAoaXNFeGFjdE1hdGNoKSB7XG4gICAgc3RhdHVzVGV4dCA9ICdTVEFCTEUgVEFSR0VUIExPQ0tFRCc7XG4gICAgc3RhdHVzQ29sb3IgPSAweDM0ZDM5OTtcbiAgfSBlbHNlIGlmIChwID09PSAwICYmIG4gPT09IDAgJiYgZSA9PT0gMCkge1xuICAgIHN0YXR1c1RleHQgPSAnQ0hBTUJFUiBFTVBUWSc7XG4gICAgc3RhdHVzQ29sb3IgPSAweDk0YTNiODtcbiAgfSBlbHNlIGlmIChpc1JhZGlvYWN0aXZlKSB7XG4gICAgc3RhdHVzVGV4dCA9ICdSQURJT0FDVElWRSBXT0JCTEUhJztcbiAgICBzdGF0dXNDb2xvciA9IDB4ZjQzZjVlO1xuICB9IGVsc2UgaWYgKCFpc1Byb3Rvbk1hdGNoKSB7XG4gICAgc3RhdHVzVGV4dCA9IHAgPCB0YXJnZXQueiA/IGBORUVEICske3RhcmdldC56IC0gcH0gUFJPVE9OJHt0YXJnZXQueiAtIHAgPiAxID8gJ1MnIDogJyd9YCA6IGBFWENFU1MgUFJPVE9OUyAoLSR7cCAtIHRhcmdldC56fSlgO1xuICAgIHN0YXR1c0NvbG9yID0gMHhmYmJmMjQ7XG4gIH0gZWxzZSBpZiAoIWlzTmV1dHJvbk1hdGNoKSB7XG4gICAgc3RhdHVzVGV4dCA9IG4gPCB0YXJnZXQubiA/IGBBREQgJHt0YXJnZXQubiAtIG59IE5FVVRST04ke3RhcmdldC5uIC0gbiA+IDEgPyAnUycgOiAnJ31gIDogYEVYQ0VTUyBORVVUUk9OUyAoLSR7biAtIHRhcmdldC5ufSlgO1xuICAgIHN0YXR1c0NvbG9yID0gMHhmYmJmMjQ7XG4gIH0gZWxzZSBpZiAoaXNJb24pIHtcbiAgICBzdGF0dXNUZXh0ID0gYElPTiBDSEFSR0U6ICR7bmV0Q2hhcmdlID4gMCA/ICcrJyA6ICcnfSR7bmV0Q2hhcmdlfWA7XG4gICAgc3RhdHVzQ29sb3IgPSAweDM4YmRmODtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgcCxcbiAgICBuLFxuICAgIGUsXG4gICAgc3ltYm9sLFxuICAgIGVsZW1lbnROYW1lLFxuICAgIG1hc3NOdW1iZXIsXG4gICAgbmV0Q2hhcmdlLFxuICAgIGNoYXJnZVRleHQsXG4gICAgaXNSYWRpb2FjdGl2ZSxcbiAgICBpc0lvbixcbiAgICBpc1Byb3Rvbk1hdGNoLFxuICAgIGlzTmV1dHJvbk1hdGNoLFxuICAgIGlzRWxlY3Ryb25NYXRjaCxcbiAgICBpc0V4YWN0TWF0Y2gsXG4gICAgc3RhdHVzVGV4dCxcbiAgICBzdGF0dXNDb2xvcixcbiAgfTtcbn1cblxuLyoqXG4gKiBSZXR1cm5zIHRoZSBmaXJzdCBzaGVsbCBpbmRleCAoMD1LLCAxPUwsIDI9TSkgdGhhdCBoYXMgYW4gb3BlbiBzbG90LFxuICogb3IgLTEgaWYgYWxsIHNoZWxscyAobWF4IDE4IGVsZWN0cm9ucykgYXJlIGZ1bGwuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXROZXh0T3BlblNoZWxsKHNoZWxsQ291bnRzOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0pOiBudW1iZXIge1xuICBmb3IgKGxldCBpID0gMDsgaSA8IFNIRUxMX0NBUEFDSVRJRVMubGVuZ3RoOyBpKyspIHtcbiAgICBpZiAoc2hlbGxDb3VudHNbaV0gPCBTSEVMTF9DQVBBQ0lUSUVTW2ldKSB7XG4gICAgICByZXR1cm4gaTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIC0xO1xufVxuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3N1YmF0b21pY19mb3JnZV9zYXZlX3YxJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdFN0YWdlOiAwLFxuICBtdXRlZDogZmFsc2UsXG4gIHNob3dIaW50czogdHJ1ZSxcbn07XG5cbmNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcbmxldCBjYWNoZWRTYXZlOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG5cbmZ1bmN0aW9uIHNhZmVQYXJzZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIH1cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiB0eXBlb2Ygb2JqLmhpZ2hTY29yZSA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihvYmouaGlnaFNjb3JlKSkgOiAwLFxuICAgIGJlc3RTdGFnZTogdHlwZW9mIG9iai5iZXN0U3RhZ2UgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShvYmouYmVzdFN0YWdlKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Iob2JqLmJlc3RTdGFnZSkpIDogMCxcbiAgICBtdXRlZDogdHlwZW9mIG9iai5tdXRlZCA9PT0gJ2Jvb2xlYW4nID8gb2JqLm11dGVkIDogZmFsc2UsXG4gICAgc2hvd0hpbnRzOiB0eXBlb2Ygb2JqLnNob3dIaW50cyA9PT0gJ2Jvb2xlYW4nID8gb2JqLnNob3dIaW50cyA6IHRydWUsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRDYWNoZWRTYXZlKCk6IFNhdmVEYXRhIHtcbiAgcmV0dXJuIGNhY2hlZFNhdmU7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgdHJ5IHtcbiAgICBpZiAoc3RvcmFnZSkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQ8U2F2ZURhdGE+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKHJlc3VsdCkge1xuICAgICAgICBjYWNoZWRTYXZlID0gc2FmZVBhcnNlKHJlc3VsdCk7XG4gICAgICAgIHJldHVybiBjYWNoZWRTYXZlO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBzdHIgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oU0FWRV9LRVkpID8/IG1lbW9yeUZhbGxiYWNrLmdldChTQVZFX0tFWSk7XG4gICAgICAgIGlmIChzdHIpIHtcbiAgICAgICAgICBjYWNoZWRTYXZlID0gc2FmZVBhcnNlKEpTT04ucGFyc2Uoc3RyKSk7XG4gICAgICAgICAgcmV0dXJuIGNhY2hlZFNhdmU7XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICBjb25zdCBzdHIgPSBtZW1vcnlGYWxsYmFjay5nZXQoU0FWRV9LRVkpO1xuICAgICAgICBpZiAoc3RyKSB7XG4gICAgICAgICAgY2FjaGVkU2F2ZSA9IHNhZmVQYXJzZShKU09OLnBhcnNlKHN0cikpO1xuICAgICAgICAgIHJldHVybiBjYWNoZWRTYXZlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBOb24tZmF0YWwgZmFsbGJhY2tcbiAgfVxuICByZXR1cm4gY2FjaGVkU2F2ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBlcnNpc3RTYXZlKHBhdGNoOiBQYXJ0aWFsPFNhdmVEYXRhPik6IHZvaWQge1xuICBjYWNoZWRTYXZlID0ge1xuICAgIC4uLmNhY2hlZFNhdmUsXG4gICAgLi4ucGF0Y2gsXG4gICAgaGlnaFNjb3JlOiBNYXRoLm1heChjYWNoZWRTYXZlLmhpZ2hTY29yZSwgcGF0Y2guaGlnaFNjb3JlID8/IDApLFxuICAgIGJlc3RTdGFnZTogTWF0aC5tYXgoY2FjaGVkU2F2ZS5iZXN0U3RhZ2UsIHBhdGNoLmJlc3RTdGFnZSA/PyAwKSxcbiAgfTtcblxuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgc3RvcmFnZS5zZXQoU0FWRV9LRVksIGNhY2hlZFNhdmUpLmNhdGNoKCgpID0+IHt9KTtcbiAgfSBlbHNlIHtcbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkoY2FjaGVkU2F2ZSk7XG4gICAgbWVtb3J5RmFsbGJhY2suc2V0KFNBVkVfS0VZLCBzZXJpYWxpemVkKTtcbiAgICB0cnkge1xuICAgICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNBVkVfS0VZLCBzZXJpYWxpemVkKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgd2l0aG91dCBsb2NhbFN0b3JhZ2VcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFBhcnRpYWw8U2F2ZURhdGE+KTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKCFzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuICgpID0+IHt9O1xuICB9XG4gIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgKCkgPT4ge1xuICAgICAgY29uc3Qgc25hcCA9IGdldFNuYXBzaG90KCk7XG4gICAgICBjYWNoZWRTYXZlID0ge1xuICAgICAgICAuLi5jYWNoZWRTYXZlLFxuICAgICAgICAuLi5zbmFwLFxuICAgICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KGNhY2hlZFNhdmUuaGlnaFNjb3JlLCBzbmFwLmhpZ2hTY29yZSA/PyAwKSxcbiAgICAgICAgYmVzdFN0YWdlOiBNYXRoLm1heChjYWNoZWRTYXZlLmJlc3RTdGFnZSwgc25hcC5iZXN0U3RhZ2UgPz8gMCksXG4gICAgICB9O1xuICAgICAgcmV0dXJuIHsgW1NBVkVfS0VZXTogY2FjaGVkU2F2ZSB9O1xuICAgIH0sXG4gICAgeyBpbnRlcnZhbE1zOiAxMDAwMCB9XG4gICk7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgZ2V0Q2FjaGVkU2F2ZSwgaHlkcmF0ZVNhdmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignQm9vdFNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhYl9jaGFtYmVyJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9sYWJfY2hhbWJlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Byb3RvbicsICdhc3NldHMvc3ByaXRlcy9wcm90b24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCduZXV0cm9uJywgJ2Fzc2V0cy9zcHJpdGVzL25ldXRyb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdlbGVjdHJvbicsICdhc3NldHMvc3ByaXRlcy9lbGVjdHJvbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RvbmdzJywgJ2Fzc2V0cy9zcHJpdGVzL3RvbmdzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGVjaG5pY2lhbl9ob2xvJywgJ2Fzc2V0cy9zcHJpdGVzL3RlY2huaWNpYW5faG9sby5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0YXJfY29uZmV0dGknLCAnYXNzZXRzL3Nwcml0ZXMvc3Rhcl9jb25mZXR0aS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gSHlkcmF0ZSBzYXZlZCBzdGF0ZSBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICBhdWRpb01hbmFnZXIuaW5pdChnZXRDYWNoZWRTYXZlKCkubXV0ZWQpO1xuICAgIGh5ZHJhdGVTYXZlKCkudGhlbigoc2F2ZSkgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnNldE11dGVkKHNhdmUubXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgSG93bCwgSG93bGVyIH0gZnJvbSAnaG93bGVyJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAncGlja3VwJ1xuICB8ICdwbGFjZV9wcm90b24nXG4gIHwgJ3BsYWNlX25ldXRyb24nXG4gIHwgJ3BsYWNlX2VsZWN0cm9uJ1xuICB8ICdyZW1vdmUnXG4gIHwgJ3B1cmdlJ1xuICB8ICd3b2JibGVfd2FybidcbiAgfCAnc3RhYmlsaXplJ1xuICB8ICdnYW1lb3ZlcidcbiAgfCAndWlfY2xpY2snO1xuXG5jb25zdCBTRlhfRklMRVM6IFJlY29yZDxTZnhLZXksIHsgc3JjOiBzdHJpbmc7IHZvbHVtZTogbnVtYmVyIH0+ID0ge1xuICBwaWNrdXA6ICAgICAgICAgeyBzcmM6ICdhc3NldHMvYXVkaW8vcGlja3VwLndhdicsIHZvbHVtZTogMC40NSB9LFxuICBwbGFjZV9wcm90b246ICAgeyBzcmM6ICdhc3NldHMvYXVkaW8vcGxhY2VfcHJvdG9uLndhdicsIHZvbHVtZTogMC41NSB9LFxuICBwbGFjZV9uZXV0cm9uOiAgeyBzcmM6ICdhc3NldHMvYXVkaW8vcGxhY2VfbmV1dHJvbi53YXYnLCB2b2x1bWU6IDAuNTUgfSxcbiAgcGxhY2VfZWxlY3Ryb246IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3BsYWNlX2VsZWN0cm9uLndhdicsIHZvbHVtZTogMC40OCB9LFxuICByZW1vdmU6ICAgICAgICAgeyBzcmM6ICdhc3NldHMvYXVkaW8vcmVtb3ZlLndhdicsIHZvbHVtZTogMC40NSB9LFxuICBwdXJnZTogICAgICAgICAgeyBzcmM6ICdhc3NldHMvYXVkaW8vcHVyZ2Uud2F2Jywgdm9sdW1lOiAwLjU1IH0sXG4gIHdvYmJsZV93YXJuOiAgICB7IHNyYzogJ2Fzc2V0cy9hdWRpby93b2JibGVfd2Fybi53YXYnLCB2b2x1bWU6IDAuMzUgfSxcbiAgc3RhYmlsaXplOiAgICAgIHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3N0YWJpbGl6ZS53YXYnLCB2b2x1bWU6IDAuNjUgfSxcbiAgZ2FtZW92ZXI6ICAgICAgIHsgc3JjOiAnYXNzZXRzL2F1ZGlvL2dhbWVvdmVyLndhdicsIHZvbHVtZTogMC42MCB9LFxuICB1aV9jbGljazogICAgICAgeyBzcmM6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2Jywgdm9sdW1lOiAwLjQwIH0sXG59O1xuXG5jbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGJnbTogSG93bCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNmeDogUGFydGlhbDxSZWNvcmQ8U2Z4S2V5LCBIb3dsPj4gPSB7fTtcbiAgcHJpdmF0ZSBpbml0aWFsaXplZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgaW5pdChpbml0aWFsTXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICAgIEhvd2xlci5tdXRlKHRoaXMubXV0ZWQpO1xuICAgIGlmICh0aGlzLmluaXRpYWxpemVkKSByZXR1cm47XG4gICAgdGhpcy5pbml0aWFsaXplZCA9IHRydWU7XG5cbiAgICB0aGlzLmJnbSA9IG5ldyBIb3dsKHtcbiAgICAgIHNyYzogWydhc3NldHMvYXVkaW8vYmdtX2ZvcmdlLm1wMyddLFxuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogMC4zMixcbiAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgfSk7XG5cbiAgICAoT2JqZWN0LmtleXMoU0ZYX0ZJTEVTKSBhcyBTZnhLZXlbXSkuZm9yRWFjaCgoa2V5KSA9PiB7XG4gICAgICBjb25zdCBjZmcgPSBTRlhfRklMRVNba2V5XTtcbiAgICAgIHRoaXMuc2Z4W2tleV0gPSBuZXcgSG93bCh7XG4gICAgICAgIHNyYzogW2NmZy5zcmNdLFxuICAgICAgICB2b2x1bWU6IGNmZy52b2x1bWUsXG4gICAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaW5pdGlhbGl6ZWQpIHtcbiAgICAgIHRoaXMuaW5pdCh0aGlzLm11dGVkKTtcbiAgICB9XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChIb3dsZXIuY3R4ICYmIEhvd2xlci5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkgJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1dG9wbGF5IGVycm9ycyBpbiBoZWFkbGVzcyBicm93c2Vyc1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkIHx8IHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBjb25zdCBzb3VuZCA9IHRoaXMuc2Z4W2tleV07XG4gICAgaWYgKHNvdW5kKSB7XG4gICAgICB0cnkge1xuICAgICAgICBzb3VuZC5wbGF5KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gSWdub3JlIGF1ZGlvIGVycm9yc1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZTtcbiAgICBIb3dsZXIubXV0ZShtdXRlKTtcbiAgICBpZiAoIW11dGUgJiYgdGhpcy51bmxvY2tlZCAmJiB0aGlzLmJnbSAmJiAhdGhpcy5iZ20ucGxheWluZygpKSB7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gSWdub3JlXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBhdWRpb01hbmFnZXIgPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgVEFSR0VUX0FUT01TIH0gZnJvbSAnLi4vY2hlbWlzdHJ5JztcbmltcG9ydCB7IGdldENhY2hlZFNhdmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5cbmludGVyZmFjZSBHYW1lT3ZlckRhdGEge1xuICB2aWN0b3J5PzogYm9vbGVhbjtcbiAgc2NvcmU/OiBudW1iZXI7XG4gIHN0YWdlc0NsZWFyZWQ/OiBudW1iZXI7XG4gIGxhc3RBdG9tPzogc3RyaW5nO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZU92ZXJTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgdmljdG9yeSA9IGZhbHNlO1xuICBwcml2YXRlIGZpbmFsU2NvcmUgPSAwO1xuICBwcml2YXRlIHN0YWdlc0NsZWFyZWQgPSAwO1xuICBwcml2YXRlIGxhc3RBdG9tID0gJ0h5ZHJvZ2VuLTEnO1xuXG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGFuZWxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGVjaFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBoZWFkaW5nVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN1YlRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGF0c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBiZXN0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYnRuSGl0ITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgcHJpdmF0ZSByZXN0YXJ0aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgYnRuSG92ZXJlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdHYW1lT3ZlclNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogR2FtZU92ZXJEYXRhKTogdm9pZCB7XG4gICAgdGhpcy52aWN0b3J5ID0gQm9vbGVhbihkYXRhPy52aWN0b3J5KTtcbiAgICB0aGlzLmZpbmFsU2NvcmUgPSBkYXRhPy5zY29yZSA/PyAwO1xuICAgIHRoaXMuc3RhZ2VzQ2xlYXJlZCA9IGRhdGE/LnN0YWdlc0NsZWFyZWQgPz8gMDtcbiAgICB0aGlzLmxhc3RBdG9tID0gZGF0YT8ubGFzdEF0b20gPz8gJ0h5ZHJvZ2VuLTEnO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnJlc3RhcnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmJ0bkhvdmVyZWQgPSBmYWxzZTtcblxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbGFiX2NoYW1iZXInKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnBhbmVsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnRlY2hTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndGVjaG5pY2lhbl9ob2xvJykuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmhlYWRpbmdUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIHRoaXMudmljdG9yeSA/ICdRVUFOVFVNIE1BU1RFUiBGT1JHRVIhJyA6ICdDT05UQUlOTUVOVCBCUkVBQ0gnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0MHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiB0aGlzLnZpY3RvcnkgPyAnI2ZlZjA4YScgOiAnI2ZkYTRhZicsXG4gICAgICAgIHN0cm9rZTogJyMwNDBjMTgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5zdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAwLFxuICAgICAgICB0aGlzLnZpY3RvcnlcbiAgICAgICAgICA/ICdBbGwgMTIgdGFyZ2V0IGVsZW1lbnRzIHN0YWJpbGl6ZWQgY2xlYW5seSEnXG4gICAgICAgICAgOiBgQ29udGFpbm1lbnQgZGVzdGFiaWxpemVkIHdoaWxlIGFzc2VtYmxpbmcgJHt0aGlzLmxhc3RBdG9tfWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNjYmQ1ZTEnLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN0YXRzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBgRklOQUwgU0NPUkU6ICR7dGhpcy5maW5hbFNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9ICAgXHUyMDIyICAgQVRPTVMgU1RBQklMSVpFRDogJHt0aGlzLnN0YWdlc0NsZWFyZWR9LyR7VEFSR0VUX0FUT01TLmxlbmd0aH1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzY3ZThmOScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYmVzdCA9IE1hdGgubWF4KGdldENhY2hlZFNhdmUoKS5oaWdoU2NvcmUsIHRoaXMuZmluYWxTY29yZSk7XG4gICAgdGhpcy5iZXN0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBgQkVTVCBMQUIgUkVDT1JEOiAke2Jlc3QudG9Mb2NhbGVTdHJpbmcoKX0gUFRTYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5idG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5idG5MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRk9SR0UgQUdBSU4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzAzMTMxZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5idG5IaXQgPSB0aGlzLmFkZC56b25lKDAsIDAsIDI0MCwgNTQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmJ0bkhpdC5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICB0aGlzLmJ0bkhvdmVyZWQgPSB0cnVlO1xuICAgICAgdGhpcy5kcmF3QnV0dG9uKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5IaXQub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmJ0bkhvdmVyZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuZHJhd0J1dHRvbigpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuSGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMucmVzdGFydEdhbWUoKSk7XG5cbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMucmVzdGFydEdhbWUoKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLnJlc3RhcnRHYW1lKCkpO1xuXG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0VmljdG9yeSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy52aWN0b3J5O1xuICB9XG5cbiAgcHVibGljIGdldEZpbmFsU2NvcmUoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5maW5hbFNjb3JlO1xuICB9XG5cbiAgcHVibGljIHJlc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnJlc3RhcnRpbmcpIHJldHVybjtcbiAgICB0aGlzLnJlc3RhcnRpbmcgPSB0cnVlO1xuICAgIGF1ZGlvTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5KCd1aV9jbGljaycpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhbWVTY2VuZScsIHsgc3RhZ2VJbmRleDogMCwgc2NvcmU6IDAsIHN0cmVhazogMCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCdXR0b24oKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IDI0MDtcbiAgICBjb25zdCBoID0gNTQ7XG4gICAgY29uc3QgYnggPSB0aGlzLmJ0bkhpdC54IC0gdyAvIDI7XG4gICAgY29uc3QgYnkgPSB0aGlzLmJ0bkhpdC55IC0gaCAvIDI7XG4gICAgdGhpcy5idG5CZy5jbGVhcigpO1xuICAgIHRoaXMuYnRuQmcuZmlsbFN0eWxlKHRoaXMuYnRuSG92ZXJlZCA/IDB4NjdmM2ZmIDogMHgyMmQzZWUsIDEpO1xuICAgIHRoaXMuYnRuQmcuZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgdywgaCwgMTApO1xuICAgIHRoaXMuYnRuQmcubGluZVN0eWxlKDIsIDB4ZmVmMDhhLCB0aGlzLmJ0bkhvdmVyZWQgPyAxIDogMC43NSk7XG4gICAgdGhpcy5idG5CZy5zdHJva2VSb3VuZGVkUmVjdChieCwgYnksIHcsIGgsIDEwKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA4MDA7XG5cbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHcgLSAzMiwgY29tcGFjdCA/IDYwMCA6IDY2MCk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihoIC0gMzIsIGNvbXBhY3QgPyAzMTAgOiAzODApO1xuICAgIGNvbnN0IGNhcmRYID0gY3ggLSBjYXJkVyAvIDI7XG4gICAgY29uc3QgY2FyZFkgPSBjeSAtIGNhcmRIIC8gMjtcblxuICAgIHRoaXMucGFuZWxHZnguY2xlYXIoKTtcbiAgICB0aGlzLnBhbmVsR2Z4LmZpbGxTdHlsZSgweDA1MGUxYywgMC44OCk7XG4gICAgdGhpcy5wYW5lbEdmeC5maWxsUm91bmRlZFJlY3QoY2FyZFgsIGNhcmRZLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICB0aGlzLnBhbmVsR2Z4LmxpbmVTdHlsZSgyLCB0aGlzLnZpY3RvcnkgPyAweGZiYmYyNCA6IDB4ZjQzZjVlLCAwLjg1KTtcbiAgICB0aGlzLnBhbmVsR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGNhcmRYLCBjYXJkWSwgY2FyZFcsIGNhcmRILCAxNik7XG5cbiAgICBjb25zdCB0ZWNoU2l6ZSA9IGNvbXBhY3QgPyA2OCA6IDk2O1xuICAgIHRoaXMudGVjaFNwcml0ZS5zZXRQb3NpdGlvbihjeCwgY2FyZFkgKyAoY29tcGFjdCA/IDQ2IDogNjYpKS5zZXRTY2FsZSh0ZWNoU2l6ZSAvIDI1Nik7XG5cbiAgICB0aGlzLmhlYWRpbmdUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMjhweCcgOiAnNDBweCcpLnNldFBvc2l0aW9uKGN4LCBjYXJkWSArIChjb21wYWN0ID8gMTAyIDogMTQyKSk7XG4gICAgdGhpcy5zdWJUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNHB4JyA6ICcxOHB4JylcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKGNhcmRXIC0gMzYpXG4gICAgICAuc2V0QWxpZ24oJ2NlbnRlcicpXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGNhcmRZICsgKGNvbXBhY3QgPyAxMzYgOiAxODQpKTtcbiAgICB0aGlzLnN0YXRzVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcpXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGNhcmRZICsgKGNvbXBhY3QgPyAxNzQgOiAyMjYpKTtcbiAgICB0aGlzLmJlc3RUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihjeCwgY2FyZFkgKyAoY29tcGFjdCA/IDIwMiA6IDI1OCkpO1xuXG4gICAgY29uc3QgYnRuWSA9IGNhcmRZICsgY2FyZEggLSAoY29tcGFjdCA/IDQ4IDogNjApO1xuICAgIHRoaXMuYnRuSGl0LnNldFBvc2l0aW9uKGN4LCBidG5ZKTtcbiAgICB0aGlzLmJ0bkxhYmVsLnNldFBvc2l0aW9uKGN4LCBidG5ZKTtcbiAgICB0aGlzLmRyYXdCdXR0b24oKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGFuYWx5emVBdG9tLCBnZXROZXh0T3BlblNoZWxsLCBTSEVMTF9DQVBBQ0lUSUVTLCBTSEVMTF9OQU1FUywgVEFSR0VUX0FUT01TIH0gZnJvbSAnLi4vY2hlbWlzdHJ5JztcbmltcG9ydCB7IGdldENhY2hlZFNhdmUsIHBlcnNpc3RTYXZlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgQXRvbUFuYWx5c2lzLCBBdG9tVGFyZ2V0LCBHYW1lU3RhdGVTbmFwc2hvdCwgUGFydGljbGVUeXBlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgTnVjbGVvbkVudGl0eSB7XG4gIGlkOiBudW1iZXI7XG4gIHR5cGU6ICdwcm90b24nIHwgJ25ldXRyb24nO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdGFyZ2V0WDogbnVtYmVyO1xuICB0YXJnZXRZOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBFbGVjdHJvbkVudGl0eSB7XG4gIGlkOiBudW1iZXI7XG4gIHNoZWxsOiBudW1iZXI7IC8vIDA9SywgMT1MLCAyPU1cbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYW5nbGU6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDb25mZXR0aVBpZWNlIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJvdFNwZWVkOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRHJhZ1N0YXRlIHtcbiAgdHlwZTogUGFydGljbGVUeXBlO1xuICBmcm9tQ2hhbWJlcjogYm9vbGVhbjtcbiAgc291cmNlSWQ/OiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHN0YXJ0WDogbnVtYmVyO1xuICBzdGFydFk6IG51bWJlcjtcbiAgY3VycmVudFg6IG51bWJlcjtcbiAgY3VycmVudFk6IG51bWJlcjtcbiAgbW92ZWQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBXZWxsVUkge1xuICB0eXBlOiBQYXJ0aWNsZVR5cGU7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGljb246IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdGl0bGU6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdWI6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB6b25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgbWludXNCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBtaW51c1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBtaW51c1pvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICAvLyBSdW4gc3RhdGVcbiAgcHJpdmF0ZSBzdGFnZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBzdGFiaWxpdHkgPSAxMDA7XG4gIHByaXZhdGUgc2hvd0hpbnRzID0gdHJ1ZTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzdGFiaWxpemluZyA9IGZhbHNlO1xuICBwcml2YXRlIHN0YWJpbGl6ZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBnYW1lT3ZlclRyaWdnZXJlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIHdvYmJsZVNvdW5kQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHB1cmdlQ2hhcmdlID0gMDtcbiAgcHJpdmF0ZSBwdXJnZVdhdmVSYWRpdXMgPSAtMTtcbiAgcHJpdmF0ZSBuZXh0RW50aXR5SWQgPSAxO1xuICBwcml2YXRlIHByZXZHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG5cbiAgcHJpdmF0ZSBudWNsZW9uczogTnVjbGVvbkVudGl0eVtdID0gW107XG4gIHByaXZhdGUgZWxlY3Ryb25zOiBFbGVjdHJvbkVudGl0eVtdID0gW107XG4gIHByaXZhdGUgY29uZmV0dGk6IENvbmZldHRpUGllY2VbXSA9IFtdO1xuICBwcml2YXRlIGRyYWdTdGF0ZTogRHJhZ1N0YXRlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWN0aXZlVGFyZ2V0ITogQXRvbVRhcmdldDtcbiAgcHJpdmF0ZSBhbmFseXNpcyE6IEF0b21BbmFseXNpcztcblxuICAvLyBMYXlvdXQgbWV0cmljc1xuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSBjb21wYWN0ID0gZmFsc2U7XG4gIHByaXZhdGUgYXJlbmFYID0gNjQwO1xuICBwcml2YXRlIGFyZW5hWSA9IDM2MDtcbiAgcHJpdmF0ZSBjb250YWlubWVudFIgPSAyMzU7XG4gIHByaXZhdGUgbnVjbGV1c1IgPSA2NjtcbiAgcHJpdmF0ZSBzaGVsbFJhZGlpOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0gPSBbMTE1LCAxNjUsIDIwOF07XG4gIHByaXZhdGUgcGFydGljbGVEaXNwbGF5U2l6ZSA9IDMyO1xuICBwcml2YXRlIGVsZWN0cm9uRGlzcGxheVNpemUgPSAyNjtcblxuICAvLyBTY2VuZSBkaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBhcmVuYUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdG9uZ3NTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdGVjaE1pbmkhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2hlbGxMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcblxuICAvLyBMZWZ0IHBhbmVsIHRleHRzXG4gIHByaXZhdGUgdGFyZ2V0SGVhZGVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRhcmdldFN5bWJvbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0YXJnZXROYW1lVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRhcmdldE1ldGFUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGFyZ2V0SGludHNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgd2VsbHM6IFdlbGxVSVtdID0gW107XG5cbiAgLy8gUmlnaHQgcGFuZWwgdGV4dHNcbiAgcHJpdmF0ZSBzdGFnZVNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxpdmVIZWFkZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGl2ZVN5bWJvbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsaXZlTmFtZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsaXZlTWFzc1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsaXZlQ2hhcmdlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxpdmVTdGF0dXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhYmlsaXR5TGFiZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhYmlsaXR5UGN0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEJ1dHRvbnNcbiAgcHJpdmF0ZSBwdXJnZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHB1cmdlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHB1cmdlQnRuWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIGhpbnRCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoaW50QnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGhpbnRCdG5ab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgbXV0ZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0blpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICAvLyBUb2FzdCAvIENlbGVicmF0aW9uIGJhbm5lclxuICBwcml2YXRlIHRvYXN0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRvYXN0VGltZXIgPSAwO1xuICBwcml2YXRlIGJhbm5lckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJhbm5lclRpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmFubmVyU3ViITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBwb2ludGVyUG9zID0geyB4OiA2NDAsIHk6IDM2MCB9O1xuICBwcml2YXRlIHBvaW50ZXJBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bnN1YkF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignR2FtZVNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogeyBzdGFnZUluZGV4PzogbnVtYmVyOyBzY29yZT86IG51bWJlcjsgc3RyZWFrPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLnN0YWdlSW5kZXggPSBkYXRhPy5zdGFnZUluZGV4ID8/IDA7XG4gICAgdGhpcy5zY29yZSA9IGRhdGE/LnNjb3JlID8/IDA7XG4gICAgdGhpcy5zdHJlYWsgPSBkYXRhPy5zdHJlYWsgPz8gMDtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgYWxsIHBlci1ydW4gc3RhdGUgY2xlYW5seVxuICAgIHRoaXMuc3RhYmlsaXR5ID0gMTAwO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zdGFiaWxpemluZyA9IGZhbHNlO1xuICAgIHRoaXMuc3RhYmlsaXplVGltZXIgPSAwO1xuICAgIHRoaXMuZ2FtZU92ZXJUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuICAgIHRoaXMud29iYmxlU291bmRDb29sZG93biA9IDA7XG4gICAgdGhpcy5wdXJnZUNoYXJnZSA9IDA7XG4gICAgdGhpcy5wdXJnZVdhdmVSYWRpdXMgPSAtMTtcbiAgICB0aGlzLm5leHRFbnRpdHlJZCA9IDE7XG4gICAgdGhpcy5udWNsZW9ucyA9IFtdO1xuICAgIHRoaXMuZWxlY3Ryb25zID0gW107XG4gICAgdGhpcy5jb25mZXR0aSA9IFtdO1xuICAgIHRoaXMuZHJhZ1N0YXRlID0gbnVsbDtcbiAgICB0aGlzLndlbGxzID0gW107XG4gICAgdGhpcy5zaGVsbExhYmVscyA9IFtdO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IDA7XG4gICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMgPSBbXTtcblxuICAgIGNvbnN0IHNhdmUgPSBnZXRDYWNoZWRTYXZlKCk7XG4gICAgdGhpcy5zaG93SGludHMgPSBzYXZlLnNob3dIaW50cztcblxuICAgIHRoaXMuYWN0aXZlVGFyZ2V0ID0gVEFSR0VUX0FUT01TW01hdGgubWluKHRoaXMuc3RhZ2VJbmRleCwgVEFSR0VUX0FUT01TLmxlbmd0aCAtIDEpXTtcbiAgICB0aGlzLmFuYWx5c2lzID0gYW5hbHl6ZUF0b20oMCwgMCwgMCwgdGhpcy5hY3RpdmVUYXJnZXQpO1xuXG4gICAgLy8gRGlzYWJsZSBicm93c2VyIGNvbnRleHQgbWVudSBvbiBjYW52YXMgc28gcmlnaHQtY2xpY2sgcmVtb3ZlcyBwYXJ0aWNsZXMgc21vb3RobHlcbiAgICB0aGlzLmlucHV0Lm1vdXNlPy5kaXNhYmxlQ29udGV4dE1lbnUoKTtcblxuICAgIC8vIExheWVyc1xuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbGFiX2NoYW1iZXInKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmFyZW5hR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmh1ZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI4KTtcblxuICAgIC8vIFNoZWxsIGxhYmVsc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBgJHtTSEVMTF9OQU1FU1tpXX1cdTAwQjcke1NIRUxMX0NBUEFDSVRJRVNbaV19YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzY3ZThmOScsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzA0MTAxZCcsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAxIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoNCk7XG4gICAgICB0aGlzLnNoZWxsTGFiZWxzLnB1c2gobGJsKTtcbiAgICB9XG5cbiAgICAvLyBMZWZ0IFBhbmVsOiBUYXJnZXQgQXRvbSBDYXJkXG4gICAgdGhpcy50ZWNoTWluaSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0ZWNobmljaWFuX2hvbG8nKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy50YXJnZXRIZWFkZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdUQVJHRVQgQVRPTScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMzhlOGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuXG4gICAgdGhpcy50YXJnZXRTeW1ib2xUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIHRoaXMuYWN0aXZlVGFyZ2V0LnN5bWJvbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMudGFyZ2V0TmFtZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgdGhpcy5hY3RpdmVUYXJnZXQubmFtZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmOGZhZmMnLFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG5cbiAgICB0aGlzLnRhcmdldE1ldGFUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGBaPSR7dGhpcy5hY3RpdmVUYXJnZXQuen0gIE1BU1M9JHt0aGlzLmFjdGl2ZVRhcmdldC5tYXNzfWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG5cbiAgICB0aGlzLnRhcmdldEhpbnRzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM2N2U4ZjknLFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG5cbiAgICAvLyAzIFBhcnRpY2xlIERpc3BlbnNlciBXZWxsc1xuICAgIGNvbnN0IHdlbGxTcGVjczogeyB0eXBlOiBQYXJ0aWNsZVR5cGU7IHRpdGxlOiBzdHJpbmc7IHN1Yjogc3RyaW5nOyBjb2xvcjogc3RyaW5nIH1bXSA9IFtcbiAgICAgIHsgdHlwZTogJ3Byb3RvbicsIHRpdGxlOiAnUFJPVE9OICgrKScsIHN1YjogJ051Y2xldXMgXHUyMDIyICsxJywgY29sb3I6ICcjZmJiZjI0JyB9LFxuICAgICAgeyB0eXBlOiAnbmV1dHJvbicsIHRpdGxlOiAnTkVVVFJPTiAoMCknLCBzdWI6ICdOdWNsZXVzIFx1MjAyMiAwJywgY29sb3I6ICcjY2JkNWUxJyB9LFxuICAgICAgeyB0eXBlOiAnZWxlY3Ryb24nLCB0aXRsZTogJ0VMRUNUUk9OICgtKScsIHN1YjogJ1NoZWxscyBcdTIwMjIgLTEnLCBjb2xvcjogJyMzOGU4ZmYnIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3Qgc3BlYyBvZiB3ZWxsU3BlY3MpIHtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMSk7XG4gICAgICBjb25zdCBpY29uID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgc3BlYy50eXBlKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxMyk7XG4gICAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIHNwZWMudGl0bGUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogc3BlYy5jb2xvcixcbiAgICAgICAgfSlcbiAgICAgICAgLnNldERlcHRoKDEzKTtcbiAgICAgIGNvbnN0IHN1YiA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIHNwZWMuc3ViLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldERlcHRoKDEzKTtcbiAgICAgIGNvbnN0IHpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDE2MCwgNTQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KS5zZXREZXB0aCgxNSk7XG5cbiAgICAgIGNvbnN0IG1pbnVzQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcbiAgICAgIGNvbnN0IG1pbnVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICdcdTIyMTInLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmNhNWE1JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxMyk7XG4gICAgICBjb25zdCBtaW51c1pvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDQ0LCA0NCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pLnNldERlcHRoKDE2KTtcblxuICAgICAgY29uc3Qgd2VsbDogV2VsbFVJID0ge1xuICAgICAgICB0eXBlOiBzcGVjLnR5cGUsXG4gICAgICAgIGJnLFxuICAgICAgICBpY29uLFxuICAgICAgICB0aXRsZSxcbiAgICAgICAgc3ViLFxuICAgICAgICB6b25lLFxuICAgICAgICBtaW51c0JnLFxuICAgICAgICBtaW51c1RleHQsXG4gICAgICAgIG1pbnVzWm9uZSxcbiAgICAgICAgeDogMCxcbiAgICAgICAgeTogMCxcbiAgICAgICAgdzogMTgwLFxuICAgICAgICBoOiA1NixcbiAgICAgIH07XG4gICAgICB0aGlzLndlbGxzLnB1c2god2VsbCk7XG5cbiAgICAgIHpvbmUub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIGF1ZGlvTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBpZiAodGhpcy5zdGFiaWxpemluZyB8fCB0aGlzLmdhbWVPdmVyVHJpZ2dlcmVkIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICAgIGlmIChwb2ludGVyLnJpZ2h0QnV0dG9uRG93bigpKSB7XG4gICAgICAgICAgdGhpcy5yZW1vdmVPbmVQYXJ0aWNsZShzcGVjLnR5cGUpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnN0YXJ0RHJhZ05ldyhzcGVjLnR5cGUsIHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIH0pO1xuXG4gICAgICBtaW51c1pvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgaWYgKHRoaXMuc3RhYmlsaXppbmcgfHwgdGhpcy5nYW1lT3ZlclRyaWdnZXJlZCB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgICB0aGlzLnJlbW92ZU9uZVBhcnRpY2xlKHNwZWMudHlwZSk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBSaWdodCBQYW5lbDogVGVsZW1ldHJ5ICYgTGl2ZSBSZWFkb3V0XG4gICAgdGhpcy5zdGFnZVNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG5cbiAgICB0aGlzLmxpdmVIZWFkZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdMSVZFIFJFQURPVVQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzM4ZThmZicsXG4gICAgICB9KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMubGl2ZVN5bWJvbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJy0tJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzhweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlMmU4ZjAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMubGl2ZU5hbWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdWYWN1dW0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICB9KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMubGl2ZU1hc3NUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdNQVNTOiAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgICB9KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMubGl2ZUNoYXJnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NIQVJHRTogTkVVVFJBTCAoMCknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzM0ZDM5OScsXG4gICAgICB9KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMubGl2ZVN0YXR1c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NIQU1CRVIgRU1QVFknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzk0YTNiOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuXG4gICAgdGhpcy5zdGFiaWxpdHlMYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1JJTkcgU1RBQklMSVRZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG5cbiAgICB0aGlzLnN0YWJpbGl0eVBjdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzEwMCUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzM4ZThmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIC8vIFV0aWxpdHkgYnV0dG9ucyBvbiByaWdodCBwYW5lbFxuICAgIHRoaXMucHVyZ2VCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMucHVyZ2VCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQVVJHRSBBTEwnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkYTRhZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTMpO1xuICAgIHRoaXMucHVyZ2VCdG5ab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAxMjAsIDQ0KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSkuc2V0RGVwdGgoMTUpO1xuICAgIHRoaXMucHVyZ2VCdG5ab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGF1ZGlvTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5wdXJnZUFsbFBhcnRpY2xlcyh0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaGludEJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMSk7XG4gICAgdGhpcy5oaW50QnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCB0aGlzLnNob3dIaW50cyA/ICdISU5UUzogT04nIDogJ0hJTlRTOiBPRkYnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzY3ZThmOScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTMpO1xuICAgIHRoaXMuaGludEJ0blpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDEwMCwgNDQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KS5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy5oaW50QnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGF1ZGlvTWFuYWdlci5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zaG93SGludHMgPSAhdGhpcy5zaG93SGludHM7XG4gICAgICBwZXJzaXN0U2F2ZSh7IHNob3dIaW50czogdGhpcy5zaG93SGludHMgfSk7XG4gICAgICB0aGlzLnJlZnJlc2hIdWRUZXh0cygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXRlQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDExKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGF1ZGlvTWFuYWdlci5pc011dGVkKCkgPyAnU0ZYOiBPRkYnIDogJ1NGWDogT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzY3ZThmOScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTMpO1xuICAgIHRoaXMubXV0ZUJ0blpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDEwMCwgNDQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KS5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy5tdXRlQnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gYXVkaW9NYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICAgIHBlcnNpc3RTYXZlKHsgbXV0ZWQgfSk7XG4gICAgICB0aGlzLm11dGVCdG5UZXh0LnNldFRleHQobXV0ZWQgPyAnU0ZYOiBPRkYnIDogJ1NGWDogT04nKTtcbiAgICB9KTtcblxuICAgIC8vIFRvYXN0ICYgQ2VsZWJyYXRpb24gQmFubmVyXG4gICAgdGhpcy50b2FzdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmVmMDhhJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzA3MTQyNicsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTIsIHk6IDYgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgzNSlcbiAgICAgIC5zZXRBbHBoYSgwKTtcblxuICAgIHRoaXMuYmFubmVyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmJhbm5lclRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVEFCTEUgQVRPTSBMT0NLRUQhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgICBzdHJva2U6ICcjMDMxMDFkJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDQxKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuYmFubmVyU3ViID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzY3ZThmOScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNDEpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBNYWduZXRpYyBUb25ncyBjdXJzb3Igc3ByaXRlICh0aXAgaXMgYXQgdXBwZXItcmlnaHQgb2YgaW1hZ2U6IG9yaWdpbiAwLjg2LCAwLjE0KVxuICAgIHRoaXMudG9uZ3NTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICd0b25ncycpXG4gICAgICAuc2V0T3JpZ2luKDAuODYsIDAuMTQpXG4gICAgICAuc2V0RGVwdGgoMzIpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBHbG9iYWwgcG9pbnRlciBldmVudHMgZm9yIGRyYWdnaW5nLCBjaGFtYmVyIHBpY2t1cCwgYW5kIG1hZ25ldGljIHRvbmdzIHRyYWNraW5nXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlclBvcy54ID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5wb2ludGVyUG9zLnkgPSBwb2ludGVyLnk7XG4gICAgICB0aGlzLnBvaW50ZXJBY3RpdmUgPSB0cnVlO1xuICAgICAgaWYgKHRoaXMuZHJhZ1N0YXRlKSB7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXRlLmN1cnJlbnRYID0gcG9pbnRlci54O1xuICAgICAgICB0aGlzLmRyYWdTdGF0ZS5jdXJyZW50WSA9IHBvaW50ZXIueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5kcmFnU3RhdGUuc3RhcnRYLCB0aGlzLmRyYWdTdGF0ZS5zdGFydFksIHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgaWYgKGRpc3QgPiAxMCkge1xuICAgICAgICAgIHRoaXMuZHJhZ1N0YXRlLm1vdmVkID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmRyYWdTdGF0ZS5zcHJpdGUuc2V0UG9zaXRpb24ocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgICB0aGlzLmRyYWdTdGF0ZS5sYWJlbC5zZXRQb3NpdGlvbihwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnBvaW50ZXJQb3MueCA9IHBvaW50ZXIueDtcbiAgICAgIHRoaXMucG9pbnRlclBvcy55ID0gcG9pbnRlci55O1xuICAgICAgdGhpcy5wb2ludGVyQWN0aXZlID0gdHJ1ZTtcbiAgICAgIGlmICh0aGlzLnN0YWJpbGl6aW5nIHx8IHRoaXMuZ2FtZU92ZXJUcmlnZ2VyZWQgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLmRyYWdTdGF0ZSkgcmV0dXJuOyAvLyBhbHJlYWR5IHN0YXJ0ZWQgZnJvbSBhIHdlbGxcblxuICAgICAgLy8gQ2hlY2sgaWYgY2xpY2tpbmcgYW4gZXhpc3RpbmcgcGFydGljbGUgaW4gdGhlIGNoYW1iZXIgdG8gZ3JhYiBvciByaWdodC1jbGljayByZW1vdmVcbiAgICAgIGNvbnN0IGhpdCA9IHRoaXMuZmluZENoYW1iZXJQYXJ0aWNsZUF0KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGlmIChoaXQpIHtcbiAgICAgICAgaWYgKHBvaW50ZXIucmlnaHRCdXR0b25Eb3duKCkpIHtcbiAgICAgICAgICB0aGlzLnJlbW92ZVNwZWNpZmljUGFydGljbGUoaGl0LmtpbmQsIGhpdC5pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zdGFydERyYWdGcm9tQ2hhbWJlcihoaXQua2luZCwgaGl0LmlkLCBwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdTdGF0ZSkgcmV0dXJuO1xuICAgICAgdGhpcy5maW5pc2hEcmFnKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVAnLCAoKSA9PiB0aGlzLnF1aWNrQWRkUGFydGljbGUoJ3Byb3RvbicpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1OJywgKCkgPT4gdGhpcy5xdWlja0FkZFBhcnRpY2xlKCduZXV0cm9uJykpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUUnLCAoKSA9PiB0aGlzLnF1aWNrQWRkUGFydGljbGUoJ2VsZWN0cm9uJykpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVInLCAoKSA9PiB0aGlzLnB1cmdlQWxsUGFydGljbGVzKHRydWUpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1IJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaG93SGludHMgPSAhdGhpcy5zaG93SGludHM7XG4gICAgICBwZXJzaXN0U2F2ZSh7IHNob3dIaW50czogdGhpcy5zaG93SGludHMgfSk7XG4gICAgICB0aGlzLnJlZnJlc2hIdWRUZXh0cygpO1xuICAgIH0pO1xuXG4gICAgLy8gQXV0by1zYXZlIGxpZmVjeWNsZVxuICAgIHRoaXMudW5zdWJBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHtcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RTdGFnZTogdGhpcy5zdGFnZUluZGV4LFxuICAgICAgbXV0ZWQ6IGF1ZGlvTWFuYWdlci5pc011dGVkKCksXG4gICAgICBzaG93SGludHM6IHRoaXMuc2hvd0hpbnRzLFxuICAgIH0pKTtcblxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlZnJlc2hBbmFseXNpcygpO1xuXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICAgIGlmICh0aGlzLnVuc3ViQXV0b1NhdmUpIHtcbiAgICAgICAgdGhpcy51bnN1YkF1dG9TYXZlKCk7XG4gICAgICAgIHRoaXMudW5zdWJBdXRvU2F2ZSA9IG51bGw7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3Qgc2F2ZSA9IGdldENhY2hlZFNhdmUoKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiAncGxheWluZycsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgoc2F2ZS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgbGl2ZXM6IHRoaXMuc3RhYmlsaXR5ID4gMCA/IDEgOiAwLFxuICAgICAgc3RhZ2U6IHRoaXMuc3RhZ2VJbmRleCArIDEsXG4gICAgICB0b3RhbFN0YWdlczogVEFSR0VUX0FUT01TLmxlbmd0aCxcbiAgICAgIHN0YWJpbGl0eTogTWF0aC5yb3VuZCh0aGlzLnN0YWJpbGl0eSksXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgdmljdG9yeTogZmFsc2UsXG4gICAgICB0YXJnZXQ6IHtcbiAgICAgICAgbmFtZTogdGhpcy5hY3RpdmVUYXJnZXQubmFtZSxcbiAgICAgICAgc3ltYm9sOiB0aGlzLmFjdGl2ZVRhcmdldC5zeW1ib2wsXG4gICAgICAgIHA6IHRoaXMuYWN0aXZlVGFyZ2V0LnosXG4gICAgICAgIG46IHRoaXMuYWN0aXZlVGFyZ2V0Lm4sXG4gICAgICAgIGU6IHRoaXMuYWN0aXZlVGFyZ2V0LmUsXG4gICAgICAgIG1hc3M6IHRoaXMuYWN0aXZlVGFyZ2V0Lm1hc3MsXG4gICAgICB9LFxuICAgICAgY3VycmVudDoge1xuICAgICAgICBwOiB0aGlzLmFuYWx5c2lzLnAsXG4gICAgICAgIG46IHRoaXMuYW5hbHlzaXMubixcbiAgICAgICAgZTogdGhpcy5hbmFseXNpcy5lLFxuICAgICAgICBzeW1ib2w6IHRoaXMuYW5hbHlzaXMuc3ltYm9sLFxuICAgICAgICBtYXNzOiB0aGlzLmFuYWx5c2lzLm1hc3NOdW1iZXIsXG4gICAgICAgIGNoYXJnZTogdGhpcy5hbmFseXNpcy5uZXRDaGFyZ2UsXG4gICAgICAgIGlzUmFkaW9hY3RpdmU6IHRoaXMuYW5hbHlzaXMuaXNSYWRpb2FjdGl2ZSxcbiAgICAgIH0sXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnBvaW50ZXJQb3MueCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5wb2ludGVyUG9zLnkpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgcHVibGljIHF1aWNrQWRkUGFydGljbGUodHlwZTogUGFydGljbGVUeXBlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhYmlsaXppbmcgfHwgdGhpcy5nYW1lT3ZlclRyaWdnZXJlZCB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGlmICh0eXBlID09PSAncHJvdG9uJyB8fCB0eXBlID09PSAnbmV1dHJvbicpIHtcbiAgICAgIGNvbnN0IGNvdW50ID0gdGhpcy5udWNsZW9ucy5sZW5ndGg7XG4gICAgICBpZiAoY291bnQgPj0gNDApIHtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoJ05VQ0xFVVMgQVQgQ0FQQUNJVFknKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5zcGF3bk51Y2xlb24odHlwZSwgdGhpcy5hcmVuYVggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNCwgdGhpcy5hcmVuYVkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHNoZWxsQ291bnRzID0gdGhpcy5nZXRTaGVsbENvdW50cygpO1xuICAgICAgY29uc3Qgc2hlbGwgPSBnZXROZXh0T3BlblNoZWxsKHNoZWxsQ291bnRzKTtcbiAgICAgIGlmIChzaGVsbCA8IDApIHtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoJ0FMTCBFTEVDVFJPTiBTSEVMTFMgRlVMTCcpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLnNwYXduRWxlY3Ryb24oc2hlbGwsIE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMik7XG4gICAgfVxuICAgIHRoaXMucmVmcmVzaEFuYWx5c2lzKCk7XG4gIH1cblxuICBwdWJsaWMgcHVyZ2VBbGxQYXJ0aWNsZXModXNlclRyaWdnZXJlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YWJpbGl6aW5nIHx8IHRoaXMuZ2FtZU92ZXJUcmlnZ2VyZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5udWNsZW9ucy5sZW5ndGggPT09IDAgJiYgdGhpcy5lbGVjdHJvbnMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubnVjbGVvbnMpIHtcbiAgICAgIG4uc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIG4ubGFiZWwuZGVzdHJveSgpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGUgb2YgdGhpcy5lbGVjdHJvbnMpIHtcbiAgICAgIGUuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGUubGFiZWwuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLm51Y2xlb25zID0gW107XG4gICAgdGhpcy5lbGVjdHJvbnMgPSBbXTtcbiAgICB0aGlzLnB1cmdlV2F2ZVJhZGl1cyA9IDEyO1xuICAgIHRoaXMucHVyZ2VDaGFyZ2UgPSAwO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5KCdwdXJnZScpO1xuICAgIGlmICh1c2VyVHJpZ2dlcmVkKSB7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnQ0hBTUJFUiBQVVJHRUQnKTtcbiAgICB9XG4gICAgdGhpcy5yZWZyZXNoQW5hbHlzaXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2hlbGxDb3VudHMoKTogW251bWJlciwgbnVtYmVyLCBudW1iZXJdIHtcbiAgICBjb25zdCBjb3VudHM6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSA9IFswLCAwLCAwXTtcbiAgICBmb3IgKGNvbnN0IGUgb2YgdGhpcy5lbGVjdHJvbnMpIHtcbiAgICAgIGlmIChlLnNoZWxsID49IDAgJiYgZS5zaGVsbCA8PSAyKSBjb3VudHNbZS5zaGVsbF0rKztcbiAgICB9XG4gICAgcmV0dXJuIGNvdW50cztcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGFydGljbGVWaXN1YWwodHlwZTogUGFydGljbGVUeXBlLCB4OiBudW1iZXIsIHk6IG51bWJlciwgZGVwdGg6IG51bWJlcik6IHsgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7IGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB9IHtcbiAgICBjb25zdCBzaXplID0gdHlwZSA9PT0gJ2VsZWN0cm9uJyA/IHRoaXMuZWxlY3Ryb25EaXNwbGF5U2l6ZSA6IHRoaXMucGFydGljbGVEaXNwbGF5U2l6ZTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCB0eXBlKS5zZXRTY2FsZShzaXplIC8gMjU2KS5zZXREZXB0aChkZXB0aCk7XG4gICAgY29uc3Qgc3ltID0gdHlwZSA9PT0gJ3Byb3RvbicgPyAnKycgOiB0eXBlID09PSAnbmV1dHJvbicgPyAnMCcgOiAnXHUyMjEyJztcbiAgICBjb25zdCBjb2xvciA9IHR5cGUgPT09ICdwcm90b24nID8gJyNmZmZiZWInIDogdHlwZSA9PT0gJ25ldXRyb24nID8gJyNmOGZhZmMnIDogJyNlY2ZlZmYnO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHN5bSwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiB0eXBlID09PSAnZWxlY3Ryb24nID8gJzE0cHgnIDogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwMzBiMTYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoZGVwdGggKyAwLjEpO1xuICAgIHJldHVybiB7IHNwcml0ZSwgbGFiZWwgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25OdWNsZW9uKHR5cGU6ICdwcm90b24nIHwgJ25ldXRyb24nLCB4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHsgc3ByaXRlLCBsYWJlbCB9ID0gdGhpcy5jcmVhdGVQYXJ0aWNsZVZpc3VhbCh0eXBlLCB4LCB5LCA4KTtcbiAgICB0aGlzLm51Y2xlb25zLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dEVudGl0eUlkKyssXG4gICAgICB0eXBlLFxuICAgICAgc3ByaXRlLFxuICAgICAgbGFiZWwsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHRhcmdldFg6IHRoaXMuYXJlbmFYLFxuICAgICAgdGFyZ2V0WTogdGhpcy5hcmVuYVksXG4gICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgIH0pO1xuICAgIHRoaXMucmVjb21wdXRlTnVjbGV1c1BhY2tpbmcoKTtcbiAgICBhdWRpb01hbmFnZXIucGxheSh0eXBlID09PSAncHJvdG9uJyA/ICdwbGFjZV9wcm90b24nIDogJ3BsYWNlX25ldXRyb24nKTtcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciAhPT0gJ3VuZGVmaW5lZCcgJiYgbmF2aWdhdG9yLnZpYnJhdGUpIHtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlKDEyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRWxlY3Ryb24oc2hlbGw6IG51bWJlciwgYW5nbGU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLnNoZWxsUmFkaWlbc2hlbGxdO1xuICAgIGNvbnN0IHggPSB0aGlzLmFyZW5hWCArIE1hdGguY29zKGFuZ2xlKSAqIHI7XG4gICAgY29uc3QgeSA9IHRoaXMuYXJlbmFZICsgTWF0aC5zaW4oYW5nbGUpICogcjtcbiAgICBjb25zdCB7IHNwcml0ZSwgbGFiZWwgfSA9IHRoaXMuY3JlYXRlUGFydGljbGVWaXN1YWwoJ2VsZWN0cm9uJywgeCwgeSwgOSk7XG4gICAgdGhpcy5lbGVjdHJvbnMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0RW50aXR5SWQrKyxcbiAgICAgIHNoZWxsLFxuICAgICAgc3ByaXRlLFxuICAgICAgbGFiZWwsXG4gICAgICBhbmdsZSxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgIH0pO1xuICAgIHRoaXMucmViYWxhbmNlU2hlbGxBbmdsZXMoc2hlbGwpO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5KCdwbGFjZV9lbGVjdHJvbicpO1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoMTApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlTnVjbGV1c1BhY2tpbmcoKTogdm9pZCB7XG4gICAgY29uc3QgY291bnQgPSB0aGlzLm51Y2xlb25zLmxlbmd0aDtcbiAgICBjb25zdCBzcGFjaW5nID0gTWF0aC5tYXgoMTIsIHRoaXMucGFydGljbGVEaXNwbGF5U2l6ZSAqIDAuNDQpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgbiA9IHRoaXMubnVjbGVvbnNbaV07XG4gICAgICBpZiAoaSA9PT0gMCkge1xuICAgICAgICBuLnRhcmdldFggPSB0aGlzLmFyZW5hWDtcbiAgICAgICAgbi50YXJnZXRZID0gdGhpcy5hcmVuYVk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCByID0gTWF0aC5taW4odGhpcy5udWNsZXVzUiAtIDEyLCBNYXRoLnNxcnQoaSkgKiBzcGFjaW5nKTtcbiAgICAgICAgY29uc3QgYSA9IGkgKiAyLjM5OTk2MzI7IC8vIEdvbGRlbiBhbmdsZSBmb3IgY3Jpc3AgY2lyY3VsYXIgcGFja2luZ1xuICAgICAgICBuLnRhcmdldFggPSB0aGlzLmFyZW5hWCArIE1hdGguY29zKGEpICogcjtcbiAgICAgICAgbi50YXJnZXRZID0gdGhpcy5hcmVuYVkgKyBNYXRoLnNpbihhKSAqIHI7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWJhbGFuY2VTaGVsbEFuZ2xlcyhzaGVsbDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaW5TaGVsbCA9IHRoaXMuZWxlY3Ryb25zLmZpbHRlcigoZSkgPT4gZS5zaGVsbCA9PT0gc2hlbGwpO1xuICAgIGlmIChpblNoZWxsLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IGJhc2VBbmdsZSA9IGluU2hlbGxbMF0uYW5nbGU7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBpblNoZWxsLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpblNoZWxsW2ldLmFuZ2xlID0gYmFzZUFuZ2xlICsgKGkgLyBpblNoZWxsLmxlbmd0aCkgKiBNYXRoLlBJICogMjtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbW92ZU9uZVBhcnRpY2xlKHR5cGU6IFBhcnRpY2xlVHlwZSk6IHZvaWQge1xuICAgIGlmICh0eXBlID09PSAncHJvdG9uJyB8fCB0eXBlID09PSAnbmV1dHJvbicpIHtcbiAgICAgIGZvciAobGV0IGkgPSB0aGlzLm51Y2xlb25zLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICAgIGlmICh0aGlzLm51Y2xlb25zW2ldLnR5cGUgPT09IHR5cGUpIHtcbiAgICAgICAgICB0aGlzLnJlbW92ZVNwZWNpZmljUGFydGljbGUoJ251Y2xlb24nLCB0aGlzLm51Y2xlb25zW2ldLmlkKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuZWxlY3Ryb25zLmxlbmd0aCA+IDApIHtcbiAgICAgIC8vIFJlbW92ZSBmcm9tIG91dGVybW9zdCBvY2N1cGllZCBzaGVsbCBmaXJzdFxuICAgICAgbGV0IGJlc3QgPSB0aGlzLmVsZWN0cm9uc1t0aGlzLmVsZWN0cm9ucy5sZW5ndGggLSAxXTtcbiAgICAgIGZvciAoY29uc3QgZSBvZiB0aGlzLmVsZWN0cm9ucykge1xuICAgICAgICBpZiAoZS5zaGVsbCA+PSBiZXN0LnNoZWxsKSBiZXN0ID0gZTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVtb3ZlU3BlY2lmaWNQYXJ0aWNsZSgnZWxlY3Ryb24nLCBiZXN0LmlkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbW92ZVNwZWNpZmljUGFydGljbGUoa2luZDogJ251Y2xlb24nIHwgJ2VsZWN0cm9uJywgaWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChraW5kID09PSAnbnVjbGVvbicpIHtcbiAgICAgIGNvbnN0IGlkeCA9IHRoaXMubnVjbGVvbnMuZmluZEluZGV4KChuKSA9PiBuLmlkID09PSBpZCk7XG4gICAgICBpZiAoaWR4ID49IDApIHtcbiAgICAgICAgY29uc3QgbiA9IHRoaXMubnVjbGVvbnNbaWR4XTtcbiAgICAgICAgbi5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICBuLmxhYmVsLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5udWNsZW9ucy5zcGxpY2UoaWR4LCAxKTtcbiAgICAgICAgdGhpcy5yZWNvbXB1dGVOdWNsZXVzUGFja2luZygpO1xuICAgICAgICBhdWRpb01hbmFnZXIucGxheSgncmVtb3ZlJyk7XG4gICAgICAgIHRoaXMucmVmcmVzaEFuYWx5c2lzKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGlkeCA9IHRoaXMuZWxlY3Ryb25zLmZpbmRJbmRleCgoZSkgPT4gZS5pZCA9PT0gaWQpO1xuICAgICAgaWYgKGlkeCA+PSAwKSB7XG4gICAgICAgIGNvbnN0IGUgPSB0aGlzLmVsZWN0cm9uc1tpZHhdO1xuICAgICAgICBjb25zdCBzaGVsbCA9IGUuc2hlbGw7XG4gICAgICAgIGUuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgZS5sYWJlbC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZWxlY3Ryb25zLnNwbGljZShpZHgsIDEpO1xuICAgICAgICB0aGlzLnJlYmFsYW5jZVNoZWxsQW5nbGVzKHNoZWxsKTtcbiAgICAgICAgYXVkaW9NYW5hZ2VyLnBsYXkoJ3JlbW92ZScpO1xuICAgICAgICB0aGlzLnJlZnJlc2hBbmFseXNpcygpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluZENoYW1iZXJQYXJ0aWNsZUF0KHg6IG51bWJlciwgeTogbnVtYmVyKTogeyBraW5kOiAnbnVjbGVvbicgfCAnZWxlY3Ryb24nOyBpZDogbnVtYmVyIH0gfCBudWxsIHtcbiAgICAvLyBDaGVjayBlbGVjdHJvbnMgZmlyc3QgKHNtYWxsZXIsIG9uIG91dGVyIHJpbmdzKVxuICAgIGZvciAobGV0IGkgPSB0aGlzLmVsZWN0cm9ucy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZSA9IHRoaXMuZWxlY3Ryb25zW2ldO1xuICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oeCwgeSwgZS54LCBlLnkpIDw9IHRoaXMuZWxlY3Ryb25EaXNwbGF5U2l6ZSAqIDAuNzIpIHtcbiAgICAgICAgcmV0dXJuIHsga2luZDogJ2VsZWN0cm9uJywgaWQ6IGUuaWQgfTtcbiAgICAgIH1cbiAgICB9XG4gICAgLy8gQ2hlY2sgbnVjbGVvbnNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5udWNsZW9ucy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgbiA9IHRoaXMubnVjbGVvbnNbaV07XG4gICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih4LCB5LCBuLngsIG4ueSkgPD0gdGhpcy5wYXJ0aWNsZURpc3BsYXlTaXplICogMC42NSkge1xuICAgICAgICByZXR1cm4geyBraW5kOiAnbnVjbGVvbicsIGlkOiBuLmlkIH07XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydERyYWdOZXcodHlwZTogUGFydGljbGVUeXBlLCB4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHsgc3ByaXRlLCBsYWJlbCB9ID0gdGhpcy5jcmVhdGVQYXJ0aWNsZVZpc3VhbCh0eXBlLCB4LCB5LCAzMCk7XG4gICAgc3ByaXRlLnNldFNjYWxlKChzcHJpdGUuc2NhbGVYKSAqIDEuMTUpO1xuICAgIHRoaXMuZHJhZ1N0YXRlID0ge1xuICAgICAgdHlwZSxcbiAgICAgIGZyb21DaGFtYmVyOiBmYWxzZSxcbiAgICAgIHNwcml0ZSxcbiAgICAgIGxhYmVsLFxuICAgICAgc3RhcnRYOiB4LFxuICAgICAgc3RhcnRZOiB5LFxuICAgICAgY3VycmVudFg6IHgsXG4gICAgICBjdXJyZW50WTogeSxcbiAgICAgIG1vdmVkOiBmYWxzZSxcbiAgICB9O1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5KCdwaWNrdXAnKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnREcmFnRnJvbUNoYW1iZXIoa2luZDogJ251Y2xlb24nIHwgJ2VsZWN0cm9uJywgaWQ6IG51bWJlciwgeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgdHlwZTogUGFydGljbGVUeXBlID0gJ2VsZWN0cm9uJztcbiAgICBpZiAoa2luZCA9PT0gJ251Y2xlb24nKSB7XG4gICAgICBjb25zdCBpZHggPSB0aGlzLm51Y2xlb25zLmZpbmRJbmRleCgobikgPT4gbi5pZCA9PT0gaWQpO1xuICAgICAgaWYgKGlkeCA8IDApIHJldHVybjtcbiAgICAgIGNvbnN0IG4gPSB0aGlzLm51Y2xlb25zW2lkeF07XG4gICAgICB0eXBlID0gbi50eXBlO1xuICAgICAgbi5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgbi5sYWJlbC5kZXN0cm95KCk7XG4gICAgICB0aGlzLm51Y2xlb25zLnNwbGljZShpZHgsIDEpO1xuICAgICAgdGhpcy5yZWNvbXB1dGVOdWNsZXVzUGFja2luZygpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBpZHggPSB0aGlzLmVsZWN0cm9ucy5maW5kSW5kZXgoKGUpID0+IGUuaWQgPT09IGlkKTtcbiAgICAgIGlmIChpZHggPCAwKSByZXR1cm47XG4gICAgICBjb25zdCBlID0gdGhpcy5lbGVjdHJvbnNbaWR4XTtcbiAgICAgIGNvbnN0IHNoZWxsID0gZS5zaGVsbDtcbiAgICAgIGUuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGUubGFiZWwuZGVzdHJveSgpO1xuICAgICAgdGhpcy5lbGVjdHJvbnMuc3BsaWNlKGlkeCwgMSk7XG4gICAgICB0aGlzLnJlYmFsYW5jZVNoZWxsQW5nbGVzKHNoZWxsKTtcbiAgICB9XG5cbiAgICBjb25zdCB7IHNwcml0ZSwgbGFiZWwgfSA9IHRoaXMuY3JlYXRlUGFydGljbGVWaXN1YWwodHlwZSwgeCwgeSwgMzApO1xuICAgIHNwcml0ZS5zZXRTY2FsZShzcHJpdGUuc2NhbGVYICogMS4xNSk7XG4gICAgdGhpcy5kcmFnU3RhdGUgPSB7XG4gICAgICB0eXBlLFxuICAgICAgZnJvbUNoYW1iZXI6IHRydWUsXG4gICAgICBzb3VyY2VJZDogaWQsXG4gICAgICBzcHJpdGUsXG4gICAgICBsYWJlbCxcbiAgICAgIHN0YXJ0WDogeCxcbiAgICAgIHN0YXJ0WTogeSxcbiAgICAgIGN1cnJlbnRYOiB4LFxuICAgICAgY3VycmVudFk6IHksXG4gICAgICBtb3ZlZDogZmFsc2UsXG4gICAgfTtcbiAgICBhdWRpb01hbmFnZXIucGxheSgncGlja3VwJyk7XG4gICAgdGhpcy5yZWZyZXNoQW5hbHlzaXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoRHJhZyh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGRyYWcgPSB0aGlzLmRyYWdTdGF0ZTtcbiAgICBpZiAoIWRyYWcpIHJldHVybjtcbiAgICB0aGlzLmRyYWdTdGF0ZSA9IG51bGw7XG4gICAgZHJhZy5zcHJpdGUuZGVzdHJveSgpO1xuICAgIGRyYWcubGFiZWwuZGVzdHJveSgpO1xuXG4gICAgY29uc3QgZGlzdFRvQ2VudGVyID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih4LCB5LCB0aGlzLmFyZW5hWCwgdGhpcy5hcmVuYVkpO1xuXG4gICAgLy8gUXVpY2stdGFwIG9uIGEgZGlzcGVuc2VyIHdlbGwgYXV0by1wbGFjZXMgaW50byB0aGUgdmFsaWQgem9uZVxuICAgIGlmICghZHJhZy5mcm9tQ2hhbWJlciAmJiAhZHJhZy5tb3ZlZCkge1xuICAgICAgdGhpcy5xdWlja0FkZFBhcnRpY2xlKGRyYWcudHlwZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUXVpY2stdGFwIG9uIGFuIGFscmVhZHkgcGxhY2VkIHBhcnRpY2xlIHJlbW92ZXMgaXRcbiAgICBpZiAoZHJhZy5mcm9tQ2hhbWJlciAmJiAhZHJhZy5tb3ZlZCkge1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXkoJ3JlbW92ZScpO1xuICAgICAgdGhpcy5yZWZyZXNoQW5hbHlzaXMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBEcm9wcGVkIG91dHNpZGUgdGhlIGNvbnRhaW5tZW50IHJpbmcgLT4gZGlzY2FyZC9lamVjdFxuICAgIGlmIChkaXN0VG9DZW50ZXIgPiB0aGlzLmNvbnRhaW5tZW50UiArIDI0KSB7XG4gICAgICBhdWRpb01hbmFnZXIucGxheSgncmVtb3ZlJyk7XG4gICAgICB0aGlzLnJlZnJlc2hBbmFseXNpcygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChkcmFnLnR5cGUgPT09ICdwcm90b24nIHx8IGRyYWcudHlwZSA9PT0gJ25ldXRyb24nKSB7XG4gICAgICAvLyBTbmFwIGludG8gbnVjbGV1c1xuICAgICAgaWYgKHRoaXMubnVjbGVvbnMubGVuZ3RoID49IDQwKSB7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KCdOVUNMRVVTIEFUIENBUEFDSVRZJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3Bhd25OdWNsZW9uKGRyYWcudHlwZSwgeCwgeSk7XG4gICAgICB0aGlzLnJlZnJlc2hBbmFseXNpcygpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBFbGVjdHJvbjogc25hcCB0byBuZWFyZXN0IG9wZW4gc2hlbGwsIG9yIGxvd2VzdCBvcGVuIHNoZWxsIGlmIGRyb3BwZWQgbmVhciBudWNsZXVzXG4gICAgICBjb25zdCBzaGVsbENvdW50cyA9IHRoaXMuZ2V0U2hlbGxDb3VudHMoKTtcbiAgICAgIGxldCBjaG9zZW5TaGVsbCA9IC0xO1xuICAgICAgbGV0IGJlc3REZWx0YSA9IEluZmluaXR5O1xuICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPCAzOyBzKyspIHtcbiAgICAgICAgaWYgKHNoZWxsQ291bnRzW3NdIDwgU0hFTExfQ0FQQUNJVElFU1tzXSkge1xuICAgICAgICAgIGNvbnN0IGQgPSBNYXRoLmFicyhkaXN0VG9DZW50ZXIgLSB0aGlzLnNoZWxsUmFkaWlbc10pO1xuICAgICAgICAgIGlmIChkIDwgYmVzdERlbHRhKSB7XG4gICAgICAgICAgICBiZXN0RGVsdGEgPSBkO1xuICAgICAgICAgICAgY2hvc2VuU2hlbGwgPSBzO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKGNob3NlblNoZWxsIDwgMCkge1xuICAgICAgICB0aGlzLnNob3dUb2FzdCgnQUxMIFNIRUxMUyBGVUxMJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMih5IC0gdGhpcy5hcmVuYVksIHggLSB0aGlzLmFyZW5hWCk7XG4gICAgICB0aGlzLnNwYXduRWxlY3Ryb24oY2hvc2VuU2hlbGwsIGFuZ2xlKTtcbiAgICAgIHRoaXMucmVmcmVzaEFuYWx5c2lzKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoQW5hbHlzaXMoKTogdm9pZCB7XG4gICAgbGV0IHAgPSAwO1xuICAgIGxldCBuID0gMDtcbiAgICBmb3IgKGNvbnN0IG51YyBvZiB0aGlzLm51Y2xlb25zKSB7XG4gICAgICBpZiAobnVjLnR5cGUgPT09ICdwcm90b24nKSBwKys7XG4gICAgICBlbHNlIG4rKztcbiAgICB9XG4gICAgY29uc3QgZSA9IHRoaXMuZWxlY3Ryb25zLmxlbmd0aDtcbiAgICB0aGlzLmFuYWx5c2lzID0gYW5hbHl6ZUF0b20ocCwgbiwgZSwgdGhpcy5hY3RpdmVUYXJnZXQpO1xuICAgIHRoaXMucmVmcmVzaEh1ZFRleHRzKCk7XG5cbiAgICBpZiAodGhpcy5hbmFseXNpcy5pc0V4YWN0TWF0Y2ggJiYgIXRoaXMuc3RhYmlsaXppbmcgJiYgIXRoaXMuZ2FtZU92ZXJUcmlnZ2VyZWQpIHtcbiAgICAgIHRoaXMudHJpZ2dlckF0b21TdGFiaWxpemVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSHVkVGV4dHMoKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMuYWN0aXZlVGFyZ2V0O1xuICAgIGNvbnN0IGEgPSB0aGlzLmFuYWx5c2lzO1xuXG4gICAgdGhpcy50YXJnZXRTeW1ib2xUZXh0LnNldFRleHQodC5zeW1ib2wpO1xuICAgIHRoaXMudGFyZ2V0TmFtZVRleHQuc2V0VGV4dCh0Lm5hbWUpO1xuICAgIHRoaXMudGFyZ2V0TWV0YVRleHQuc2V0VGV4dChgWj0ke3Quen0gIE1BU1M9JHt0Lm1hc3N9YCk7XG5cbiAgICBpZiAodGhpcy5zaG93SGludHMpIHtcbiAgICAgIHRoaXMudGFyZ2V0SGludHNUZXh0LnNldFRleHQoYE5FRUQ6ICR7dC56fXArICAke3Qubn1uMCAgJHt0LmV9ZS1gKS5zZXRDb2xvcignIzY3ZThmOScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRhcmdldEhpbnRzVGV4dC5zZXRUZXh0KCdISU5UUyBPRkYgKCsyNTAgQk9OVVMpJykuc2V0Q29sb3IoJyNmYmJmMjQnKTtcbiAgICB9XG4gICAgdGhpcy5oaW50QnRuVGV4dC5zZXRUZXh0KHRoaXMuc2hvd0hpbnRzID8gJ0hJTlRTOiBPTicgOiAnSElOVFM6IE9GRicpO1xuXG4gICAgdGhpcy5zdGFnZVNjb3JlVGV4dC5zZXRUZXh0KGBBVE9NICR7dGhpcy5zdGFnZUluZGV4ICsgMX0vJHtUQVJHRVRfQVRPTVMubGVuZ3RofSAgIFNDT1JFICR7dGhpcy5zY29yZS50b0xvY2FsZVN0cmluZygpfWApO1xuICAgIHRoaXMubGl2ZVN5bWJvbFRleHQuc2V0VGV4dChhLnN5bWJvbCk7XG4gICAgdGhpcy5saXZlU3ltYm9sVGV4dC5zZXRDb2xvcihhLmlzUHJvdG9uTWF0Y2ggPyAnIzM0ZDM5OScgOiBhLnAgPT09IDAgPyAnIzY0NzQ4YicgOiAnI2ZiYmYyNCcpO1xuICAgIHRoaXMubGl2ZU5hbWVUZXh0LnNldFRleHQoYCR7YS5lbGVtZW50TmFtZX0ke2EucCA+IDAgPyBgLSR7YS5tYXNzTnVtYmVyfWAgOiAnJ31gKTtcbiAgICB0aGlzLmxpdmVNYXNzVGV4dC5zZXRUZXh0KGBNQVNTOiAke2EubWFzc051bWJlcn0gLyAke3QubWFzc30gICAoJHthLnB9cCAke2Eubn1uICR7YS5lfWUpYCk7XG4gICAgdGhpcy5saXZlQ2hhcmdlVGV4dC5zZXRUZXh0KGBJT046ICR7YS5jaGFyZ2VUZXh0fWApO1xuICAgIHRoaXMubGl2ZUNoYXJnZVRleHQuc2V0Q29sb3IoYS5uZXRDaGFyZ2UgPT09IDAgPyAnIzM0ZDM5OScgOiAnIzM4YmRmOCcpO1xuICAgIHRoaXMubGl2ZVN0YXR1c1RleHQuc2V0VGV4dChhLnN0YXR1c1RleHQpO1xuICAgIHRoaXMubGl2ZVN0YXR1c1RleHQuc2V0Q29sb3IoYCMke2Euc3RhdHVzQ29sb3IudG9TdHJpbmcoMTYpLnBhZFN0YXJ0KDYsICcwJyl9YCk7XG5cbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHRoaXMuc3RhYmlsaXR5KSk7XG4gICAgdGhpcy5zdGFiaWxpdHlQY3RUZXh0LnNldFRleHQoYCR7cGN0fSVgKTtcbiAgICB0aGlzLnN0YWJpbGl0eVBjdFRleHQuc2V0Q29sb3IocGN0ID4gNTAgPyAnIzM4ZThmZicgOiBwY3QgPiAyNSA/ICcjZmJiZjI0JyA6ICcjZjQzZjVlJyk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJBdG9tU3RhYmlsaXplZCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YWJpbGl6aW5nID0gdHJ1ZTtcbiAgICB0aGlzLnN0YWJpbGl6ZVRpbWVyID0gMS44NTtcbiAgICB0aGlzLnN0cmVhaysrO1xuXG4gICAgY29uc3QgYmFzZVNjb3JlID0gNDAwICsgdGhpcy5hY3RpdmVUYXJnZXQueiAqIDc1O1xuICAgIGNvbnN0IHN0YWJpbGl0eUJvbnVzID0gTWF0aC5yb3VuZCh0aGlzLnN0YWJpbGl0eSAqIDYpO1xuICAgIGNvbnN0IG5vSGludEJvbnVzID0gdGhpcy5zaG93SGludHMgPyAwIDogMjUwO1xuICAgIGNvbnN0IHN0cmVha0JvbnVzID0gKHRoaXMuc3RyZWFrIC0gMSkgKiAxMDA7XG4gICAgY29uc3QgdG90YWxCdXJzdCA9IGJhc2VTY29yZSArIHN0YWJpbGl0eUJvbnVzICsgbm9IaW50Qm9udXMgKyBzdHJlYWtCb251cztcbiAgICB0aGlzLnNjb3JlICs9IHRvdGFsQnVyc3Q7XG5cbiAgICBwZXJzaXN0U2F2ZSh7XG4gICAgICBoaWdoU2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBiZXN0U3RhZ2U6IE1hdGgubWF4KGdldENhY2hlZFNhdmUoKS5iZXN0U3RhZ2UsIHRoaXMuc3RhZ2VJbmRleCArIDEpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5yZWZyZXNoSHVkVGV4dHMoKTtcbiAgICBhdWRpb01hbmFnZXIucGxheSgnc3RhYmlsaXplJyk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uZmxhc2goMjYwLCAxMjAsIDI0MCwgMjU1LCBmYWxzZSk7XG4gICAgdGhpcy5zcGF3blN0YXJDb25mZXR0aSg0OCk7XG5cbiAgICAvLyBTaG93IGNlbGVicmF0b3J5IGJhbm5lclxuICAgIGNvbnN0IGJ3ID0gTWF0aC5taW4odGhpcy52aWV3VyAtIDQwLCA0NDApO1xuICAgIGNvbnN0IGJoID0gOTg7XG4gICAgdGhpcy5iYW5uZXJCZy5jbGVhcigpO1xuICAgIHRoaXMuYmFubmVyQmcuZmlsbFN0eWxlKDB4MDUxNTI2LCAwLjkyKTtcbiAgICB0aGlzLmJhbm5lckJnLmZpbGxSb3VuZGVkUmVjdCh0aGlzLmFyZW5hWCAtIGJ3IC8gMiwgdGhpcy5hcmVuYVkgLSBiaCAvIDIsIGJ3LCBiaCwgMTQpO1xuICAgIHRoaXMuYmFubmVyQmcubGluZVN0eWxlKDIuNSwgMHhmZWYwOGEsIDEpO1xuICAgIHRoaXMuYmFubmVyQmcuc3Ryb2tlUm91bmRlZFJlY3QodGhpcy5hcmVuYVggLSBidyAvIDIsIHRoaXMuYXJlbmFZIC0gYmggLyAyLCBidywgYmgsIDE0KTtcbiAgICB0aGlzLmJhbm5lckJnLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICB0aGlzLmJhbm5lclRpdGxlLnNldFRleHQoYCR7dGhpcy5hY3RpdmVUYXJnZXQubmFtZS50b1VwcGVyQ2FzZSgpfSBTVEFCSUxJWkVEIWApLnNldFBvc2l0aW9uKHRoaXMuYXJlbmFYLCB0aGlzLmFyZW5hWSAtIDE2KS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuYmFubmVyU3ViXG4gICAgICAuc2V0VGV4dChgKyR7dG90YWxCdXJzdC50b0xvY2FsZVN0cmluZygpfSBQVFMke25vSGludEJvbnVzID4gMCA/ICcgKE5PLUhJTlQgQk9OVVMhKScgOiAnJ31gKVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMuYXJlbmFYLCB0aGlzLmFyZW5hWSArIDIwKVxuICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VTdGFnZSgpOiB2b2lkIHtcbiAgICB0aGlzLmJhbm5lckJnLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuYmFubmVyVGl0bGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5iYW5uZXJTdWIuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBpZiAodGhpcy5zdGFnZUluZGV4ICsgMSA+PSBUQVJHRVRfQVRPTVMubGVuZ3RoKSB7XG4gICAgICAvLyBWaWN0b3J5IVxuICAgICAgcGVyc2lzdFNhdmUoeyBoaWdoU2NvcmU6IHRoaXMuc2NvcmUsIGJlc3RTdGFnZTogVEFSR0VUX0FUT01TLmxlbmd0aCB9KTtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhbWVPdmVyU2NlbmUnLCB7XG4gICAgICAgIHZpY3Rvcnk6IHRydWUsXG4gICAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICBzdGFnZXNDbGVhcmVkOiBUQVJHRVRfQVRPTVMubGVuZ3RoLFxuICAgICAgICBsYXN0QXRvbTogdGhpcy5hY3RpdmVUYXJnZXQubmFtZSxcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc3RhZ2VJbmRleCsrO1xuICAgIHRoaXMuYWN0aXZlVGFyZ2V0ID0gVEFSR0VUX0FUT01TW3RoaXMuc3RhZ2VJbmRleF07XG4gICAgdGhpcy5zdGFiaWxpdHkgPSAxMDA7XG4gICAgdGhpcy5zdGFiaWxpemluZyA9IGZhbHNlO1xuICAgIHRoaXMucHVyZ2VDaGFyZ2UgPSAwO1xuXG4gICAgLy8gQ2xlYXIgY2hhbWJlciBmb3IgbmV4dCBlbGVtZW50XG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubnVjbGVvbnMpIHtcbiAgICAgIG4uc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIG4ubGFiZWwuZGVzdHJveSgpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGUgb2YgdGhpcy5lbGVjdHJvbnMpIHtcbiAgICAgIGUuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGUubGFiZWwuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLm51Y2xlb25zID0gW107XG4gICAgdGhpcy5lbGVjdHJvbnMgPSBbXTtcblxuICAgIHRoaXMuc2hvd1RvYXN0KGBORVhUIFRBUkdFVDogJHt0aGlzLmFjdGl2ZVRhcmdldC5uYW1lLnRvVXBwZXJDYXNlKCl9YCk7XG4gICAgdGhpcy5yZWZyZXNoQW5hbHlzaXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlck1hZ25ldGljUHVyZ2VFdmVudCgpOiB2b2lkIHtcbiAgICAvLyBTaGFrZSBsb29zZSAxLTIgbWlzcGxhY2VkIHBhcnRpY2xlcyBpZiBhbnkgZXhjZXNzIGV4aXN0c1xuICAgIGNvbnN0IHQgPSB0aGlzLmFjdGl2ZVRhcmdldDtcbiAgICBjb25zdCBhID0gdGhpcy5hbmFseXNpcztcbiAgICBsZXQgZWplY3RlZCA9IDA7XG5cbiAgICBpZiAoYS5wID4gdC56KSB7XG4gICAgICB0aGlzLnJlbW92ZU9uZVBhcnRpY2xlKCdwcm90b24nKTtcbiAgICAgIGVqZWN0ZWQrKztcbiAgICB9XG4gICAgaWYgKGEubiA+IHQubiAmJiBlamVjdGVkIDwgMikge1xuICAgICAgdGhpcy5yZW1vdmVPbmVQYXJ0aWNsZSgnbmV1dHJvbicpO1xuICAgICAgZWplY3RlZCsrO1xuICAgIH1cbiAgICBpZiAoYS5lID4gdC5lICYmIGVqZWN0ZWQgPCAyKSB7XG4gICAgICB0aGlzLnJlbW92ZU9uZVBhcnRpY2xlKCdlbGVjdHJvbicpO1xuICAgICAgZWplY3RlZCsrO1xuICAgIH1cblxuICAgIC8vIElmIG5vIGV4Y2Vzcywgc2hha2UgbG9vc2UgMSByYW5kb20gcGFydGljbGUgaWYgcmFkaW9hY3RpdmVcbiAgICBpZiAoZWplY3RlZCA9PT0gMCAmJiBhLmlzUmFkaW9hY3RpdmUgJiYgdGhpcy5udWNsZW9ucy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCByYW5kID0gdGhpcy5udWNsZW9uc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiB0aGlzLm51Y2xlb25zLmxlbmd0aCldO1xuICAgICAgdGhpcy5yZW1vdmVTcGVjaWZpY1BhcnRpY2xlKCdudWNsZW9uJywgcmFuZC5pZCk7XG4gICAgICBlamVjdGVkKys7XG4gICAgfVxuXG4gICAgaWYgKGVqZWN0ZWQgPiAwKSB7XG4gICAgICB0aGlzLnB1cmdlV2F2ZVJhZGl1cyA9IDE1O1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXkoJ3B1cmdlJyk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA1KTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KGBNQUdORVRJQyBQVVJHRSEgJHtlamVjdGVkfSBQQVJUSUNMRSR7ZWplY3RlZCA+IDEgPyAnUycgOiAnJ30gU0hBS0VOIExPT1NFYCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blN0YXJDb25mZXR0aShjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZWVkID0gMTMwICsgTWF0aC5yYW5kb20oKSAqIDM0MDtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UodGhpcy5hcmVuYVgsIHRoaXMuYXJlbmFZLCAnc3Rhcl9jb25mZXR0aScpXG4gICAgICAgIC5zZXRTY2FsZSgoMTQgKyBNYXRoLnJhbmRvbSgpICogMjApIC8gMjU2KVxuICAgICAgICAuc2V0RGVwdGgoMzgpXG4gICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcbiAgICAgIHRoaXMuY29uZmV0dGkucHVzaCh7XG4gICAgICAgIHNwcml0ZTogcyxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSA0MCxcbiAgICAgICAgcm90U3BlZWQ6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDEuMSArIE1hdGgucmFuZG9tKCkgKiAwLjcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdChtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RUZXh0LnNldFRleHQobXNnKS5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSAyLjA7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gdztcbiAgICB0aGlzLnZpZXdIID0gaDtcbiAgICB0aGlzLmNvbXBhY3QgPSBoIDwgNTAwIHx8IHcgPCA5MDA7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgY29uc3Qgc2lkZVBhZCA9IHRoaXMuY29tcGFjdCA/IDEyIDogMjA7XG4gICAgY29uc3QgdG9wUGFkID0gdGhpcy5jb21wYWN0ID8gNDggOiAyMDsgLy8gRXh0cmEgdG9wIGNsZWFyYW5jZSBvbiBtb2JpbGUgbGFuZHNjYXBlIGZvciBob3N0IG1lbnVcbiAgICBjb25zdCBsZWZ0VyA9IHRoaXMuY29tcGFjdCA/IE1hdGgubWluKDIwMCwgTWF0aC5mbG9vcih3ICogMC4yNSkpIDogTWF0aC5taW4oMjU2LCBNYXRoLmZsb29yKHcgKiAwLjIyKSk7XG4gICAgY29uc3QgcmlnaHRXID0gdGhpcy5jb21wYWN0ID8gTWF0aC5taW4oMjA2LCBNYXRoLmZsb29yKHcgKiAwLjI1KSkgOiBNYXRoLm1pbigyNjYsIE1hdGguZmxvb3IodyAqIDAuMjMpKTtcblxuICAgIC8vIENlbnRlciBBcmVuYSBnZW9tZXRyeVxuICAgIGNvbnN0IGFyZW5hTGVmdCA9IHNpZGVQYWQgKyBsZWZ0VyArIDEyO1xuICAgIGNvbnN0IGFyZW5hUmlnaHQgPSB3IC0gc2lkZVBhZCAtIHJpZ2h0VyAtIDEyO1xuICAgIHRoaXMuYXJlbmFYID0gKGFyZW5hTGVmdCArIGFyZW5hUmlnaHQpIC8gMjtcbiAgICB0aGlzLmFyZW5hWSA9IGggLyAyO1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDE4MCwgYXJlbmFSaWdodCAtIGFyZW5hTGVmdCk7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTgwLCBoIC0gKHRoaXMuY29tcGFjdCA/IDI4IDogNDgpKTtcbiAgICB0aGlzLmNvbnRhaW5tZW50UiA9IE1hdGgubWluKGF2YWlsVywgYXZhaWxIKSAqIDAuNDY7XG4gICAgdGhpcy5udWNsZXVzUiA9IHRoaXMuY29udGFpbm1lbnRSICogMC4yODtcbiAgICB0aGlzLnNoZWxsUmFkaWkgPSBbdGhpcy5jb250YWlubWVudFIgKiAwLjQ5LCB0aGlzLmNvbnRhaW5tZW50UiAqIDAuNjksIHRoaXMuY29udGFpbm1lbnRSICogMC44N107XG4gICAgdGhpcy5wYXJ0aWNsZURpc3BsYXlTaXplID0gTWF0aC5tYXgoMjAsIE1hdGgubWluKDM0LCB0aGlzLmNvbnRhaW5tZW50UiAqIDAuMTQ1KSk7XG4gICAgdGhpcy5lbGVjdHJvbkRpc3BsYXlTaXplID0gTWF0aC5tYXgoMTcsIE1hdGgubWluKDI2LCB0aGlzLmNvbnRhaW5tZW50UiAqIDAuMTE1KSk7XG5cbiAgICAvLyBSZXNjYWxlIGV4aXN0aW5nIHBhcnRpY2xlcyAmIHJlY29tcHV0ZSBwYWNraW5nXG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubnVjbGVvbnMpIHtcbiAgICAgIG4uc3ByaXRlLnNldFNjYWxlKHRoaXMucGFydGljbGVEaXNwbGF5U2l6ZSAvIDI1Nik7XG4gICAgfVxuICAgIGZvciAoY29uc3QgZSBvZiB0aGlzLmVsZWN0cm9ucykge1xuICAgICAgZS5zcHJpdGUuc2V0U2NhbGUodGhpcy5lbGVjdHJvbkRpc3BsYXlTaXplIC8gMjU2KTtcbiAgICB9XG4gICAgdGhpcy5yZWNvbXB1dGVOdWNsZXVzUGFja2luZygpO1xuXG4gICAgLy8gU2hlbGwgbGFiZWxzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIHRoaXMuc2hlbGxMYWJlbHNbaV1cbiAgICAgICAgLnNldEZvbnRTaXplKHRoaXMuY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JylcbiAgICAgICAgLnNldFBvc2l0aW9uKHRoaXMuYXJlbmFYLCB0aGlzLmFyZW5hWSAtIHRoaXMuc2hlbGxSYWRpaVtpXSAtIDIpO1xuICAgIH1cblxuICAgIC8vIExlZnQgUGFuZWw6IFRhcmdldCBDYXJkICsgMyBEaXNwZW5zZXIgV2VsbHNcbiAgICBjb25zdCB0YXJnZXRIID0gdGhpcy5jb21wYWN0ID8gMTE2IDogMTU4O1xuICAgIGNvbnN0IGxlZnRYID0gc2lkZVBhZDtcbiAgICBjb25zdCB0YXJnZXRZID0gdG9wUGFkO1xuXG4gICAgdGhpcy50ZWNoTWluaVxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRYICsgbGVmdFcgLSAodGhpcy5jb21wYWN0ID8gMjYgOiAzNiksIHRhcmdldFkgKyAodGhpcy5jb21wYWN0ID8gMzAgOiAzOCkpXG4gICAgICAuc2V0U2NhbGUoKHRoaXMuY29tcGFjdCA/IDQyIDogNTYpIC8gMjU2KTtcblxuICAgIHRoaXMudGFyZ2V0SGVhZGVyVGV4dC5zZXRGb250U2l6ZSh0aGlzLmNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcpLnNldFBvc2l0aW9uKGxlZnRYICsgMTIsIHRhcmdldFkgKyA4KTtcbiAgICB0aGlzLnRhcmdldFN5bWJvbFRleHRcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmNvbXBhY3QgPyAnMzBweCcgOiAnNDBweCcpXG4gICAgICAuc2V0UG9zaXRpb24obGVmdFggKyAodGhpcy5jb21wYWN0ID8gMzQgOiA0MiksIHRhcmdldFkgKyAodGhpcy5jb21wYWN0ID8gNTAgOiA2NikpO1xuICAgIHRoaXMudGFyZ2V0TmFtZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmNvbXBhY3QgPyAnMTVweCcgOiAnMThweCcpXG4gICAgICAuc2V0UG9zaXRpb24obGVmdFggKyAodGhpcy5jb21wYWN0ID8gNjggOiA4MiksIHRhcmdldFkgKyAodGhpcy5jb21wYWN0ID8gMzQgOiA0NikpO1xuICAgIHRoaXMudGFyZ2V0TWV0YVRleHRcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0UG9zaXRpb24obGVmdFggKyAodGhpcy5jb21wYWN0ID8gNjggOiA4MiksIHRhcmdldFkgKyAodGhpcy5jb21wYWN0ID8gNTQgOiA3MikpO1xuICAgIHRoaXMudGFyZ2V0SGludHNUZXh0XG4gICAgICAuc2V0Rm9udFNpemUodGhpcy5jb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRYICsgMTIsIHRhcmdldFkgKyB0YXJnZXRIIC0gKHRoaXMuY29tcGFjdCA/IDI0IDogMzIpKTtcblxuICAgIC8vIFdlbGxzIHN0YWNrZWQgY2xlYW5seSBiZWxvdyB0YXJnZXQgY2FyZFxuICAgIGNvbnN0IHdlbGxHYXAgPSB0aGlzLmNvbXBhY3QgPyA4IDogMTI7XG4gICAgY29uc3Qgd2VsbHNUb3AgPSB0YXJnZXRZICsgdGFyZ2V0SCArICh0aGlzLmNvbXBhY3QgPyAxMCA6IDE2KTtcbiAgICBjb25zdCB3ZWxsQXZhaWxIID0gaCAtIHdlbGxzVG9wIC0gMTI7XG4gICAgY29uc3Qgd2VsbEggPSBNYXRoLm1heCg0NiwgTWF0aC5taW4oNzIsIE1hdGguZmxvb3IoKHdlbGxBdmFpbEggLSB3ZWxsR2FwICogMikgLyAzKSkpO1xuICAgIGNvbnN0IG1pbnVzVyA9IDQ0O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLndlbGxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB3ZWxsID0gdGhpcy53ZWxsc1tpXTtcbiAgICAgIHdlbGwueCA9IGxlZnRYO1xuICAgICAgd2VsbC55ID0gd2VsbHNUb3AgKyBpICogKHdlbGxIICsgd2VsbEdhcCk7XG4gICAgICB3ZWxsLncgPSBsZWZ0VyAtIG1pbnVzVyAtIDY7XG4gICAgICB3ZWxsLmggPSB3ZWxsSDtcblxuICAgICAgd2VsbC5iZy5jbGVhcigpO1xuICAgICAgd2VsbC5iZy5maWxsU3R5bGUoMHgwNzE1MjgsIDAuODgpO1xuICAgICAgd2VsbC5iZy5maWxsUm91bmRlZFJlY3Qod2VsbC54LCB3ZWxsLnksIHdlbGwudywgd2VsbC5oLCAxMCk7XG4gICAgICBjb25zdCBib3JkZXJDb2wgPSB3ZWxsLnR5cGUgPT09ICdwcm90b24nID8gMHhmYmJmMjQgOiB3ZWxsLnR5cGUgPT09ICduZXV0cm9uJyA/IDB4OTRhM2I4IDogMHgyMmQzZWU7XG4gICAgICB3ZWxsLmJnLmxpbmVTdHlsZSgxLjUsIGJvcmRlckNvbCwgMC43OCk7XG4gICAgICB3ZWxsLmJnLnN0cm9rZVJvdW5kZWRSZWN0KHdlbGwueCwgd2VsbC55LCB3ZWxsLncsIHdlbGwuaCwgMTApO1xuXG4gICAgICBjb25zdCBpY29uU2l6ZSA9IHRoaXMuY29tcGFjdCA/IDI4IDogMzY7XG4gICAgICB3ZWxsLmljb24uc2V0UG9zaXRpb24od2VsbC54ICsgKHRoaXMuY29tcGFjdCA/IDIwIDogMjYpLCB3ZWxsLnkgKyB3ZWxsLmggLyAyKS5zZXRTY2FsZShpY29uU2l6ZSAvIDI1Nik7XG4gICAgICB3ZWxsLnRpdGxlXG4gICAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcpXG4gICAgICAgIC5zZXRQb3NpdGlvbih3ZWxsLnggKyAodGhpcy5jb21wYWN0ID8gMzggOiA1MCksIHdlbGwueSArIHdlbGwuaCAqIDAuMjQpO1xuICAgICAgd2VsbC5zdWJcbiAgICAgICAgLnNldEZvbnRTaXplKHRoaXMuY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4JylcbiAgICAgICAgLnNldFBvc2l0aW9uKHdlbGwueCArICh0aGlzLmNvbXBhY3QgPyAzOCA6IDUwKSwgd2VsbC55ICsgd2VsbC5oICogMC41Nik7XG4gICAgICB3ZWxsLnpvbmUuc2V0UG9zaXRpb24od2VsbC54ICsgd2VsbC53IC8gMiwgd2VsbC55ICsgd2VsbC5oIC8gMikuc2V0U2l6ZSh3ZWxsLncsIHdlbGwuaCk7XG5cbiAgICAgIGNvbnN0IG14ID0gd2VsbC54ICsgd2VsbC53ICsgNjtcbiAgICAgIHdlbGwubWludXNCZy5jbGVhcigpO1xuICAgICAgd2VsbC5taW51c0JnLmZpbGxTdHlsZSgweDFmMTAyMCwgMC44Nik7XG4gICAgICB3ZWxsLm1pbnVzQmcuZmlsbFJvdW5kZWRSZWN0KG14LCB3ZWxsLnksIG1pbnVzVywgd2VsbC5oLCAxMCk7XG4gICAgICB3ZWxsLm1pbnVzQmcubGluZVN0eWxlKDEuNSwgMHhmNDNmNWUsIDAuNjUpO1xuICAgICAgd2VsbC5taW51c0JnLnN0cm9rZVJvdW5kZWRSZWN0KG14LCB3ZWxsLnksIG1pbnVzVywgd2VsbC5oLCAxMCk7XG4gICAgICB3ZWxsLm1pbnVzVGV4dC5zZXRQb3NpdGlvbihteCArIG1pbnVzVyAvIDIsIHdlbGwueSArIHdlbGwuaCAvIDIpO1xuICAgICAgd2VsbC5taW51c1pvbmUuc2V0UG9zaXRpb24obXggKyBtaW51c1cgLyAyLCB3ZWxsLnkgKyB3ZWxsLmggLyAyKS5zZXRTaXplKG1pbnVzVywgd2VsbC5oKTtcbiAgICB9XG5cbiAgICAvLyBSaWdodCBQYW5lbDogU2NvcmUgKyBMaXZlIEF0b20gUmVhZG91dCArIFN0YWJpbGl0eSArIENvbnRyb2xzXG4gICAgY29uc3QgcmlnaHRYID0gdyAtIHNpZGVQYWQgLSByaWdodFc7XG4gICAgY29uc3QgcmlnaHRZID0gdGhpcy5jb21wYWN0ID8gMTIgOiAyMDtcblxuICAgIHRoaXMuc3RhZ2VTY29yZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpXG4gICAgICAuc2V0UG9zaXRpb24ocmlnaHRYICsgMTIsIHJpZ2h0WSArIDEwKTtcblxuICAgIGNvbnN0IGxpdmVZID0gcmlnaHRZICsgKHRoaXMuY29tcGFjdCA/IDM4IDogNDgpO1xuICAgIGNvbnN0IGxpdmVIID0gdGhpcy5jb21wYWN0ID8gMTc0IDogMjMwO1xuXG4gICAgdGhpcy5saXZlSGVhZGVyVGV4dC5zZXRGb250U2l6ZSh0aGlzLmNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcpLnNldFBvc2l0aW9uKHJpZ2h0WCArIDEyLCBsaXZlWSArIDgpO1xuICAgIHRoaXMubGl2ZVN5bWJvbFRleHRcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmNvbXBhY3QgPyAnMzBweCcgOiAnMzhweCcpXG4gICAgICAuc2V0UG9zaXRpb24ocmlnaHRYICsgKHRoaXMuY29tcGFjdCA/IDM0IDogNDIpLCBsaXZlWSArICh0aGlzLmNvbXBhY3QgPyA0OCA6IDYyKSk7XG4gICAgdGhpcy5saXZlTmFtZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmNvbXBhY3QgPyAnMTRweCcgOiAnMTdweCcpXG4gICAgICAuc2V0UG9zaXRpb24ocmlnaHRYICsgKHRoaXMuY29tcGFjdCA/IDY4IDogODIpLCBsaXZlWSArICh0aGlzLmNvbXBhY3QgPyAzNiA6IDQ4KSk7XG4gICAgdGhpcy5saXZlTWFzc1RleHRcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0UG9zaXRpb24ocmlnaHRYICsgMTIsIGxpdmVZICsgKHRoaXMuY29tcGFjdCA/IDc4IDogMTAyKSk7XG4gICAgdGhpcy5saXZlQ2hhcmdlVGV4dFxuICAgICAgLnNldEZvbnRTaXplKHRoaXMuY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRQb3NpdGlvbihyaWdodFggKyAxMiwgbGl2ZVkgKyAodGhpcy5jb21wYWN0ID8gOTggOiAxMjgpKTtcbiAgICB0aGlzLmxpdmVTdGF0dXNUZXh0XG4gICAgICAuc2V0Rm9udFNpemUodGhpcy5jb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHJpZ2h0WCArIHJpZ2h0VyAvIDIsIGxpdmVZICsgKHRoaXMuY29tcGFjdCA/IDEzMiA6IDE3MCkpO1xuXG4gICAgdGhpcy5zdGFiaWxpdHlMYWJlbFRleHRcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpXG4gICAgICAuc2V0UG9zaXRpb24ocmlnaHRYICsgMTIsIGxpdmVZICsgbGl2ZUggLSAodGhpcy5jb21wYWN0ID8gMjYgOiAzNCkpO1xuICAgIHRoaXMuc3RhYmlsaXR5UGN0VGV4dFxuICAgICAgLnNldEZvbnRTaXplKHRoaXMuY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihyaWdodFggKyByaWdodFcgLSAxMiwgbGl2ZVkgKyBsaXZlSCAtICh0aGlzLmNvbXBhY3QgPyAyOCA6IDM2KSk7XG5cbiAgICAvLyBBY3Rpb24gQnV0dG9ucyBhdCBib3R0b20gb2YgcmlnaHQgcGFuZWxcbiAgICBjb25zdCBidG5Ub3AgPSBsaXZlWSArIGxpdmVIICsgKHRoaXMuY29tcGFjdCA/IDEwIDogMTgpO1xuICAgIGNvbnN0IGJ0bkggPSA0NDtcbiAgICB0aGlzLnB1cmdlQnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLnB1cmdlQnRuQmcuZmlsbFN0eWxlKDB4MjYwYzE4LCAwLjkpO1xuICAgIHRoaXMucHVyZ2VCdG5CZy5maWxsUm91bmRlZFJlY3QocmlnaHRYLCBidG5Ub3AsIHJpZ2h0VywgYnRuSCwgMTApO1xuICAgIHRoaXMucHVyZ2VCdG5CZy5saW5lU3R5bGUoMS41LCAweGY0M2Y1ZSwgMC44KTtcbiAgICB0aGlzLnB1cmdlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QocmlnaHRYLCBidG5Ub3AsIHJpZ2h0VywgYnRuSCwgMTApO1xuICAgIHRoaXMucHVyZ2VCdG5UZXh0LnNldFBvc2l0aW9uKHJpZ2h0WCArIHJpZ2h0VyAvIDIsIGJ0blRvcCArIGJ0bkggLyAyKTtcbiAgICB0aGlzLnB1cmdlQnRuWm9uZS5zZXRQb3NpdGlvbihyaWdodFggKyByaWdodFcgLyAyLCBidG5Ub3AgKyBidG5IIC8gMikuc2V0U2l6ZShyaWdodFcsIGJ0bkgpO1xuXG4gICAgY29uc3Qgcm93MlkgPSBidG5Ub3AgKyBidG5IICsgKHRoaXMuY29tcGFjdCA/IDggOiAxMik7XG4gICAgY29uc3QgaGFsZlcgPSAocmlnaHRXIC0gOCkgLyAyO1xuXG4gICAgdGhpcy5oaW50QnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLmhpbnRCdG5CZy5maWxsU3R5bGUoMHgwNzE1MjgsIDAuOSk7XG4gICAgdGhpcy5oaW50QnRuQmcuZmlsbFJvdW5kZWRSZWN0KHJpZ2h0WCwgcm93MlksIGhhbGZXLCBidG5ILCAxMCk7XG4gICAgdGhpcy5oaW50QnRuQmcubGluZVN0eWxlKDEuNSwgMHgyMmQzZWUsIDAuNjUpO1xuICAgIHRoaXMuaGludEJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KHJpZ2h0WCwgcm93MlksIGhhbGZXLCBidG5ILCAxMCk7XG4gICAgdGhpcy5oaW50QnRuVGV4dC5zZXRQb3NpdGlvbihyaWdodFggKyBoYWxmVyAvIDIsIHJvdzJZICsgYnRuSCAvIDIpO1xuICAgIHRoaXMuaGludEJ0blpvbmUuc2V0UG9zaXRpb24ocmlnaHRYICsgaGFsZlcgLyAyLCByb3cyWSArIGJ0bkggLyAyKS5zZXRTaXplKGhhbGZXLCBidG5IKTtcblxuICAgIGNvbnN0IG11dGVYID0gcmlnaHRYICsgaGFsZlcgKyA4O1xuICAgIHRoaXMubXV0ZUJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFN0eWxlKDB4MDcxNTI4LCAwLjkpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxSb3VuZGVkUmVjdChtdXRlWCwgcm93MlksIGhhbGZXLCBidG5ILCAxMCk7XG4gICAgdGhpcy5tdXRlQnRuQmcubGluZVN0eWxlKDEuNSwgMHgyMmQzZWUsIDAuNjUpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KG11dGVYLCByb3cyWSwgaGFsZlcsIGJ0bkgsIDEwKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0LnNldFBvc2l0aW9uKG11dGVYICsgaGFsZlcgLyAyLCByb3cyWSArIGJ0bkggLyAyKTtcbiAgICB0aGlzLm11dGVCdG5ab25lLnNldFBvc2l0aW9uKG11dGVYICsgaGFsZlcgLyAyLCByb3cyWSArIGJ0bkggLyAyKS5zZXRTaXplKGhhbGZXLCBidG5IKTtcblxuICAgIC8vIFRvYXN0IHBvc2l0aW9uXG4gICAgdGhpcy50b2FzdFRleHQuc2V0UG9zaXRpb24odGhpcy5hcmVuYVgsIHRoaXMuY29tcGFjdCA/IDIyIDogMzApO1xuXG4gICAgLy8gVG9uZ3Mgc2NhbGVcbiAgICB0aGlzLnRvbmdzU3ByaXRlLnNldFNjYWxlKCh0aGlzLmNvbXBhY3QgPyA1MiA6IDY4KSAvIDI1Nik7XG5cbiAgICAvLyBEcmF3IHN0YXRpYyBIVUQgcGxhdGVzXG4gICAgdGhpcy5kcmF3SHVkUGFuZWxzKGxlZnRYLCB0YXJnZXRZLCBsZWZ0VywgdGFyZ2V0SCwgcmlnaHRYLCByaWdodFksIHJpZ2h0VywgbGl2ZVksIGxpdmVIKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0h1ZFBhbmVscyhcbiAgICBsZWZ0WDogbnVtYmVyLFxuICAgIHRhcmdldFk6IG51bWJlcixcbiAgICBsZWZ0VzogbnVtYmVyLFxuICAgIHRhcmdldEg6IG51bWJlcixcbiAgICByaWdodFg6IG51bWJlcixcbiAgICByaWdodFk6IG51bWJlcixcbiAgICByaWdodFc6IG51bWJlcixcbiAgICBsaXZlWTogbnVtYmVyLFxuICAgIGxpdmVIOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5odWRHZnguY2xlYXIoKTtcblxuICAgIC8vIFRhcmdldCBBdG9tIENhcmQgcGxhdGVcbiAgICB0aGlzLmh1ZEdmeC5maWxsU3R5bGUoMHgwNjEzMjQsIDAuODgpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxSb3VuZGVkUmVjdChsZWZ0WCwgdGFyZ2V0WSwgbGVmdFcsIHRhcmdldEgsIDEyKTtcbiAgICB0aGlzLmh1ZEdmeC5saW5lU3R5bGUoMiwgMHhmYmJmMjQsIDAuOCk7XG4gICAgdGhpcy5odWRHZnguc3Ryb2tlUm91bmRlZFJlY3QobGVmdFgsIHRhcmdldFksIGxlZnRXLCB0YXJnZXRILCAxMik7XG5cbiAgICAvLyBTY29yZSBoZWFkZXIgcGxhdGVcbiAgICB0aGlzLmh1ZEdmeC5maWxsU3R5bGUoMHgwNjEzMjQsIDAuODgpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxSb3VuZGVkUmVjdChyaWdodFgsIHJpZ2h0WSwgcmlnaHRXLCB0aGlzLmNvbXBhY3QgPyAzMiA6IDM4LCAxMCk7XG4gICAgdGhpcy5odWRHZngubGluZVN0eWxlKDEuNSwgMHgyMmQzZWUsIDAuNjUpO1xuICAgIHRoaXMuaHVkR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHJpZ2h0WCwgcmlnaHRZLCByaWdodFcsIHRoaXMuY29tcGFjdCA/IDMyIDogMzgsIDEwKTtcblxuICAgIC8vIExpdmUgQXRvbSBSZWFkb3V0IHBsYXRlXG4gICAgdGhpcy5odWRHZnguZmlsbFN0eWxlKDB4MDYxMzI0LCAwLjg4KTtcbiAgICB0aGlzLmh1ZEdmeC5maWxsUm91bmRlZFJlY3QocmlnaHRYLCBsaXZlWSwgcmlnaHRXLCBsaXZlSCwgMTIpO1xuICAgIHRoaXMuaHVkR2Z4LmxpbmVTdHlsZSgyLCAweDIyZDNlZSwgMC43OCk7XG4gICAgdGhpcy5odWRHZnguc3Ryb2tlUm91bmRlZFJlY3QocmlnaHRYLCBsaXZlWSwgcmlnaHRXLCBsaXZlSCwgMTIpO1xuXG4gICAgLy8gU3RhdHVzIHBpbGwgYmFja2luZyBpbnNpZGUgbGl2ZSBwYW5lbFxuICAgIGNvbnN0IHBpbGxZID0gbGl2ZVkgKyAodGhpcy5jb21wYWN0ID8gMTIwIDogMTU2KTtcbiAgICB0aGlzLmh1ZEdmeC5maWxsU3R5bGUoMHgwYjFmMzgsIDAuOTIpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxSb3VuZGVkUmVjdChyaWdodFggKyAxMCwgcGlsbFksIHJpZ2h0VyAtIDIwLCB0aGlzLmNvbXBhY3QgPyAyNCA6IDI4LCA2KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkIHx8IHRoaXMuZ2FtZU92ZXJUcmlnZ2VyZWQpIHJldHVybjtcblxuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcblxuICAgIC8vIFRvYXN0IGZhZGVcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy50b2FzdFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMudG9hc3RUaW1lciA8PSAwLjQpIHtcbiAgICAgICAgdGhpcy50b2FzdFRleHQuc2V0QWxwaGEoTWF0aC5tYXgoMCwgdGhpcy50b2FzdFRpbWVyIC8gMC40KSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHN0YXIgY29uZmV0dGlcbiAgICBmb3IgKGxldCBpID0gdGhpcy5jb25mZXR0aS5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY29uZmV0dGlbaV07XG4gICAgICBjLmxpZmUgKz0gZHQ7XG4gICAgICBjLnZ5ICs9IDEyMCAqIGR0O1xuICAgICAgYy5zcHJpdGUueCArPSBjLnZ4ICogZHQ7XG4gICAgICBjLnNwcml0ZS55ICs9IGMudnkgKiBkdDtcbiAgICAgIGMuc3ByaXRlLnJvdGF0aW9uICs9IGMucm90U3BlZWQgKiBkdDtcbiAgICAgIGMuc3ByaXRlLnNldEFscGhhKE1hdGgubWF4KDAsIDEgLSBjLmxpZmUgLyBjLm1heExpZmUpKTtcbiAgICAgIGlmIChjLmxpZmUgPj0gYy5tYXhMaWZlKSB7XG4gICAgICAgIGMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jb25mZXR0aS5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUHVyZ2Ugc2hvY2t3YXZlIGV4cGFuc2lvblxuICAgIGlmICh0aGlzLnB1cmdlV2F2ZVJhZGl1cyA+PSAwKSB7XG4gICAgICB0aGlzLnB1cmdlV2F2ZVJhZGl1cyArPSBkdCAqIDQyMDtcbiAgICAgIGlmICh0aGlzLnB1cmdlV2F2ZVJhZGl1cyA+IHRoaXMuY29udGFpbm1lbnRSICogMS4yNSkge1xuICAgICAgICB0aGlzLnB1cmdlV2F2ZVJhZGl1cyA9IC0xO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN0YWJpbGl6YXRpb24gY2VsZWJyYXRpb24gY291bnRkb3duXG4gICAgaWYgKHRoaXMuc3RhYmlsaXppbmcpIHtcbiAgICAgIHRoaXMuc3RhYmlsaXplVGltZXIgLT0gZHQ7XG4gICAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlUG9zaXRpb25zKGR0KTtcbiAgICAgIHRoaXMuZHJhd0FyZW5hQW5kRngoKTtcbiAgICAgIGlmICh0aGlzLnN0YWJpbGl6ZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5hZHZhbmNlU3RhZ2UoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTdGFiaWxpdHkgZHJhaW4gKGZhc3RlciBpZiByYWRpb2FjdGl2ZSB3b2JibGUgb3IgbGFyZ2UgaW9uIGltYmFsYW5jZSlcbiAgICBsZXQgZHJhaW5SYXRlID0gMTAwIC8gdGhpcy5hY3RpdmVUYXJnZXQudGltZUJ1ZGdldDtcbiAgICBpZiAodGhpcy5hbmFseXNpcy5pc1JhZGlvYWN0aXZlKSB7XG4gICAgICBkcmFpblJhdGUgKj0gMS44NTtcbiAgICAgIHRoaXMud29iYmxlU291bmRDb29sZG93biAtPSBkdDtcbiAgICAgIGlmICh0aGlzLndvYmJsZVNvdW5kQ29vbGRvd24gPD0gMCkge1xuICAgICAgICBhdWRpb01hbmFnZXIucGxheSgnd29iYmxlX3dhcm4nKTtcbiAgICAgICAgdGhpcy53b2JibGVTb3VuZENvb2xkb3duID0gMS42O1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoTWF0aC5hYnModGhpcy5hbmFseXNpcy5uZXRDaGFyZ2UpID49IDMpIHtcbiAgICAgIGRyYWluUmF0ZSAqPSAxLjI1O1xuICAgIH1cblxuICAgIHRoaXMuc3RhYmlsaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5zdGFiaWxpdHkgLSBkcmFpblJhdGUgKiBkdCk7XG4gICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCh0aGlzLnN0YWJpbGl0eSkpO1xuICAgIHRoaXMuc3RhYmlsaXR5UGN0VGV4dC5zZXRUZXh0KGAke3BjdH0lYCk7XG4gICAgdGhpcy5zdGFiaWxpdHlQY3RUZXh0LnNldENvbG9yKHBjdCA+IDUwID8gJyMzOGU4ZmYnIDogcGN0ID4gMjUgPyAnI2ZiYmYyNCcgOiAnI2Y0M2Y1ZScpO1xuXG4gICAgLy8gTWFnbmV0aWMgcHVyZ2UgYnVpbGR1cCB3aGVuIG1pc3BsYWNlZC9leGNlc3MgcGFydGljbGVzIHNpdCBpbiBjaGFtYmVyXG4gICAgY29uc3QgaGFzRXhjZXNzID1cbiAgICAgIHRoaXMuYW5hbHlzaXMucCA+IHRoaXMuYWN0aXZlVGFyZ2V0LnogfHxcbiAgICAgIHRoaXMuYW5hbHlzaXMubiA+IHRoaXMuYWN0aXZlVGFyZ2V0Lm4gfHxcbiAgICAgIHRoaXMuYW5hbHlzaXMuZSA+IHRoaXMuYWN0aXZlVGFyZ2V0LmUgfHxcbiAgICAgIHRoaXMuYW5hbHlzaXMuaXNSYWRpb2FjdGl2ZTtcbiAgICBpZiAoaGFzRXhjZXNzKSB7XG4gICAgICB0aGlzLnB1cmdlQ2hhcmdlICs9IGR0O1xuICAgICAgaWYgKHRoaXMucHVyZ2VDaGFyZ2UgPj0gOC41KSB7XG4gICAgICAgIHRoaXMucHVyZ2VDaGFyZ2UgPSAwO1xuICAgICAgICB0aGlzLnRyaWdnZXJNYWduZXRpY1B1cmdlRXZlbnQoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wdXJnZUNoYXJnZSA9IE1hdGgubWF4KDAsIHRoaXMucHVyZ2VDaGFyZ2UgLSBkdCAqIDAuNSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhYmlsaXR5IDw9IDApIHtcbiAgICAgIHRoaXMuZ2FtZU92ZXJUcmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXkoJ2dhbWVvdmVyJyk7XG4gICAgICBwZXJzaXN0U2F2ZSh7IGhpZ2hTY29yZTogdGhpcy5zY29yZSwgYmVzdFN0YWdlOiB0aGlzLnN0YWdlSW5kZXggfSk7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdHYW1lT3ZlclNjZW5lJywge1xuICAgICAgICB2aWN0b3J5OiBmYWxzZSxcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIHN0YWdlc0NsZWFyZWQ6IHRoaXMuc3RhZ2VJbmRleCxcbiAgICAgICAgbGFzdEF0b206IHRoaXMuYWN0aXZlVGFyZ2V0Lm5hbWUsXG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlUG9zaXRpb25zKGR0KTtcbiAgICB0aGlzLmRyYXdBcmVuYUFuZEZ4KCk7XG4gICAgdGhpcy5wb2xsR2FtZXBhZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQYXJ0aWNsZVBvc2l0aW9ucyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgd29iYmxlQW1wID0gdGhpcy5hbmFseXNpcy5pc1JhZGlvYWN0aXZlID8gNS4yIDogMC43O1xuICAgIGNvbnN0IHdvYmJsZUZyZXEgPSB0aGlzLmFuYWx5c2lzLmlzUmFkaW9hY3RpdmUgPyAyOCA6IDMuNTtcblxuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm51Y2xlb25zKSB7XG4gICAgICBuLnggPSBQaGFzZXIuTWF0aC5MaW5lYXIobi54LCBuLnRhcmdldFgsIE1hdGgubWluKDEsIGR0ICogMTIpKTtcbiAgICAgIG4ueSA9IFBoYXNlci5NYXRoLkxpbmVhcihuLnksIG4udGFyZ2V0WSwgTWF0aC5taW4oMSwgZHQgKiAxMikpO1xuICAgICAgY29uc3Qgd3ggPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiB3b2JibGVGcmVxICsgbi5waGFzZSkgKiB3b2JibGVBbXA7XG4gICAgICBjb25zdCB3eSA9IE1hdGguY29zKHRoaXMuc2ltVGltZSAqICh3b2JibGVGcmVxICogMS4xMykgKyBuLnBoYXNlKSAqIHdvYmJsZUFtcDtcbiAgICAgIG4uc3ByaXRlLnNldFBvc2l0aW9uKG4ueCArIHd4LCBuLnkgKyB3eSk7XG4gICAgICBuLmxhYmVsLnNldFBvc2l0aW9uKG4ueCArIHd4LCBuLnkgKyB3eSk7XG4gICAgfVxuXG4gICAgY29uc3Qgc2hlbGxTcGVlZHMgPSBbMS40NSwgMC45MiwgMC42NF07XG4gICAgZm9yIChjb25zdCBlIG9mIHRoaXMuZWxlY3Ryb25zKSB7XG4gICAgICBlLmFuZ2xlICs9IHNoZWxsU3BlZWRzW2Uuc2hlbGxdICogZHQ7XG4gICAgICBjb25zdCByID0gdGhpcy5zaGVsbFJhZGlpW2Uuc2hlbGxdO1xuICAgICAgY29uc3Qgaml0dGVyID0gdGhpcy5hbmFseXNpcy5pc0lvbiA/IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDE4ICsgZS5pZCkgKiAxLjYgOiAwO1xuICAgICAgZS54ID0gdGhpcy5hcmVuYVggKyBNYXRoLmNvcyhlLmFuZ2xlKSAqIChyICsgaml0dGVyKTtcbiAgICAgIGUueSA9IHRoaXMuYXJlbmFZICsgTWF0aC5zaW4oZS5hbmdsZSkgKiAociArIGppdHRlcik7XG4gICAgICBlLnNwcml0ZS5zZXRQb3NpdGlvbihlLngsIGUueSk7XG4gICAgICBlLmxhYmVsLnNldFBvc2l0aW9uKGUueCwgZS55KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdBcmVuYUFuZEZ4KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmFyZW5hR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFN1YnRsZSBkYXJrIGVuZXJneSBiYWNrZHJvcCBkaXNjXG4gICAgZy5maWxsU3R5bGUoMHgwMzBhMTUsIDAuNjIpO1xuICAgIGcuZmlsbENpcmNsZSh0aGlzLmFyZW5hWCwgdGhpcy5hcmVuYVksIHRoaXMuY29udGFpbm1lbnRSICsgOCk7XG5cbiAgICAvLyBDZW50cmFsIE51Y2xldXMgY29udGFpbm1lbnQgem9uZVxuICAgIGNvbnN0IG51Y0NvbG9yID0gdGhpcy5hbmFseXNpcy5pc1JhZGlvYWN0aXZlID8gMHhmNDNmNWUgOiB0aGlzLmFuYWx5c2lzLmlzRXhhY3RNYXRjaCA/IDB4MzRkMzk5IDogMHhmYmJmMjQ7XG4gICAgY29uc3QgbnVjUHVsc2UgPSAwLjI1ICsgMC4xNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqICh0aGlzLmFuYWx5c2lzLmlzUmFkaW9hY3RpdmUgPyAxNiA6IDMpKTtcbiAgICBnLmZpbGxTdHlsZShudWNDb2xvciwgdGhpcy5hbmFseXNpcy5pc1JhZGlvYWN0aXZlID8gMC4yMiA6IDAuMTApO1xuICAgIGcuZmlsbENpcmNsZSh0aGlzLmFyZW5hWCwgdGhpcy5hcmVuYVksIHRoaXMubnVjbGV1c1IpO1xuICAgIGcubGluZVN0eWxlKDIsIG51Y0NvbG9yLCAwLjU1ICsgbnVjUHVsc2UpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKHRoaXMuYXJlbmFYLCB0aGlzLmFyZW5hWSwgdGhpcy5udWNsZXVzUik7XG5cbiAgICAvLyBIaWdobGlnaHQgbnVjbGV1cyBkcm9wIHpvbmUgd2hlbiBkcmFnZ2luZyBwcm90b24gb3IgbmV1dHJvblxuICAgIGlmICh0aGlzLmRyYWdTdGF0ZSAmJiAodGhpcy5kcmFnU3RhdGUudHlwZSA9PT0gJ3Byb3RvbicgfHwgdGhpcy5kcmFnU3RhdGUudHlwZSA9PT0gJ25ldXRyb24nKSkge1xuICAgICAgZy5saW5lU3R5bGUoMy41LCAweGZlZjA4YSwgMC45KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHRoaXMuYXJlbmFYLCB0aGlzLmFyZW5hWSwgdGhpcy5udWNsZXVzUiArIDUpO1xuICAgIH1cblxuICAgIC8vIFF1YW50aXplZCBFbGVjdHJvbiBTaGVsbHMgKEssIEwsIE0pXG4gICAgY29uc3Qgc2hvd01TaGVsbCA9IHRoaXMuYWN0aXZlVGFyZ2V0LmUgPiAxMCB8fCB0aGlzLmVsZWN0cm9ucy5zb21lKChlKSA9PiBlLnNoZWxsID09PSAyKTtcbiAgICBjb25zdCBzaGVsbENvdW50cyA9IHRoaXMuZ2V0U2hlbGxDb3VudHMoKTtcbiAgICBsZXQgaGlnaGxpZ2h0U2hlbGwgPSAtMTtcbiAgICBpZiAodGhpcy5kcmFnU3RhdGU/LnR5cGUgPT09ICdlbGVjdHJvbicpIHtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMuZHJhZ1N0YXRlLmN1cnJlbnRYLCB0aGlzLmRyYWdTdGF0ZS5jdXJyZW50WSwgdGhpcy5hcmVuYVgsIHRoaXMuYXJlbmFZKTtcbiAgICAgIGxldCBiZXN0ID0gSW5maW5pdHk7XG4gICAgICBmb3IgKGxldCBzID0gMDsgcyA8IDM7IHMrKykge1xuICAgICAgICBpZiAoc2hlbGxDb3VudHNbc10gPCBTSEVMTF9DQVBBQ0lUSUVTW3NdKSB7XG4gICAgICAgICAgY29uc3QgZCA9IE1hdGguYWJzKGRpc3QgLSB0aGlzLnNoZWxsUmFkaWlbc10pO1xuICAgICAgICAgIGlmIChkIDwgYmVzdCkge1xuICAgICAgICAgICAgYmVzdCA9IGQ7XG4gICAgICAgICAgICBoaWdobGlnaHRTaGVsbCA9IHM7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgcyA9IDA7IHMgPCAzOyBzKyspIHtcbiAgICAgIGNvbnN0IHZpc2libGUgPSBzIDwgMiB8fCBzaG93TVNoZWxsIHx8IGhpZ2hsaWdodFNoZWxsID09PSAyO1xuICAgICAgdGhpcy5zaGVsbExhYmVsc1tzXS5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgICAgaWYgKCF2aXNpYmxlKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgaXNIbCA9IHMgPT09IGhpZ2hsaWdodFNoZWxsO1xuICAgICAgY29uc3QgaXNGdWxsID0gc2hlbGxDb3VudHNbc10gPj0gU0hFTExfQ0FQQUNJVElFU1tzXTtcbiAgICAgIGNvbnN0IHJpbmdDb2wgPSBpc0hsID8gMHhlMGY3ZmYgOiBpc0Z1bGwgPyAweDM0ZDM5OSA6IDB4MjJkM2VlO1xuICAgICAgY29uc3QgYWxwaGEgPSBpc0hsID8gMC45NSA6IGlzRnVsbCA/IDAuNjUgOiAwLjQyO1xuICAgICAgZy5saW5lU3R5bGUoaXNIbCA/IDMgOiAyLCByaW5nQ29sLCBhbHBoYSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLmFyZW5hWCwgdGhpcy5hcmVuYVksIHRoaXMuc2hlbGxSYWRpaVtzXSk7XG4gICAgfVxuXG4gICAgLy8gT3V0ZXIgQ29udGFpbm1lbnQgUmluZyBUcmFjayArIExpdmUgUmFkaWFsIFN0YWJpbGl0eSBBcmNcbiAgICBnLmxpbmVTdHlsZSg4LCAweDBkMjEzNywgMC44NSk7XG4gICAgZy5zdHJva2VDaXJjbGUodGhpcy5hcmVuYVgsIHRoaXMuYXJlbmFZLCB0aGlzLmNvbnRhaW5tZW50Uik7XG5cbiAgICBjb25zdCBzdGFiRnJhYyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHRoaXMuc3RhYmlsaXR5IC8gMTAwKSk7XG4gICAgY29uc3Qgc3RhYkNvbCA9IHRoaXMuc3RhYmlsaXppbmdcbiAgICAgID8gMHhmZWYwOGFcbiAgICAgIDogc3RhYkZyYWMgPiAwLjVcbiAgICAgICAgPyAweDIyZDNlZVxuICAgICAgICA6IHN0YWJGcmFjID4gMC4yNVxuICAgICAgICAgID8gMHhmYmJmMjRcbiAgICAgICAgICA6IDB4ZjQzZjVlO1xuICAgIGcubGluZVN0eWxlKDcsIHN0YWJDb2wsIDAuOTUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoXG4gICAgICB0aGlzLmFyZW5hWCxcbiAgICAgIHRoaXMuYXJlbmFZLFxuICAgICAgdGhpcy5jb250YWlubWVudFIsXG4gICAgICAtTWF0aC5QSSAvIDIsXG4gICAgICAtTWF0aC5QSSAvIDIgKyBNYXRoLlBJICogMiAqIHN0YWJGcmFjLFxuICAgICAgZmFsc2VcbiAgICApO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gU3VidGxlIHJvdGF0aW5nIHRlbGVtZXRyeSB0aWNrcyBvbiBvdXRlciByaW5nXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMjsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy5zaW1UaW1lICogMC4yNSArIChpIC8gMTIpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBySW4gPSB0aGlzLmNvbnRhaW5tZW50UiArIDc7XG4gICAgICBjb25zdCByT3V0ID0gdGhpcy5jb250YWlubWVudFIgKyAxMztcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgc3RhYkNvbCwgMC40NSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKFxuICAgICAgICB0aGlzLmFyZW5hWCArIE1hdGguY29zKGEpICogckluLFxuICAgICAgICB0aGlzLmFyZW5hWSArIE1hdGguc2luKGEpICogckluLFxuICAgICAgICB0aGlzLmFyZW5hWCArIE1hdGguY29zKGEpICogck91dCxcbiAgICAgICAgdGhpcy5hcmVuYVkgKyBNYXRoLnNpbihhKSAqIHJPdXRcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gRlggTGF5ZXI6IFN0YWJpbGl0eSBiYXIgb24gcmlnaHQgcGFuZWwsIFB1cmdlIFNob2Nrd2F2ZSwgSW9uIGFyY3MsICYgTWFnbmV0aWMgVG9uZ3MgVHJhY3RvciBCZWFtXG4gICAgY29uc3QgZnggPSB0aGlzLmZ4R2Z4O1xuICAgIGZ4LmNsZWFyKCk7XG5cbiAgICAvLyBSaWdodC1wYW5lbCBob3Jpem9udGFsIHN0YWJpbGl0eSBiYXJcbiAgICBjb25zdCByaWdodFcgPSB0aGlzLmNvbXBhY3QgPyBNYXRoLm1pbigyMDYsIE1hdGguZmxvb3IodGhpcy52aWV3VyAqIDAuMjUpKSA6IE1hdGgubWluKDI2NiwgTWF0aC5mbG9vcih0aGlzLnZpZXdXICogMC4yMykpO1xuICAgIGNvbnN0IHJpZ2h0WCA9IHRoaXMudmlld1cgLSAodGhpcy5jb21wYWN0ID8gMTIgOiAyMCkgLSByaWdodFc7XG4gICAgY29uc3QgbGl2ZVkgPSAodGhpcy5jb21wYWN0ID8gMTIgOiAyMCkgKyAodGhpcy5jb21wYWN0ID8gMzggOiA0OCk7XG4gICAgY29uc3QgbGl2ZUggPSB0aGlzLmNvbXBhY3QgPyAxNzQgOiAyMzA7XG4gICAgY29uc3QgYmFyWCA9IHJpZ2h0WCArIDEyO1xuICAgIGNvbnN0IGJhclkgPSBsaXZlWSArIGxpdmVIIC0gMTI7XG4gICAgY29uc3QgYmFyVyA9IHJpZ2h0VyAtIDI0O1xuICAgIGZ4LmZpbGxTdHlsZSgweDBmMjUzZiwgMSk7XG4gICAgZnguZmlsbFJvdW5kZWRSZWN0KGJhclgsIGJhclksIGJhclcsIDcsIDMpO1xuICAgIGZ4LmZpbGxTdHlsZShzdGFiQ29sLCAxKTtcbiAgICBmeC5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgTWF0aC5tYXgoMiwgYmFyVyAqIHN0YWJGcmFjKSwgNywgMyk7XG5cbiAgICAvLyBQdXJnZSBzaG9ja3dhdmUgcmluZ1xuICAgIGlmICh0aGlzLnB1cmdlV2F2ZVJhZGl1cyA+PSAwKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSB0aGlzLnB1cmdlV2F2ZVJhZGl1cyAvICh0aGlzLmNvbnRhaW5tZW50UiAqIDEuMjUpKTtcbiAgICAgIGZ4LmxpbmVTdHlsZSg1LCAweGY0NzJiNiwgYWxwaGEpO1xuICAgICAgZnguc3Ryb2tlQ2lyY2xlKHRoaXMuYXJlbmFYLCB0aGlzLmFyZW5hWSwgdGhpcy5wdXJnZVdhdmVSYWRpdXMpO1xuICAgICAgZngubGluZVN0eWxlKDIsIDB4MzhlOGZmLCBhbHBoYSAqIDAuOCk7XG4gICAgICBmeC5zdHJva2VDaXJjbGUodGhpcy5hcmVuYVgsIHRoaXMuYXJlbmFZLCBNYXRoLm1heCg0LCB0aGlzLnB1cmdlV2F2ZVJhZGl1cyAtIDEwKSk7XG4gICAgfVxuXG4gICAgLy8gTWFnbmV0aWMgVG9uZ3MgJiBUcmFjdG9yIEJlYW1cbiAgICBpZiAodGhpcy5wb2ludGVyQWN0aXZlKSB7XG4gICAgICB0aGlzLnRvbmdzU3ByaXRlLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICBjb25zdCBvZmZzZXRYID0gdGhpcy5kcmFnU3RhdGUgPyAtMTIgOiAtNDtcbiAgICAgIGNvbnN0IG9mZnNldFkgPSB0aGlzLmRyYWdTdGF0ZSA/IDE0IDogNDtcbiAgICAgIHRoaXMudG9uZ3NTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5wb2ludGVyUG9zLnggKyBvZmZzZXRYLCB0aGlzLnBvaW50ZXJQb3MueSArIG9mZnNldFkpO1xuXG4gICAgICBpZiAodGhpcy5kcmFnU3RhdGUpIHtcbiAgICAgICAgZngubGluZVN0eWxlKDMsIDB4MzhlOGZmLCAwLjg1KTtcbiAgICAgICAgZngubGluZUJldHdlZW4odGhpcy50b25nc1Nwcml0ZS54LCB0aGlzLnRvbmdzU3ByaXRlLnksIHRoaXMuZHJhZ1N0YXRlLmN1cnJlbnRYLCB0aGlzLmRyYWdTdGF0ZS5jdXJyZW50WSk7XG4gICAgICAgIGZ4LmxpbmVTdHlsZSgxLjUsIDB4ZTBmN2ZmLCAwLjk1KTtcbiAgICAgICAgZnguc3Ryb2tlQ2lyY2xlKHRoaXMuZHJhZ1N0YXRlLmN1cnJlbnRYLCB0aGlzLmRyYWdTdGF0ZS5jdXJyZW50WSwgdGhpcy5wYXJ0aWNsZURpc3BsYXlTaXplICogMC43Mik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gcGFkLmJ1dHRvbnMubWFwKChiKSA9PiBCb29sZWFuKGI/LnByZXNzZWQpKTtcbiAgICBjb25zdCBqdXN0UHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gcHJlc3NlZFtpZHhdICYmICF0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1tpZHhdO1xuXG4gICAgaWYgKGp1c3RQcmVzc2VkKDApKSB0aGlzLnF1aWNrQWRkUGFydGljbGUoJ3Byb3RvbicpOyAgIC8vIEEgLyBDcm9zc1xuICAgIGlmIChqdXN0UHJlc3NlZCgyKSkgdGhpcy5xdWlja0FkZFBhcnRpY2xlKCduZXV0cm9uJyk7ICAvLyBYIC8gU3F1YXJlXG4gICAgaWYgKGp1c3RQcmVzc2VkKDEpKSB0aGlzLnF1aWNrQWRkUGFydGljbGUoJ2VsZWN0cm9uJyk7IC8vIEIgLyBDaXJjbGVcbiAgICBpZiAoanVzdFByZXNzZWQoMykpIHRoaXMucHVyZ2VBbGxQYXJ0aWNsZXModHJ1ZSk7ICAgICAgLy8gWSAvIFRyaWFuZ2xlXG5cbiAgICB0aGlzLnByZXZHYW1lcGFkQnV0dG9ucyA9IHByZXNzZWQ7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBhdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBnZXRDYWNoZWRTYXZlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuXG5leHBvcnQgY2xhc3MgVGl0bGVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2hvd2Nhc2VHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2hvd2Nhc2VQYXJ0aWNsZXM6IHsgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7IHNoZWxsOiBudW1iZXI7IGFuZ2xlOiBudW1iZXI7IHNwZWVkOiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgbnVjbGV1c1Nwcml0ZXM6IHsgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7IG94OiBudW1iZXI7IG95OiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgdWlDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHBhbmVsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRlY2hTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3VidGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGVnZW5kVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGhpZ2hTY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoaW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YXJ0QnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3RhcnRCdG5IaXQhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSBzdGFydEJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11dGVCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG5IaXQhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICBwcml2YXRlIG9yYml0VGltZSA9IDA7XG4gIHByaXZhdGUgc3RhcnRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBidG5Ib3ZlcmVkID0gZmFsc2U7XG4gIHByaXZhdGUgY2VudGVyWCA9IDY0MDtcbiAgcHJpdmF0ZSBjZW50ZXJZID0gMzYwO1xuICBwcml2YXRlIHJpbmdTY2FsZSA9IDE7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ1RpdGxlU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydGluZyA9IGZhbHNlO1xuICAgIHRoaXMuYnRuSG92ZXJlZCA9IGZhbHNlO1xuICAgIHRoaXMub3JiaXRUaW1lID0gMDtcbiAgICB0aGlzLnNob3djYXNlUGFydGljbGVzID0gW107XG4gICAgdGhpcy5udWNsZXVzU3ByaXRlcyA9IFtdO1xuXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsYWJfY2hhbWJlcicpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc2hvd2Nhc2VHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gRGVjb3JhdGl2ZSBvcmJpdGluZyBDYXJib24tMTIgc2hvd2Nhc2UgYXRvbSBpbiBiYWNrZ3JvdW5kXG4gICAgY29uc3QgbnVjQ291bnQgPSAxMjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG51Y0NvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGlzUHJvdG9uID0gaSAlIDIgPT09IDA7XG4gICAgICBjb25zdCByID0gaSA9PT0gMCA/IDAgOiBNYXRoLnNxcnQoaSkgKiA5LjU7XG4gICAgICBjb25zdCBhID0gaSAqIDIuMzk5OTY7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBpc1Byb3RvbiA/ICdwcm90b24nIDogJ25ldXRyb24nKS5zZXRBbHBoYSgwLjc1KTtcbiAgICAgIHRoaXMubnVjbGV1c1Nwcml0ZXMucHVzaCh7IHNwcml0ZSwgb3g6IE1hdGguY29zKGEpICogciwgb3k6IE1hdGguc2luKGEpICogciB9KTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IHNoZWxsID0gaSA8IDIgPyAwIDogMTtcbiAgICAgIGNvbnN0IGlkeEluU2hlbGwgPSBzaGVsbCA9PT0gMCA/IGkgOiBpIC0gMjtcbiAgICAgIGNvbnN0IGNvdW50SW5TaGVsbCA9IHNoZWxsID09PSAwID8gMiA6IDQ7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZWxlY3Ryb24nKS5zZXRBbHBoYSgwLjg4KTtcbiAgICAgIHRoaXMuc2hvd2Nhc2VQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgc2hlbGwsXG4gICAgICAgIGFuZ2xlOiAoaWR4SW5TaGVsbCAvIGNvdW50SW5TaGVsbCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgc3BlZWQ6IHNoZWxsID09PSAwID8gMS4xIDogMC42NSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEZvcmVncm91bmQgaG9sb2dyYXBoaWMgdGl0bGUgY2FyZFxuICAgIHRoaXMudWlDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5wYW5lbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50ZWNoU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3RlY2huaWNpYW5faG9sbycpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50aXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NVQkFUT01JQyBGT1JHRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzQ2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZTBmN2ZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MTIxZicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN1YnRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUVVBTlRVTSBQUkVDSVNJT04gQVRPTSBBU1NFTUJMWScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMzhlOGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmxlZ2VuZFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BST1RPTiAoKykgPSBFbGVtZW50ICAgXHUyMDIyICAgTkVVVFJPTiAoMCkgPSBTdGFiaWxpdHkgICBcdTIwMjIgICBFTEVDVFJPTiAoLSkgPSBDaGFyZ2UnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjY2JkNWUxJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzYXZlID0gZ2V0Q2FjaGVkU2F2ZSgpO1xuICAgIHRoaXMuaGlnaFNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBzYXZlLmhpZ2hTY29yZSA+IDAgPyBgQkVTVCBTQ09SRTogJHtzYXZlLmhpZ2hTY29yZS50b0xvY2FsZVN0cmluZygpfSAgXHUyMDIyICBFTEVNRU5UUyBGT1JHRUQ6ICR7c2F2ZS5iZXN0U3RhZ2V9LzEyYCA6ICdBU1NFTUJMRSAxMiBTVEFCTEUgRUxFTUVOVFMgQkVGT1JFIENPTlRBSU5NRU5UIEJSRUFDSCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGlzVG91Y2ggPSB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgdGhpcy5oaW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBpc1RvdWNoID8gJ0RyYWcgb3IgdGFwIHBhcnRpY2xlcyBpbnRvIHRoZSBhY2NlbGVyYXRvciBjaGFtYmVyJyA6ICdEcmFnIG9yIGNsaWNrIHBhcnRpY2xlcyBpbnRvIHRoZSBudWNsZXVzICYgY3lhbiBvcmJpdGFsIHNoZWxscycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc3RhcnRCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zdGFydEJ0bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdJTklUSUFURSBGT1JHRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMDMxMzFkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN0YXJ0QnRuSGl0ID0gdGhpcy5hZGQuem9uZSgwLCAwLCAyNjAsIDU2KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5zdGFydEJ0bkhpdC5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICB0aGlzLmJ0bkhvdmVyZWQgPSB0cnVlO1xuICAgICAgdGhpcy5kcmF3U3RhcnRCdXR0b24oKTtcbiAgICB9KTtcbiAgICB0aGlzLnN0YXJ0QnRuSGl0Lm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgdGhpcy5idG5Ib3ZlcmVkID0gZmFsc2U7XG4gICAgICB0aGlzLmRyYXdTdGFydEJ1dHRvbigpO1xuICAgIH0pO1xuICAgIHRoaXMuc3RhcnRCdG5IaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5sYXVuY2hHYW1lKCkpO1xuXG4gICAgdGhpcy5tdXRlQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubXV0ZUJ0bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGF1ZGlvTWFuYWdlci5pc011dGVkKCkgPyAnQVVESU86IE9GRicgOiAnQVVESU86IE9OJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM2N2U4ZjknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm11dGVCdG5IaXQgPSB0aGlzLmFkZC56b25lKDAsIDAsIDEyMCwgNDQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLm11dGVCdG5IaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IGF1ZGlvTWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG5MYWJlbC5zZXRUZXh0KG11dGVkID8gJ0FVRElPOiBPRkYnIDogJ0FVRElPOiBPTicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5wYW5lbEdmeCxcbiAgICAgIHRoaXMudGVjaFNwcml0ZSxcbiAgICAgIHRoaXMudGl0bGVUZXh0LFxuICAgICAgdGhpcy5zdWJ0aXRsZVRleHQsXG4gICAgICB0aGlzLmxlZ2VuZFRleHQsXG4gICAgICB0aGlzLmhpZ2hTY29yZVRleHQsXG4gICAgICB0aGlzLmhpbnRUZXh0LFxuICAgICAgdGhpcy5zdGFydEJ0bkJnLFxuICAgICAgdGhpcy5zdGFydEJ0bkxhYmVsLFxuICAgICAgdGhpcy5zdGFydEJ0bkhpdCxcbiAgICBdKTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB0aGlzLmxhdW5jaEdhbWUoKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLmxhdW5jaEdhbWUoKSk7XG5cbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBsYXVuY2hHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXJ0aW5nKSByZXR1cm47XG4gICAgdGhpcy5zdGFydGluZyA9IHRydWU7XG4gICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgYXVkaW9NYW5hZ2VyLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnR2FtZVNjZW5lJywgeyBzdGFnZUluZGV4OiAwLCBzY29yZTogMCwgc3RyZWFrOiAwIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXJ0QnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSAyNjA7XG4gICAgY29uc3QgaCA9IDU0O1xuICAgIGNvbnN0IGJ4ID0gdGhpcy5zdGFydEJ0bkhpdC54IC0gdyAvIDI7XG4gICAgY29uc3QgYnkgPSB0aGlzLnN0YXJ0QnRuSGl0LnkgLSBoIC8gMjtcbiAgICB0aGlzLnN0YXJ0QnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLnN0YXJ0QnRuQmcuZmlsbFN0eWxlKHRoaXMuYnRuSG92ZXJlZCA/IDB4NjdmM2ZmIDogMHgyMmQzZWUsIDEpO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5maWxsUm91bmRlZFJlY3QoYngsIGJ5LCB3LCBoLCAxMCk7XG4gICAgdGhpcy5zdGFydEJ0bkJnLmxpbmVTdHlsZSgyLCAweGZlZjA4YSwgdGhpcy5idG5Ib3ZlcmVkID8gMSA6IDAuNzUpO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5zdHJva2VSb3VuZGVkUmVjdChieCwgYnksIHcsIGgsIDEwKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jZW50ZXJYID0gdyAvIDI7XG4gICAgdGhpcy5jZW50ZXJZID0gaCAvIDI7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDgwMDtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgcHJvcG9ydGlvbmFsbHlcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIHRoaXMucmluZ1NjYWxlID0gTWF0aC5taW4odywgaCkgLyA3MjA7XG5cbiAgICAvLyBVcGRhdGUgbXV0ZSBidXR0b24gdG9wLXJpZ2h0XG4gICAgY29uc3QgbXV0ZVggPSB3IC0gNzY7XG4gICAgY29uc3QgbXV0ZVkgPSBjb21wYWN0ID8gMzAgOiAzNDtcbiAgICB0aGlzLm11dGVCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxTdHlsZSgweDA3MTQyNiwgMC44NSk7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KG11dGVYIC0gNTgsIG11dGVZIC0gMjAsIDExNiwgNDAsIDgpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmxpbmVTdHlsZSgxLjUsIDB4MjJkM2VlLCAwLjYpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KG11dGVYIC0gNTgsIG11dGVZIC0gMjAsIDExNiwgNDAsIDgpO1xuICAgIHRoaXMubXV0ZUJ0bkxhYmVsLnNldFBvc2l0aW9uKG11dGVYLCBtdXRlWSk7XG4gICAgdGhpcy5tdXRlQnRuSGl0LnNldFBvc2l0aW9uKG11dGVYLCBtdXRlWSk7XG5cbiAgICAvLyBDZW50ZXIgaG9sb2dyYXBoaWMgZnJhbWVcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHcgLSAzMiwgY29tcGFjdCA/IDY0MCA6IDcyMCk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihoIC0gMjgsIGNvbXBhY3QgPyAzMjAgOiA0MTApO1xuICAgIGNvbnN0IGNhcmRYID0gdGhpcy5jZW50ZXJYIC0gY2FyZFcgLyAyO1xuICAgIGNvbnN0IGNhcmRZID0gdGhpcy5jZW50ZXJZIC0gY2FyZEggLyAyO1xuXG4gICAgdGhpcy5wYW5lbEdmeC5jbGVhcigpO1xuICAgIHRoaXMucGFuZWxHZnguZmlsbFN0eWxlKDB4MDUwZTFjLCAwLjg0KTtcbiAgICB0aGlzLnBhbmVsR2Z4LmZpbGxSb3VuZGVkUmVjdChjYXJkWCwgY2FyZFksIGNhcmRXLCBjYXJkSCwgMTYpO1xuICAgIHRoaXMucGFuZWxHZngubGluZVN0eWxlKDIsIDB4MjJkM2VlLCAwLjc1KTtcbiAgICB0aGlzLnBhbmVsR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGNhcmRYLCBjYXJkWSwgY2FyZFcsIGNhcmRILCAxNik7XG4gICAgLy8gR29sZCBhY2NlbnQgdG9wIGJhclxuICAgIHRoaXMucGFuZWxHZnguZmlsbFN0eWxlKDB4ZmJiZjI0LCAwLjkpO1xuICAgIHRoaXMucGFuZWxHZnguZmlsbFJlY3QodGhpcy5jZW50ZXJYIC0gOTAsIGNhcmRZICsgMiwgMTgwLCAzKTtcblxuICAgIGNvbnN0IHRlY2hTaXplID0gY29tcGFjdCA/IDc0IDogMTA4O1xuICAgIHRoaXMudGVjaFNwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMuY2VudGVyWCwgY2FyZFkgKyAoY29tcGFjdCA/IDQ4IDogNzIpKVxuICAgICAgLnNldFNjYWxlKHRlY2hTaXplIC8gMjU2KTtcblxuICAgIHRoaXMudGl0bGVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICczMnB4JyA6ICc0NnB4JylcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIGNhcmRZICsgKGNvbXBhY3QgPyAxMDQgOiAxNTQpKTtcblxuICAgIHRoaXMuc3VidGl0bGVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JylcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIGNhcmRZICsgKGNvbXBhY3QgPyAxMzIgOiAxOTApKTtcblxuICAgIHRoaXMubGVnZW5kVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChjYXJkVyAtIDM2KVxuICAgICAgLnNldEFsaWduKCdjZW50ZXInKVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMuY2VudGVyWCwgY2FyZFkgKyAoY29tcGFjdCA/IDE2NiA6IDIzMCkpO1xuXG4gICAgdGhpcy5oaWdoU2NvcmVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclgsIGNhcmRZICsgKGNvbXBhY3QgPyAxOTggOiAyNjQpKTtcblxuICAgIGNvbnN0IGJ0blkgPSBjYXJkWSArIGNhcmRIIC0gKGNvbXBhY3QgPyA2NCA6IDgyKTtcbiAgICB0aGlzLnN0YXJ0QnRuSGl0LnNldFBvc2l0aW9uKHRoaXMuY2VudGVyWCwgYnRuWSk7XG4gICAgdGhpcy5zdGFydEJ0bkxhYmVsLnNldFBvc2l0aW9uKHRoaXMuY2VudGVyWCwgYnRuWSk7XG4gICAgdGhpcy5kcmF3U3RhcnRCdXR0b24oKTtcblxuICAgIHRoaXMuaGludFRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE0cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMuY2VudGVyWCwgY2FyZFkgKyBjYXJkSCAtIChjb21wYWN0ID8gMjAgOiAyOCkpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMub3JiaXRUaW1lICs9IGR0O1xuXG4gICAgLy8gRHJhdyBiYWNrZ3JvdW5kIG9yYml0YWwgcmluZ3NcbiAgICB0aGlzLnNob3djYXNlR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgcjEgPSAxNTUgKiB0aGlzLnJpbmdTY2FsZTtcbiAgICBjb25zdCByMiA9IDI0NSAqIHRoaXMucmluZ1NjYWxlO1xuICAgIGNvbnN0IHJPdXRlciA9IDMxMCAqIHRoaXMucmluZ1NjYWxlO1xuXG4gICAgdGhpcy5zaG93Y2FzZUdmeC5saW5lU3R5bGUoMiwgMHgyMmQzZWUsIDAuMjgpO1xuICAgIHRoaXMuc2hvd2Nhc2VHZnguc3Ryb2tlQ2lyY2xlKHRoaXMuY2VudGVyWCwgdGhpcy5jZW50ZXJZLCByMSk7XG4gICAgdGhpcy5zaG93Y2FzZUdmeC5zdHJva2VDaXJjbGUodGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIHIyKTtcbiAgICB0aGlzLnNob3djYXNlR2Z4LmxpbmVTdHlsZSgzLCAweGZiYmYyNCwgMC4yMik7XG4gICAgdGhpcy5zaG93Y2FzZUdmeC5zdHJva2VDaXJjbGUodGhpcy5jZW50ZXJYLCB0aGlzLmNlbnRlclksIHJPdXRlcik7XG5cbiAgICBjb25zdCBudWNTY2FsZSA9ICgyOCAqIHRoaXMucmluZ1NjYWxlKSAvIDI1NjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMubnVjbGV1c1Nwcml0ZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IG4gPSB0aGlzLm51Y2xldXNTcHJpdGVzW2ldO1xuICAgICAgY29uc3Qgd29iYmxlID0gTWF0aC5zaW4odGhpcy5vcmJpdFRpbWUgKiAyLjUgKyBpKSAqIDEuNTtcbiAgICAgIG4uc3ByaXRlXG4gICAgICAgIC5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclggKyAobi5veCArIHdvYmJsZSkgKiB0aGlzLnJpbmdTY2FsZSwgdGhpcy5jZW50ZXJZICsgKG4ub3kgKyB3b2JibGUpICogdGhpcy5yaW5nU2NhbGUpXG4gICAgICAgIC5zZXRTY2FsZShudWNTY2FsZSk7XG4gICAgfVxuXG4gICAgY29uc3QgZVNjYWxlID0gKDI0ICogdGhpcy5yaW5nU2NhbGUpIC8gMjU2O1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnNob3djYXNlUGFydGljbGVzKSB7XG4gICAgICBwLmFuZ2xlICs9IHAuc3BlZWQgKiBkdDtcbiAgICAgIGNvbnN0IHIgPSBwLnNoZWxsID09PSAwID8gcjEgOiByMjtcbiAgICAgIHAuc3ByaXRlXG4gICAgICAgIC5zZXRQb3NpdGlvbih0aGlzLmNlbnRlclggKyBNYXRoLmNvcyhwLmFuZ2xlKSAqIHIsIHRoaXMuY2VudGVyWSArIE1hdGguc2luKHAuYW5nbGUpICogcilcbiAgICAgICAgLnNldFNjYWxlKGVTY2FsZSk7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZ2FtZXBhZCBzdGFydFxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmIChwYWRzKSB7XG4gICAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICAgIGlmIChwYWQgJiYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzldPy5wcmVzc2VkKSkge1xuICAgICAgICAgIHRoaXMubGF1bmNoR2FtZSgpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBVUEsT0FBQyxXQUFXO0FBRVY7QUFTQSxZQUFJQSxnQkFBZSxXQUFXO0FBQzVCLGVBQUssS0FBSztBQUFBLFFBQ1o7QUFDQSxRQUFBQSxjQUFhLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS3ZCLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU8sUUFBUUM7QUFHbkIsaUJBQUssV0FBVztBQUdoQixpQkFBSyxrQkFBa0IsQ0FBQztBQUN4QixpQkFBSyxnQkFBZ0I7QUFHckIsaUJBQUssVUFBVSxDQUFDO0FBQ2hCLGlCQUFLLFNBQVMsQ0FBQztBQUNmLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxVQUFVO0FBQ2YsaUJBQUssZ0JBQWdCO0FBQ3JCLGlCQUFLLGFBQWMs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QU0sWUFBYyxVQUFVLEdBQUksWUFBWSxHQUFJLFlBQVksRUFBRTtBQUFBLElBQzNGLEdBQUksRUFBRSxHQUFHLEdBQUksUUFBUSxLQUFNLE1BQU0sVUFBYyxVQUFVLEdBQUksWUFBWSxHQUFJLFlBQVksR0FBRztBQUFBLElBQzVGLEdBQUksRUFBRSxHQUFHLEdBQUksUUFBUSxLQUFNLE1BQU0sWUFBYyxVQUFVLElBQUksWUFBWSxJQUFJLFlBQVksR0FBRztBQUFBLElBQzVGLElBQUksRUFBRSxHQUFHLElBQUksUUFBUSxNQUFNLE1BQU0sUUFBYyxVQUFVLElBQUksWUFBWSxJQUFJLFlBQVksR0FBRztBQUFBLElBQzVGLElBQUksRUFBRSxHQUFHLElBQUksUUFBUSxNQUFNLE1BQU0sVUFBYyxVQUFVLElBQUksWUFBWSxJQUFJLFlBQVksR0FBRztBQUFBLElBQzVGLElBQUksRUFBRSxHQUFHLElBQUksUUFBUSxNQUFNLE1BQU0sYUFBYyxVQUFVLElBQUksWUFBWSxJQUFJLFlBQVksR0FBRztBQUFBLElBQzVGLElBQUksRUFBRSxHQUFHLElBQUksUUFBUSxNQUFNLE1BQU0sWUFBYyxVQUFVLElBQUksWUFBWSxJQUFJLFlBQVksR0FBRztBQUFBLElBQzVGLElBQUksRUFBRSxHQUFHLElBQUksUUFBUSxNQUFNLE1BQU0sV0FBYyxVQUFVLElBQUksWUFBWSxJQUFJLFlBQVksR0FBRztBQUFBLElBQzVGLElBQUksRUFBRSxHQUFHLElBQUksUUFBUSxLQUFNLE1BQU0sY0FBYyxVQUFVLElBQUksWUFBWSxJQUFJLFlBQVksR0FBRztBQUFBLElBQzVGLElBQUksRUFBRSxHQUFHLElBQUksUUFBUSxLQUFNLE1BQU0sVUFBYyxVQUFVLElBQUksWUFBWSxJQUFJLFlBQVksR0FBRztBQUFBLElBQzVGLElBQUksRUFBRSxHQUFHLElBQUksUUFBUSxNQUFNLE1BQU0sWUFBYyxVQUFVLElBQUksWUFBWSxJQUFJLFlBQVksR0FBRztBQUFBLElBQzVGLElBQUksRUFBRSxHQUFHLElBQUksUUFBUSxNQUFNLE1BQU0sU0FBYyxVQUFVLElBQUksWUFBWSxJQUFJLFlBQVksR0FBRztBQUFBLEVBQzlGO0FBRU8sTUFBTSxlQUE2QjtBQUFBLElBQ3hDLEVBQUUsSUFBSSxPQUFTLE1BQU0sY0FBZ0IsUUFBUSxLQUFNLEdBQUcsR0FBSSxHQUFHLEdBQUksR0FBRyxHQUFJLE1BQU0sR0FBSSxVQUFVLGVBQXNCLFlBQVksR0FBRztBQUFBLElBQ2pJLEVBQUUsSUFBSSxRQUFTLE1BQU0sWUFBZ0IsUUFBUSxNQUFNLEdBQUcsR0FBSSxHQUFHLEdBQUksR0FBRyxHQUFJLE1BQU0sR0FBSSxVQUFVLGdCQUFzQixZQUFZLEdBQUc7QUFBQSxJQUNqSSxFQUFFLElBQUksUUFBUyxNQUFNLGFBQWdCLFFBQVEsTUFBTSxHQUFHLEdBQUksR0FBRyxHQUFJLEdBQUcsR0FBSSxNQUFNLEdBQUksVUFBVSxpQkFBc0IsWUFBWSxHQUFHO0FBQUEsSUFDakksRUFBRSxJQUFJLFFBQVMsTUFBTSxlQUFnQixRQUFRLE1BQU0sR0FBRyxHQUFJLEdBQUcsR0FBSSxHQUFHLEdBQUksTUFBTSxHQUFJLFVBQVUsa0JBQXNCLFlBQVksR0FBRztBQUFBLElBQ2pJLEVBQUUsSUFBSSxRQUFTLE1BQU0sWUFBZ0IsUUFBUSxLQUFNLEdBQUcsR0FBSSxHQUFHLEdBQUksR0FBRyxHQUFJLE1BQU0sSUFBSSxVQUFVLGtCQUFzQixZQUFZLEdBQUc7QUFBQSxJQUNqSSxFQUFFLElBQUksUUFBUyxNQUFNLGFBQWdCLFFBQVEsS0FBTSxHQUFHLEdBQUksR0FBRyxHQUFJLEdBQUcsR0FBSSxNQUFNLElBQUksVUFBVSxvQkFBc0IsWUFBWSxHQUFHO0FBQUEsSUFDakksRUFBRSxJQUFJLFFBQVMsTUFBTSxlQUFnQixRQUFRLEtBQU0sR0FBRyxHQUFJLEdBQUcsR0FBSSxHQUFHLEdBQUksTUFBTSxJQUFJLFVBQVUsbUJBQXNCLFlBQVksR0FBRztBQUFBLElBQ2pJLEVBQUUsSUFBSSxRQUFTLE1BQU0sYUFBZ0IsUUFBUSxLQUFNLEdBQUcsR0FBSSxHQUFHLEdBQUksR0FBRyxHQUFJLE1BQU0sSUFBSSxVQUFVLGtCQUFzQixZQUFZLEdBQUc7QUFBQSxJQUNqSSxFQUFFLElBQUksUUFBUyxNQUFNLGVBQWdCLFFBQVEsS0FBTSxHQUFHLEdBQUksR0FBRyxJQUFJLEdBQUcsR0FBSSxNQUFNLElBQUksVUFBVSxvQkFBc0IsWUFBWSxHQUFHO0FBQUEsSUFDakksRUFBRSxJQUFJLFNBQVMsTUFBTSxXQUFnQixRQUFRLE1BQU0sR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksTUFBTSxJQUFJLFVBQVUsZ0JBQXNCLFlBQVksR0FBRztBQUFBLElBQ2pJLEVBQUUsSUFBSSxTQUFTLE1BQU0sYUFBZ0IsUUFBUSxNQUFNLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLE1BQU0sSUFBSSxVQUFVLGlCQUFzQixZQUFZLEdBQUc7QUFBQSxJQUNqSSxFQUFFLElBQUksU0FBUyxNQUFNLGdCQUFnQixRQUFRLE1BQU0sR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksTUFBTSxJQUFJLFVBQVUsaUJBQXNCLFlBQVksR0FBRztBQUFBLEVBQ25JO0FBRU8sV0FBUyxhQUFhLFFBQXdCO0FBQ25ELFFBQUksV0FBVyxFQUFHLFFBQU87QUFDekIsUUFBSSxTQUFTLEVBQUcsUUFBTyxJQUFJLE1BQU07QUFDakMsV0FBTyxHQUFHLE1BQU07QUFBQSxFQUNsQjtBQUVPLFdBQVMsWUFBWSxHQUFXLEdBQVcsR0FBVyxRQUFrQztBQUM3RixVQUFNLGFBQWEsSUFBSTtBQUN2QixVQUFNLFlBQVksSUFBSTtBQUN0QixVQUFNLGFBQWEsYUFBYSxTQUFTO0FBQ3pDLFVBQU0sT0FBTyxTQUFTLENBQUM7QUFFdkIsUUFBSSxTQUFTO0FBQ2IsUUFBSSxjQUFjO0FBQ2xCLFFBQUksSUFBSSxLQUFLLE1BQU07QUFDakIsZUFBUyxLQUFLO0FBQ2Qsb0JBQWMsS0FBSztBQUFBLElBQ3JCLFdBQVcsSUFBSSxJQUFJO0FBQ2pCLGVBQVM7QUFDVCxvQkFBYztBQUFBLElBQ2hCO0FBTUEsUUFBSSxnQkFBZ0I7QUFDcEIsUUFBSSxNQUFNLEtBQUssSUFBSSxHQUFHO0FBQ3BCLHNCQUFnQjtBQUFBLElBQ2xCLFdBQVcsSUFBSSxJQUFJO0FBQ2pCLHNCQUFnQjtBQUFBLElBQ2xCLFdBQVcsTUFBTTtBQUNmLFVBQUksSUFBSSxLQUFLLGNBQWMsSUFBSSxLQUFLLFlBQVk7QUFDOUMsd0JBQWdCO0FBQUEsTUFDbEI7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLE1BQU07QUFDcEIsVUFBTSxnQkFBZ0IsTUFBTSxPQUFPO0FBQ25DLFVBQU0saUJBQWlCLE1BQU0sT0FBTztBQUNwQyxVQUFNLGtCQUFrQixNQUFNLE9BQU87QUFDckMsVUFBTSxlQUFlLGlCQUFpQixrQkFBa0I7QUFFeEQsUUFBSSxhQUFhO0FBQ2pCLFFBQUksY0FBYztBQUVsQixRQUFJLGNBQWM7QUFDaEIsbUJBQWE7QUFDYixvQkFBYztBQUFBLElBQ2hCLFdBQVcsTUFBTSxLQUFLLE1BQU0sS0FBSyxNQUFNLEdBQUc7QUFDeEMsbUJBQWE7QUFDYixvQkFBYztBQUFBLElBQ2hCLFdBQVcsZUFBZTtBQUN4QixtQkFBYTtBQUNiLG9CQUFjO0FBQUEsSUFDaEIsV0FBVyxDQUFDLGVBQWU7QUFDekIsbUJBQWEsSUFBSSxPQUFPLElBQUksU0FBUyxPQUFPLElBQUksQ0FBQyxVQUFVLE9BQU8sSUFBSSxJQUFJLElBQUksTUFBTSxFQUFFLEtBQUssb0JBQW9CLElBQUksT0FBTyxDQUFDO0FBQzNILG9CQUFjO0FBQUEsSUFDaEIsV0FBVyxDQUFDLGdCQUFnQjtBQUMxQixtQkFBYSxJQUFJLE9BQU8sSUFBSSxPQUFPLE9BQU8sSUFBSSxDQUFDLFdBQVcsT0FBTyxJQUFJLElBQUksSUFBSSxNQUFNLEVBQUUsS0FBSyxxQkFBcUIsSUFBSSxPQUFPLENBQUM7QUFDM0gsb0JBQWM7QUFBQSxJQUNoQixXQUFXLE9BQU87QUFDaEIsbUJBQWEsZUFBZSxZQUFZLElBQUksTUFBTSxFQUFFLEdBQUcsU0FBUztBQUNoRSxvQkFBYztBQUFBLElBQ2hCO0FBRUEsV0FBTztBQUFBLE1BQ0w7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQU1PLFdBQVMsaUJBQWlCLGFBQStDO0FBQzlFLGFBQVMsSUFBSSxHQUFHLElBQUksaUJBQWlCLFFBQVEsS0FBSztBQUNoRCxVQUFJLFlBQVksQ0FBQyxJQUFJLGlCQUFpQixDQUFDLEdBQUc7QUFDeEMsZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7OztBQ3hJQSxNQUFNLFdBQVc7QUFFVixNQUFNLGVBQXlCO0FBQUEsSUFDcEMsZUFBZTtBQUFBLElBQ2YsV0FBVztBQUFBLElBQ1gsV0FBVztBQUFBLElBQ1gsT0FBTztBQUFBLElBQ1AsV0FBVztBQUFBLEVBQ2I7QUFFQSxNQUFNLGlCQUFpQixvQkFBSSxJQUFvQjtBQUMvQyxNQUFJLGFBQXVCLEVBQUUsR0FBRyxhQUFhO0FBRTdDLFdBQVMsVUFBVSxLQUF3QjtBQUN6QyxRQUFJLENBQUMsT0FBTyxPQUFPLFFBQVEsVUFBVTtBQUNuQyxhQUFPLEVBQUUsR0FBRyxhQUFhO0FBQUEsSUFDM0I7QUFDQSxVQUFNLE1BQU07QUFDWixXQUFPO0FBQUEsTUFDTCxlQUFlO0FBQUEsTUFDZixXQUFXLE9BQU8sSUFBSSxjQUFjLFlBQVksT0FBTyxTQUFTLElBQUksU0FBUyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxJQUFJLFNBQVMsQ0FBQyxJQUFJO0FBQUEsTUFDMUgsV0FBVyxPQUFPLElBQUksY0FBYyxZQUFZLE9BQU8sU0FBUyxJQUFJLFNBQVMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sSUFBSSxTQUFTLENBQUMsSUFBSTtBQUFBLE1BQzFILE9BQU8sT0FBTyxJQUFJLFVBQVUsWUFBWSxJQUFJLFFBQVE7QUFBQSxNQUNwRCxXQUFXLE9BQU8sSUFBSSxjQUFjLFlBQVksSUFBSSxZQUFZO0FBQUEsSUFDbEU7QUFBQSxFQUNGO0FBRU8sV0FBUyxnQkFBMEI7QUFDeEMsV0FBTztBQUFBLEVBQ1Q7QUFFQSxpQkFBc0IsY0FBaUM7QUFDckQsVUFBTSxVQUFVLE9BQU8sWUFBWTtBQUNuQyxRQUFJO0FBQ0YsVUFBSSxTQUFTO0FBQ1gsY0FBTSxTQUFTLE1BQU0sUUFBUSxLQUFLO0FBQUEsVUFDaEMsUUFBUSxJQUFjLFVBQVUsWUFBWTtBQUFBLFVBQzVDLElBQUksUUFBYyxDQUFDLFlBQVksV0FBVyxNQUFNLFFBQVEsSUFBSSxHQUFHLEdBQUcsQ0FBQztBQUFBLFFBQ3JFLENBQUM7QUFDRCxZQUFJLFFBQVE7QUFDVix1QkFBYSxVQUFVLE1BQU07QUFDN0IsaUJBQU87QUFBQSxRQUNUO0FBQUEsTUFDRixPQUFPO0FBQ0wsWUFBSTtBQUNGLGdCQUFNLE1BQU0sT0FBTyxhQUFhLFFBQVEsUUFBUSxLQUFLLGVBQWUsSUFBSSxRQUFRO0FBQ2hGLGNBQUksS0FBSztBQUNQLHlCQUFhLFVBQVUsS0FBSyxNQUFNLEdBQUcsQ0FBQztBQUN0QyxtQkFBTztBQUFBLFVBQ1Q7QUFBQSxRQUNGLFFBQVE7QUFDTixnQkFBTSxNQUFNLGVBQWUsSUFBSSxRQUFRO0FBQ3ZDLGNBQUksS0FBSztBQUNQLHlCQUFhLFVBQVUsS0FBSyxNQUFNLEdBQUcsQ0FBQztBQUN0QyxtQkFBTztBQUFBLFVBQ1Q7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0YsUUFBUTtBQUFBLElBRVI7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUVPLFdBQVMsWUFBWSxPQUFnQztBQUMxRCxpQkFBYTtBQUFBLE1BQ1gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsV0FBVyxLQUFLLElBQUksV0FBVyxXQUFXLE1BQU0sYUFBYSxDQUFDO0FBQUEsTUFDOUQsV0FBVyxLQUFLLElBQUksV0FBVyxXQUFXLE1BQU0sYUFBYSxDQUFDO0FBQUEsSUFDaEU7QUFFQSxVQUFNLFVBQVUsT0FBTyxZQUFZO0FBQ25DLFFBQUksU0FBUztBQUNYLGNBQVEsSUFBSSxVQUFVLFVBQVUsRUFBRSxNQUFNLE1BQU07QUFBQSxNQUFDLENBQUM7QUFBQSxJQUNsRCxPQUFPO0FBQ0wsWUFBTSxhQUFhLEtBQUssVUFBVSxVQUFVO0FBQzVDLHFCQUFlLElBQUksVUFBVSxVQUFVO0FBQ3ZDLFVBQUk7QUFDRixlQUFPLGFBQWEsUUFBUSxVQUFVLFVBQVU7QUFBQSxNQUNsRCxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRU8sV0FBUyxpQkFBaUIsYUFBa0Q7QUFDakYsVUFBTSxVQUFVLE9BQU8sWUFBWTtBQUNuQyxRQUFJLENBQUMsU0FBUyxZQUFZO0FBQ3hCLGFBQU8sTUFBTTtBQUFBLE1BQUM7QUFBQSxJQUNoQjtBQUNBLFdBQU8sUUFBUTtBQUFBLE1BQ2IsTUFBTTtBQUNKLGNBQU0sT0FBTyxZQUFZO0FBQ3pCLHFCQUFhO0FBQUEsVUFDWCxHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxXQUFXLEtBQUssSUFBSSxXQUFXLFdBQVcsS0FBSyxhQUFhLENBQUM7QUFBQSxVQUM3RCxXQUFXLEtBQUssSUFBSSxXQUFXLFdBQVcsS0FBSyxhQUFhLENBQUM7QUFBQSxRQUMvRDtBQUNBLGVBQU8sRUFBRSxDQUFDLFFBQVEsR0FBRyxXQUFXO0FBQUEsTUFDbEM7QUFBQSxNQUNBLEVBQUUsWUFBWSxJQUFNO0FBQUEsSUFDdEI7QUFBQSxFQUNGOzs7QUMxR0Esc0JBQW1COzs7QUNBbkIsc0JBQTZCO0FBYzdCLE1BQU0sWUFBNkQ7QUFBQSxJQUNqRSxRQUFnQixFQUFFLEtBQUssMkJBQTJCLFFBQVEsS0FBSztBQUFBLElBQy9ELGNBQWdCLEVBQUUsS0FBSyxpQ0FBaUMsUUFBUSxLQUFLO0FBQUEsSUFDckUsZUFBZ0IsRUFBRSxLQUFLLGtDQUFrQyxRQUFRLEtBQUs7QUFBQSxJQUN0RSxnQkFBZ0IsRUFBRSxLQUFLLG1DQUFtQyxRQUFRLEtBQUs7QUFBQSxJQUN2RSxRQUFnQixFQUFFLEtBQUssMkJBQTJCLFFBQVEsS0FBSztBQUFBLElBQy9ELE9BQWdCLEVBQUUsS0FBSywwQkFBMEIsUUFBUSxLQUFLO0FBQUEsSUFDOUQsYUFBZ0IsRUFBRSxLQUFLLGdDQUFnQyxRQUFRLEtBQUs7QUFBQSxJQUNwRSxXQUFnQixFQUFFLEtBQUssOEJBQThCLFFBQVEsS0FBSztBQUFBLElBQ2xFLFVBQWdCLEVBQUUsS0FBSyw2QkFBNkIsUUFBUSxJQUFLO0FBQUEsSUFDakUsVUFBZ0IsRUFBRSxLQUFLLDZCQUE2QixRQUFRLElBQUs7QUFBQSxFQUNuRTtBQUVBLE1BQU0sZUFBTixNQUFtQjtBQUFBLElBQ1QsTUFBbUI7QUFBQSxJQUNuQixNQUFxQyxDQUFDO0FBQUEsSUFDdEMsY0FBYztBQUFBLElBQ2QsV0FBVztBQUFBLElBQ1gsUUFBUTtBQUFBLElBRVQsS0FBSyxjQUE2QjtBQUN2QyxXQUFLLFFBQVE7QUFDYiwyQkFBTyxLQUFLLEtBQUssS0FBSztBQUN0QixVQUFJLEtBQUssWUFBYTtBQUN0QixXQUFLLGNBQWM7QUFFbkIsV0FBSyxNQUFNLElBQUksbUJBQUs7QUFBQSxRQUNsQixLQUFLLENBQUMsNEJBQTRCO0FBQUEsUUFDbEMsTUFBTTtBQUFBLFFBQ04sUUFBUTtBQUFBLFFBQ1IsU0FBUztBQUFBLE1BQ1gsQ0FBQztBQUVELE1BQUMsT0FBTyxLQUFLLFNBQVMsRUFBZSxRQUFRLENBQUMsUUFBUTtBQUNwRCxjQUFNLE1BQU0sVUFBVSxHQUFHO0FBQ3pCLGFBQUssSUFBSSxHQUFHLElBQUksSUFBSSxtQkFBSztBQUFBLFVBQ3ZCLEtBQUssQ0FBQyxJQUFJLEdBQUc7QUFBQSxVQUNiLFFBQVEsSUFBSTtBQUFBLFVBQ1osU0FBUztBQUFBLFFBQ1gsQ0FBQztBQUFBLE1BQ0gsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLG9CQUEwQjtBQUMvQixVQUFJLENBQUMsS0FBSyxhQUFhO0FBQ3JCLGFBQUssS0FBSyxLQUFLLEtBQUs7QUFBQSxNQUN0QjtBQUNBLFdBQUssV0FBVztBQUNoQixVQUFJO0FBQ0YsWUFBSSxxQkFBTyxPQUFPLHFCQUFPLElBQUksVUFBVSxhQUFhO0FBQ2xELCtCQUFPLElBQUksT0FBTyxFQUFFLE1BQU0sTUFBTTtBQUFBLFVBQUMsQ0FBQztBQUFBLFFBQ3BDO0FBQ0EsWUFBSSxLQUFLLE9BQU8sQ0FBQyxLQUFLLElBQUksUUFBUSxLQUFLLENBQUMsS0FBSyxPQUFPO0FBQ2xELGVBQUssSUFBSSxLQUFLO0FBQUEsUUFDaEI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUFBLElBRU8sS0FBSyxLQUFtQjtBQUM3QixVQUFJLENBQUMsS0FBSyxZQUFZLEtBQUssTUFBTztBQUNsQyxZQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUc7QUFDMUIsVUFBSSxPQUFPO0FBQ1QsWUFBSTtBQUNGLGdCQUFNLEtBQUs7QUFBQSxRQUNiLFFBQVE7QUFBQSxRQUVSO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLFVBQW1CO0FBQ3hCLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVPLFNBQVMsTUFBcUI7QUFDbkMsV0FBSyxRQUFRO0FBQ2IsMkJBQU8sS0FBSyxJQUFJO0FBQ2hCLFVBQUksQ0FBQyxRQUFRLEtBQUssWUFBWSxLQUFLLE9BQU8sQ0FBQyxLQUFLLElBQUksUUFBUSxHQUFHO0FBQzdELFlBQUk7QUFDRixlQUFLLElBQUksS0FBSztBQUFBLFFBQ2hCLFFBQVE7QUFBQSxRQUVSO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLGFBQXNCO0FBQzNCLFdBQUssU0FBUyxDQUFDLEtBQUssS0FBSztBQUN6QixVQUFJLENBQUMsS0FBSyxPQUFPO0FBQ2YsYUFBSyxLQUFLLFVBQVU7QUFBQSxNQUN0QjtBQUNBLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxFQUNGO0FBRU8sTUFBTSxlQUFlLElBQUksYUFBYTs7O0FEM0d0QyxNQUFNLFlBQU4sY0FBd0IsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDMUMsY0FBYztBQUNaLFlBQU0sV0FBVztBQUFBLElBQ25CO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixXQUFLLEtBQUssTUFBTSxlQUFlLG9DQUFvQztBQUNuRSxXQUFLLEtBQUssTUFBTSxVQUFVLDJCQUEyQjtBQUNyRCxXQUFLLEtBQUssTUFBTSxXQUFXLDRCQUE0QjtBQUN2RCxXQUFLLEtBQUssTUFBTSxZQUFZLDZCQUE2QjtBQUN6RCxXQUFLLEtBQUssTUFBTSxTQUFTLDBCQUEwQjtBQUNuRCxXQUFLLEtBQUssTUFBTSxtQkFBbUIsb0NBQW9DO0FBQ3ZFLFdBQUssS0FBSyxNQUFNLGlCQUFpQixrQ0FBa0M7QUFBQSxJQUNyRTtBQUFBLElBRU8sU0FBZTtBQUVwQixtQkFBYSxLQUFLLGNBQWMsRUFBRSxLQUFLO0FBQ3ZDLGtCQUFZLEVBQUUsS0FBSyxDQUFDLFNBQVM7QUFDM0IscUJBQWEsU0FBUyxLQUFLLEtBQUs7QUFBQSxNQUNsQyxDQUFDO0FBRUQsV0FBSyxNQUFNLE1BQU0sWUFBWTtBQUFBLElBQy9CO0FBQUEsRUFDRjs7O0FFNUJBLE1BQUFDLGlCQUFtQjtBQVlaLE1BQU0sZ0JBQU4sY0FBNEIsZUFBQUMsUUFBTyxNQUFNO0FBQUEsSUFDdEMsVUFBVTtBQUFBLElBQ1YsYUFBYTtBQUFBLElBQ2IsZ0JBQWdCO0FBQUEsSUFDaEIsV0FBVztBQUFBLElBRVg7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBLGFBQWE7QUFBQSxJQUNiLGFBQWE7QUFBQSxJQUVyQixjQUFjO0FBQ1osWUFBTSxlQUFlO0FBQUEsSUFDdkI7QUFBQSxJQUVPLEtBQUssTUFBMkI7QUFDckMsV0FBSyxVQUFVLFFBQVEsTUFBTSxPQUFPO0FBQ3BDLFdBQUssYUFBYSxNQUFNLFNBQVM7QUFDakMsV0FBSyxnQkFBZ0IsTUFBTSxpQkFBaUI7QUFDNUMsV0FBSyxXQUFXLE1BQU0sWUFBWTtBQUFBLElBQ3BDO0FBQUEsSUFFTyxTQUFlO0FBQ3BCLFdBQUssYUFBYTtBQUNsQixXQUFLLGFBQWE7QUFFbEIsV0FBSyxLQUFLLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxhQUFhLEVBQUUsVUFBVSxHQUFHO0FBQzNELFdBQUssV0FBVyxLQUFLLElBQUksU0FBUztBQUNsQyxXQUFLLGFBQWEsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGlCQUFpQixFQUFFLFVBQVUsR0FBRztBQUV2RSxXQUFLLGNBQWMsS0FBSyxJQUNyQixLQUFLLEdBQUcsR0FBRyxLQUFLLFVBQVUsMkJBQTJCLHNCQUFzQjtBQUFBLFFBQzFFLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU8sS0FBSyxVQUFVLFlBQVk7QUFBQSxRQUNsQyxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFdBQUssVUFBVSxLQUFLLElBQ2pCO0FBQUEsUUFDQztBQUFBLFFBQ0E7QUFBQSxRQUNBLEtBQUssVUFDRCwrQ0FDQSw2Q0FBNkMsS0FBSyxRQUFRO0FBQUEsUUFDOUQ7QUFBQSxVQUNFLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLE9BQU87QUFBQSxRQUNUO0FBQUEsTUFDRixFQUNDLFVBQVUsR0FBRztBQUVoQixXQUFLLFlBQVksS0FBSyxJQUNuQixLQUFLLEdBQUcsR0FBRyxnQkFBZ0IsS0FBSyxXQUFXLGVBQWUsQ0FBQyxpQ0FBNEIsS0FBSyxhQUFhLElBQUksYUFBYSxNQUFNLElBQUk7QUFBQSxRQUNuSSxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFlBQU0sT0FBTyxLQUFLLElBQUksY0FBYyxFQUFFLFdBQVcsS0FBSyxVQUFVO0FBQ2hFLFdBQUssV0FBVyxLQUFLLElBQ2xCLEtBQUssR0FBRyxHQUFHLG9CQUFvQixLQUFLLGVBQWUsQ0FBQyxRQUFRO0FBQUEsUUFDM0QsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixXQUFLLFFBQVEsS0FBSyxJQUFJLFNBQVM7QUFDL0IsV0FBSyxXQUFXLEtBQUssSUFDbEIsS0FBSyxHQUFHLEdBQUcsZUFBZTtBQUFBLFFBQ3pCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsV0FBSyxTQUFTLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxLQUFLLEVBQUUsRUFBRSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDakYsV0FBSyxPQUFPLEdBQUcsZUFBZSxNQUFNO0FBQ2xDLGFBQUssYUFBYTtBQUNsQixhQUFLLFdBQVc7QUFBQSxNQUNsQixDQUFDO0FBQ0QsV0FBSyxPQUFPLEdBQUcsY0FBYyxNQUFNO0FBQ2pDLGFBQUssYUFBYTtBQUNsQixhQUFLLFdBQVc7QUFBQSxNQUNsQixDQUFDO0FBQ0QsV0FBSyxPQUFPLEdBQUcsZUFBZSxNQUFNLEtBQUssWUFBWSxDQUFDO0FBRXRELFdBQUssTUFBTSxVQUFVLEdBQUcsaUJBQWlCLE1BQU0sS0FBSyxZQUFZLENBQUM7QUFDakUsV0FBSyxNQUFNLFVBQVUsR0FBRyxpQkFBaUIsTUFBTSxLQUFLLFlBQVksQ0FBQztBQUVqRSxXQUFLLE9BQU8sS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU07QUFDL0MsV0FBSyxNQUFNLEdBQUcsVUFBVSxLQUFLLGNBQWMsSUFBSTtBQUMvQyxXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsYUFBSyxNQUFNLElBQUksVUFBVSxLQUFLLGNBQWMsSUFBSTtBQUFBLE1BQ2xELENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxhQUFzQjtBQUMzQixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxnQkFBd0I7QUFDN0IsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRU8sY0FBb0I7QUFDekIsVUFBSSxLQUFLLFdBQVk7QUFDckIsV0FBSyxhQUFhO0FBQ2xCLG1CQUFhLGtCQUFrQjtBQUMvQixtQkFBYSxLQUFLLFVBQVU7QUFDNUIsV0FBSyxNQUFNLE1BQU0sYUFBYSxFQUFFLFlBQVksR0FBRyxPQUFPLEdBQUcsUUFBUSxFQUFFLENBQUM7QUFBQSxJQUN0RTtBQUFBLElBRVEsYUFBYSxVQUFxQztBQUN4RCxXQUFLLE9BQU8sU0FBUyxPQUFPLFNBQVMsTUFBTTtBQUFBLElBQzdDO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixZQUFNLElBQUk7QUFDVixZQUFNLElBQUk7QUFDVixZQUFNLEtBQUssS0FBSyxPQUFPLElBQUksSUFBSTtBQUMvQixZQUFNLEtBQUssS0FBSyxPQUFPLElBQUksSUFBSTtBQUMvQixXQUFLLE1BQU0sTUFBTTtBQUNqQixXQUFLLE1BQU0sVUFBVSxLQUFLLGFBQWEsVUFBVyxTQUFVLENBQUM7QUFDN0QsV0FBSyxNQUFNLGdCQUFnQixJQUFJLElBQUksR0FBRyxHQUFHLEVBQUU7QUFDM0MsV0FBSyxNQUFNLFVBQVUsR0FBRyxVQUFVLEtBQUssYUFBYSxJQUFJLElBQUk7QUFDNUQsV0FBSyxNQUFNLGtCQUFrQixJQUFJLElBQUksR0FBRyxHQUFHLEVBQUU7QUFBQSxJQUMvQztBQUFBLElBRVEsT0FBTyxHQUFXLEdBQWlCO0FBQ3pDLFlBQU0sS0FBSyxJQUFJO0FBQ2YsWUFBTSxLQUFLLElBQUk7QUFDZixZQUFNLFVBQVUsSUFBSSxPQUFPLElBQUk7QUFFL0IsWUFBTSxVQUFVLEtBQUssSUFBSSxJQUFJLE1BQU0sSUFBSSxJQUFJO0FBQzNDLFdBQUssR0FBRyxZQUFZLElBQUksRUFBRSxFQUFFLFNBQVMsT0FBTztBQUU1QyxZQUFNLFFBQVEsS0FBSyxJQUFJLElBQUksSUFBSSxVQUFVLE1BQU0sR0FBRztBQUNsRCxZQUFNLFFBQVEsS0FBSyxJQUFJLElBQUksSUFBSSxVQUFVLE1BQU0sR0FBRztBQUNsRCxZQUFNLFFBQVEsS0FBSyxRQUFRO0FBQzNCLFlBQU0sUUFBUSxLQUFLLFFBQVE7QUFFM0IsV0FBSyxTQUFTLE1BQU07QUFDcEIsV0FBSyxTQUFTLFVBQVUsUUFBVSxJQUFJO0FBQ3RDLFdBQUssU0FBUyxnQkFBZ0IsT0FBTyxPQUFPLE9BQU8sT0FBTyxFQUFFO0FBQzVELFdBQUssU0FBUyxVQUFVLEdBQUcsS0FBSyxVQUFVLFdBQVcsVUFBVSxJQUFJO0FBQ25FLFdBQUssU0FBUyxrQkFBa0IsT0FBTyxPQUFPLE9BQU8sT0FBTyxFQUFFO0FBRTlELFlBQU0sV0FBVyxVQUFVLEtBQUs7QUFDaEMsV0FBSyxXQUFXLFlBQVksSUFBSSxTQUFTLFVBQVUsS0FBSyxHQUFHLEVBQUUsU0FBUyxXQUFXLEdBQUc7QUFFcEYsV0FBSyxZQUFZLFlBQVksVUFBVSxTQUFTLE1BQU0sRUFBRSxZQUFZLElBQUksU0FBUyxVQUFVLE1BQU0sSUFBSTtBQUNyRyxXQUFLLFFBQ0YsWUFBWSxVQUFVLFNBQVMsTUFBTSxFQUNyQyxpQkFBaUIsUUFBUSxFQUFFLEVBQzNCLFNBQVMsUUFBUSxFQUNqQixZQUFZLElBQUksU0FBUyxVQUFVLE1BQU0sSUFBSTtBQUNoRCxXQUFLLFVBQ0YsWUFBWSxVQUFVLFNBQVMsTUFBTSxFQUNyQyxZQUFZLElBQUksU0FBUyxVQUFVLE1BQU0sSUFBSTtBQUNoRCxXQUFLLFNBQ0YsWUFBWSxVQUFVLFNBQVMsTUFBTSxFQUNyQyxZQUFZLElBQUksU0FBUyxVQUFVLE1BQU0sSUFBSTtBQUVoRCxZQUFNLE9BQU8sUUFBUSxTQUFTLFVBQVUsS0FBSztBQUM3QyxXQUFLLE9BQU8sWUFBWSxJQUFJLElBQUk7QUFDaEMsV0FBSyxTQUFTLFlBQVksSUFBSSxJQUFJO0FBQ2xDLFdBQUssV0FBVztBQUFBLElBQ2xCO0FBQUEsRUFDRjs7O0FDdE1BLE1BQUFDLGlCQUFtQjtBQWtFWixNQUFNLFlBQU4sY0FBd0IsZUFBQUMsUUFBTyxNQUFNO0FBQUE7QUFBQSxJQUVsQyxhQUFhO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixTQUFTO0FBQUEsSUFDVCxZQUFZO0FBQUEsSUFDWixZQUFZO0FBQUEsSUFDWixTQUFTO0FBQUEsSUFDVCxjQUFjO0FBQUEsSUFDZCxpQkFBaUI7QUFBQSxJQUNqQixvQkFBb0I7QUFBQSxJQUNwQixVQUFVO0FBQUEsSUFDVixzQkFBc0I7QUFBQSxJQUN0QixjQUFjO0FBQUEsSUFDZCxrQkFBa0I7QUFBQSxJQUNsQixlQUFlO0FBQUEsSUFDZixxQkFBZ0MsQ0FBQztBQUFBLElBRWpDLFdBQTRCLENBQUM7QUFBQSxJQUM3QixZQUE4QixDQUFDO0FBQUEsSUFDL0IsV0FBNEIsQ0FBQztBQUFBLElBQzdCLFlBQThCO0FBQUEsSUFDOUI7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBLFFBQVE7QUFBQSxJQUNSLFFBQVE7QUFBQSxJQUNSLFVBQVU7QUFBQSxJQUNWLFNBQVM7QUFBQSxJQUNULFNBQVM7QUFBQSxJQUNULGVBQWU7QUFBQSxJQUNmLFdBQVc7QUFBQSxJQUNYLGFBQXVDLENBQUMsS0FBSyxLQUFLLEdBQUc7QUFBQSxJQUNyRCxzQkFBc0I7QUFBQSxJQUN0QixzQkFBc0I7QUFBQTtBQUFBLElBR3RCO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLGNBQXlDLENBQUM7QUFBQTtBQUFBLElBRzFDO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsUUFBa0IsQ0FBQztBQUFBO0FBQUEsSUFHbkI7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBO0FBQUEsSUFDQSxhQUFhO0FBQUEsSUFDYjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQSxhQUFhLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLElBQzlCLGdCQUFnQjtBQUFBLElBQ2hCLGdCQUFxQztBQUFBLElBRTdDLGNBQWM7QUFDWixZQUFNLFdBQVc7QUFBQSxJQUNuQjtBQUFBLElBRU8sS0FBSyxNQUF1RTtBQUNqRixXQUFLLGFBQWEsTUFBTSxjQUFjO0FBQ3RDLFdBQUssUUFBUSxNQUFNLFNBQVM7QUFDNUIsV0FBSyxTQUFTLE1BQU0sVUFBVTtBQUFBLElBQ2hDO0FBQUEsSUFFTyxTQUFlO0FBRXBCLFdBQUssWUFBWTtBQUNqQixXQUFLLFNBQVM7QUFDZCxXQUFLLGNBQWM7QUFDbkIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyxVQUFVO0FBQ2YsV0FBSyxzQkFBc0I7QUFDM0IsV0FBSyxjQUFjO0FBQ25CLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssZUFBZTtBQUNwQixXQUFLLFdBQVcsQ0FBQztBQUNqQixXQUFLLFlBQVksQ0FBQztBQUNsQixXQUFLLFdBQVcsQ0FBQztBQUNqQixXQUFLLFlBQVk7QUFDakIsV0FBSyxRQUFRLENBQUM7QUFDZCxXQUFLLGNBQWMsQ0FBQztBQUNwQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxxQkFBcUIsQ0FBQztBQUUzQixZQUFNLE9BQU8sY0FBYztBQUMzQixXQUFLLFlBQVksS0FBSztBQUV0QixXQUFLLGVBQWUsYUFBYSxLQUFLLElBQUksS0FBSyxZQUFZLGFBQWEsU0FBUyxDQUFDLENBQUM7QUFDbkYsV0FBSyxXQUFXLFlBQVksR0FBRyxHQUFHLEdBQUcsS0FBSyxZQUFZO0FBR3RELFdBQUssTUFBTSxPQUFPLG1CQUFtQjtBQUdyQyxXQUFLLEtBQUssS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGFBQWEsRUFBRSxVQUFVLEdBQUcsRUFBRSxTQUFTLENBQUM7QUFDdkUsV0FBSyxXQUFXLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBQzlDLFdBQUssU0FBUyxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUM3QyxXQUFLLFFBQVEsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFHNUMsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsY0FBTSxNQUFNLEtBQUssSUFDZCxLQUFLLEdBQUcsR0FBRyxHQUFHLFlBQVksQ0FBQyxDQUFDLE9BQUksaUJBQWlCLENBQUMsQ0FBQyxJQUFJO0FBQUEsVUFDdEQsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsV0FBVztBQUFBLFVBQ1gsT0FBTztBQUFBLFVBQ1AsaUJBQWlCO0FBQUEsVUFDakIsU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxRQUN4QixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxDQUFDO0FBQ2IsYUFBSyxZQUFZLEtBQUssR0FBRztBQUFBLE1BQzNCO0FBR0EsV0FBSyxXQUFXLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxpQkFBaUIsRUFBRSxVQUFVLEdBQUcsRUFBRSxTQUFTLEVBQUU7QUFDbEYsV0FBSyxtQkFBbUIsS0FBSyxJQUMxQixLQUFLLEdBQUcsR0FBRyxlQUFlO0FBQUEsUUFDekIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFNBQVMsRUFBRTtBQUVkLFdBQUssbUJBQW1CLEtBQUssSUFDMUIsS0FBSyxHQUFHLEdBQUcsS0FBSyxhQUFhLFFBQVE7QUFBQSxRQUNwQyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBRWQsV0FBSyxpQkFBaUIsS0FBSyxJQUN4QixLQUFLLEdBQUcsR0FBRyxLQUFLLGFBQWEsTUFBTTtBQUFBLFFBQ2xDLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxTQUFTLEVBQUU7QUFFZCxXQUFLLGlCQUFpQixLQUFLLElBQ3hCLEtBQUssR0FBRyxHQUFHLEtBQUssS0FBSyxhQUFhLENBQUMsVUFBVSxLQUFLLGFBQWEsSUFBSSxJQUFJO0FBQUEsUUFDdEUsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFNBQVMsRUFBRTtBQUVkLFdBQUssa0JBQWtCLEtBQUssSUFDekIsS0FBSyxHQUFHLEdBQUcsSUFBSTtBQUFBLFFBQ2QsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFNBQVMsRUFBRTtBQUdkLFlBQU0sWUFBaUY7QUFBQSxRQUNyRixFQUFFLE1BQU0sVUFBVSxPQUFPLGNBQWMsS0FBSyxxQkFBZ0IsT0FBTyxVQUFVO0FBQUEsUUFDN0UsRUFBRSxNQUFNLFdBQVcsT0FBTyxlQUFlLEtBQUssb0JBQWUsT0FBTyxVQUFVO0FBQUEsUUFDOUUsRUFBRSxNQUFNLFlBQVksT0FBTyxnQkFBZ0IsS0FBSyxvQkFBZSxPQUFPLFVBQVU7QUFBQSxNQUNsRjtBQUVBLGlCQUFXLFFBQVEsV0FBVztBQUM1QixjQUFNLEtBQUssS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFDMUMsY0FBTSxPQUFPLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxLQUFLLElBQUksRUFBRSxVQUFVLEdBQUcsRUFBRSxTQUFTLEVBQUU7QUFDdkUsY0FBTSxRQUFRLEtBQUssSUFDaEIsS0FBSyxHQUFHLEdBQUcsS0FBSyxPQUFPO0FBQUEsVUFDdEIsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsV0FBVztBQUFBLFVBQ1gsT0FBTyxLQUFLO0FBQUEsUUFDZCxDQUFDLEVBQ0EsU0FBUyxFQUFFO0FBQ2QsY0FBTSxNQUFNLEtBQUssSUFDZCxLQUFLLEdBQUcsR0FBRyxLQUFLLEtBQUs7QUFBQSxVQUNwQixZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixPQUFPO0FBQUEsUUFDVCxDQUFDLEVBQ0EsU0FBUyxFQUFFO0FBQ2QsY0FBTSxPQUFPLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxLQUFLLEVBQUUsRUFBRSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUMsRUFBRSxTQUFTLEVBQUU7QUFFN0YsY0FBTSxVQUFVLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQy9DLGNBQU0sWUFBWSxLQUFLLElBQ3BCLEtBQUssR0FBRyxHQUFHLFVBQUs7QUFBQSxVQUNmLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxVQUNYLE9BQU87QUFBQSxRQUNULENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLEVBQUU7QUFDZCxjQUFNLFlBQVksS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLElBQUksRUFBRSxFQUFFLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQyxFQUFFLFNBQVMsRUFBRTtBQUVqRyxjQUFNLE9BQWU7QUFBQSxVQUNuQixNQUFNLEtBQUs7QUFBQSxVQUNYO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0EsR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFFBQ0w7QUFDQSxhQUFLLE1BQU0sS0FBSyxJQUFJO0FBRXBCLGFBQUssR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDeEQsdUJBQWEsa0JBQWtCO0FBQy9CLGNBQUksS0FBSyxlQUFlLEtBQUsscUJBQXFCLEtBQUssT0FBUTtBQUMvRCxjQUFJLFFBQVEsZ0JBQWdCLEdBQUc7QUFDN0IsaUJBQUssa0JBQWtCLEtBQUssSUFBSTtBQUNoQztBQUFBLFVBQ0Y7QUFDQSxlQUFLLGFBQWEsS0FBSyxNQUFNLFFBQVEsR0FBRyxRQUFRLENBQUM7QUFBQSxRQUNuRCxDQUFDO0FBRUQsa0JBQVUsR0FBRyxlQUFlLE1BQU07QUFDaEMsdUJBQWEsa0JBQWtCO0FBQy9CLGNBQUksS0FBSyxlQUFlLEtBQUsscUJBQXFCLEtBQUssT0FBUTtBQUMvRCxlQUFLLGtCQUFrQixLQUFLLElBQUk7QUFBQSxRQUNsQyxDQUFDO0FBQUEsTUFDSDtBQUdBLFdBQUssaUJBQWlCLEtBQUssSUFDeEIsS0FBSyxHQUFHLEdBQUcsSUFBSTtBQUFBLFFBQ2QsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFNBQVMsRUFBRTtBQUVkLFdBQUssaUJBQWlCLEtBQUssSUFDeEIsS0FBSyxHQUFHLEdBQUcsZ0JBQWdCO0FBQUEsUUFDMUIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFNBQVMsRUFBRTtBQUVkLFdBQUssaUJBQWlCLEtBQUssSUFDeEIsS0FBSyxHQUFHLEdBQUcsTUFBTTtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLEVBQUU7QUFFZCxXQUFLLGVBQWUsS0FBSyxJQUN0QixLQUFLLEdBQUcsR0FBRyxVQUFVO0FBQUEsUUFDcEIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFNBQVMsRUFBRTtBQUVkLFdBQUssZUFBZSxLQUFLLElBQ3RCLEtBQUssR0FBRyxHQUFHLFdBQVc7QUFBQSxRQUNyQixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsU0FBUyxFQUFFO0FBRWQsV0FBSyxpQkFBaUIsS0FBSyxJQUN4QixLQUFLLEdBQUcsR0FBRyx1QkFBdUI7QUFBQSxRQUNqQyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsU0FBUyxFQUFFO0FBRWQsV0FBSyxpQkFBaUIsS0FBSyxJQUN4QixLQUFLLEdBQUcsR0FBRyxpQkFBaUI7QUFBQSxRQUMzQixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBRWQsV0FBSyxxQkFBcUIsS0FBSyxJQUM1QixLQUFLLEdBQUcsR0FBRyxrQkFBa0I7QUFBQSxRQUM1QixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsU0FBUyxFQUFFO0FBRWQsV0FBSyxtQkFBbUIsS0FBSyxJQUMxQixLQUFLLEdBQUcsR0FBRyxRQUFRO0FBQUEsUUFDbEIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRyxDQUFDLEVBQ2QsU0FBUyxFQUFFO0FBR2QsV0FBSyxhQUFhLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQ2pELFdBQUssZUFBZSxLQUFLLElBQ3RCLEtBQUssR0FBRyxHQUFHLGFBQWE7QUFBQSxRQUN2QixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBQ2QsV0FBSyxlQUFlLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxLQUFLLEVBQUUsRUFBRSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUMsRUFBRSxTQUFTLEVBQUU7QUFDcEcsV0FBSyxhQUFhLEdBQUcsZUFBZSxNQUFNO0FBQ3hDLHFCQUFhLGtCQUFrQjtBQUMvQixhQUFLLGtCQUFrQixJQUFJO0FBQUEsTUFDN0IsQ0FBQztBQUVELFdBQUssWUFBWSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUNoRCxXQUFLLGNBQWMsS0FBSyxJQUNyQixLQUFLLEdBQUcsR0FBRyxLQUFLLFlBQVksY0FBYyxjQUFjO0FBQUEsUUFDdkQsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRTtBQUNkLFdBQUssY0FBYyxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsS0FBSyxFQUFFLEVBQUUsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDLEVBQUUsU0FBUyxFQUFFO0FBQ25HLFdBQUssWUFBWSxHQUFHLGVBQWUsTUFBTTtBQUN2QyxxQkFBYSxrQkFBa0I7QUFDL0IscUJBQWEsS0FBSyxVQUFVO0FBQzVCLGFBQUssWUFBWSxDQUFDLEtBQUs7QUFDdkIsb0JBQVksRUFBRSxXQUFXLEtBQUssVUFBVSxDQUFDO0FBQ3pDLGFBQUssZ0JBQWdCO0FBQUEsTUFDdkIsQ0FBQztBQUVELFdBQUssWUFBWSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUNoRCxXQUFLLGNBQWMsS0FBSyxJQUNyQixLQUFLLEdBQUcsR0FBRyxhQUFhLFFBQVEsSUFBSSxhQUFhLFdBQVc7QUFBQSxRQUMzRCxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBQ2QsV0FBSyxjQUFjLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxLQUFLLEVBQUUsRUFBRSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUMsRUFBRSxTQUFTLEVBQUU7QUFDbkcsV0FBSyxZQUFZLEdBQUcsZUFBZSxNQUFNO0FBQ3ZDLHFCQUFhLGtCQUFrQjtBQUMvQixjQUFNLFFBQVEsYUFBYSxXQUFXO0FBQ3RDLG9CQUFZLEVBQUUsTUFBTSxDQUFDO0FBQ3JCLGFBQUssWUFBWSxRQUFRLFFBQVEsYUFBYSxTQUFTO0FBQUEsTUFDekQsQ0FBQztBQUdELFdBQUssWUFBWSxLQUFLLElBQ25CLEtBQUssR0FBRyxHQUFHLElBQUk7QUFBQSxRQUNkLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLGlCQUFpQjtBQUFBLFFBQ2pCLFNBQVMsRUFBRSxHQUFHLElBQUksR0FBRyxFQUFFO0FBQUEsTUFDekIsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRSxFQUNYLFNBQVMsQ0FBQztBQUViLFdBQUssV0FBVyxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRSxFQUFFLFdBQVcsS0FBSztBQUNqRSxXQUFLLGNBQWMsS0FBSyxJQUNyQixLQUFLLEdBQUcsR0FBRyx1QkFBdUI7QUFBQSxRQUNqQyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFLEVBQ1gsV0FBVyxLQUFLO0FBQ25CLFdBQUssWUFBWSxLQUFLLElBQ25CLEtBQUssR0FBRyxHQUFHLElBQUk7QUFBQSxRQUNkLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLEVBQUUsRUFDWCxXQUFXLEtBQUs7QUFHbkIsV0FBSyxjQUFjLEtBQUssSUFDckIsTUFBTSxHQUFHLEdBQUcsT0FBTyxFQUNuQixVQUFVLE1BQU0sSUFBSSxFQUNwQixTQUFTLEVBQUUsRUFDWCxXQUFXLEtBQUs7QUFHbkIsV0FBSyxNQUFNLEdBQUcsZUFBZSxDQUFDLFlBQWtDO0FBQzlELGFBQUssV0FBVyxJQUFJLFFBQVE7QUFDNUIsYUFBSyxXQUFXLElBQUksUUFBUTtBQUM1QixhQUFLLGdCQUFnQjtBQUNyQixZQUFJLEtBQUssV0FBVztBQUNsQixlQUFLLFVBQVUsV0FBVyxRQUFRO0FBQ2xDLGVBQUssVUFBVSxXQUFXLFFBQVE7QUFDbEMsZ0JBQU0sT0FBTyxlQUFBQSxRQUFPLEtBQUssU0FBUyxRQUFRLEtBQUssVUFBVSxRQUFRLEtBQUssVUFBVSxRQUFRLFFBQVEsR0FBRyxRQUFRLENBQUM7QUFDNUcsY0FBSSxPQUFPLElBQUk7QUFDYixpQkFBSyxVQUFVLFFBQVE7QUFBQSxVQUN6QjtBQUNBLGVBQUssVUFBVSxPQUFPLFlBQVksUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUN0RCxlQUFLLFVBQVUsTUFBTSxZQUFZLFFBQVEsR0FBRyxRQUFRLENBQUM7QUFBQSxRQUN2RDtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssTUFBTSxHQUFHLGVBQWUsQ0FBQyxZQUFrQztBQUM5RCxxQkFBYSxrQkFBa0I7QUFDL0IsYUFBSyxXQUFXLElBQUksUUFBUTtBQUM1QixhQUFLLFdBQVcsSUFBSSxRQUFRO0FBQzVCLGFBQUssZ0JBQWdCO0FBQ3JCLFlBQUksS0FBSyxlQUFlLEtBQUsscUJBQXFCLEtBQUssT0FBUTtBQUMvRCxZQUFJLEtBQUssVUFBVztBQUdwQixjQUFNLE1BQU0sS0FBSyxzQkFBc0IsUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUMzRCxZQUFJLEtBQUs7QUFDUCxjQUFJLFFBQVEsZ0JBQWdCLEdBQUc7QUFDN0IsaUJBQUssdUJBQXVCLElBQUksTUFBTSxJQUFJLEVBQUU7QUFBQSxVQUM5QyxPQUFPO0FBQ0wsaUJBQUsscUJBQXFCLElBQUksTUFBTSxJQUFJLElBQUksUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUFBLFVBQ2xFO0FBQUEsUUFDRjtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssTUFBTSxHQUFHLGFBQWEsQ0FBQyxZQUFrQztBQUM1RCxZQUFJLENBQUMsS0FBSyxVQUFXO0FBQ3JCLGFBQUssV0FBVyxRQUFRLEdBQUcsUUFBUSxDQUFDO0FBQUEsTUFDdEMsQ0FBQztBQUdELFdBQUssTUFBTSxVQUFVLEdBQUcsYUFBYSxNQUFNLEtBQUssaUJBQWlCLFFBQVEsQ0FBQztBQUMxRSxXQUFLLE1BQU0sVUFBVSxHQUFHLGFBQWEsTUFBTSxLQUFLLGlCQUFpQixTQUFTLENBQUM7QUFDM0UsV0FBSyxNQUFNLFVBQVUsR0FBRyxhQUFhLE1BQU0sS0FBSyxpQkFBaUIsVUFBVSxDQUFDO0FBQzVFLFdBQUssTUFBTSxVQUFVLEdBQUcsYUFBYSxNQUFNLEtBQUssa0JBQWtCLElBQUksQ0FBQztBQUN2RSxXQUFLLE1BQU0sVUFBVSxHQUFHLGFBQWEsTUFBTTtBQUN6QyxhQUFLLFlBQVksQ0FBQyxLQUFLO0FBQ3ZCLG9CQUFZLEVBQUUsV0FBVyxLQUFLLFVBQVUsQ0FBQztBQUN6QyxhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCLENBQUM7QUFHRCxXQUFLLGdCQUFnQixpQkFBaUIsT0FBTztBQUFBLFFBQzNDLFdBQVcsS0FBSztBQUFBLFFBQ2hCLFdBQVcsS0FBSztBQUFBLFFBQ2hCLE9BQU8sYUFBYSxRQUFRO0FBQUEsUUFDNUIsV0FBVyxLQUFLO0FBQUEsTUFDbEIsRUFBRTtBQUVGLFdBQUssT0FBTyxLQUFLLE1BQU0sT0FBTyxLQUFLLE1BQU0sTUFBTTtBQUMvQyxXQUFLLGdCQUFnQjtBQUVyQixXQUFLLE1BQU0sR0FBRyxVQUFVLEtBQUssY0FBYyxJQUFJO0FBQy9DLFdBQUssT0FBTyxLQUFLLFlBQVksTUFBTTtBQUNqQyxhQUFLLE1BQU0sSUFBSSxVQUFVLEtBQUssY0FBYyxJQUFJO0FBQ2hELFlBQUksS0FBSyxlQUFlO0FBQ3RCLGVBQUssY0FBYztBQUNuQixlQUFLLGdCQUFnQjtBQUFBLFFBQ3ZCO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sbUJBQXNDO0FBQzNDLFlBQU0sT0FBTyxjQUFjO0FBQzNCLGFBQU87QUFBQSxRQUNMLFFBQVE7QUFBQSxRQUNSLE9BQU8sS0FBSztBQUFBLFFBQ1osV0FBVyxLQUFLLElBQUksS0FBSyxXQUFXLEtBQUssS0FBSztBQUFBLFFBQzlDLE9BQU8sS0FBSyxZQUFZLElBQUksSUFBSTtBQUFBLFFBQ2hDLE9BQU8sS0FBSyxhQUFhO0FBQUEsUUFDekIsYUFBYSxhQUFhO0FBQUEsUUFDMUIsV0FBVyxLQUFLLE1BQU0sS0FBSyxTQUFTO0FBQUEsUUFDcEMsUUFBUSxLQUFLO0FBQUEsUUFDYixTQUFTO0FBQUEsUUFDVCxRQUFRO0FBQUEsVUFDTixNQUFNLEtBQUssYUFBYTtBQUFBLFVBQ3hCLFFBQVEsS0FBSyxhQUFhO0FBQUEsVUFDMUIsR0FBRyxLQUFLLGFBQWE7QUFBQSxVQUNyQixHQUFHLEtBQUssYUFBYTtBQUFBLFVBQ3JCLEdBQUcsS0FBSyxhQUFhO0FBQUEsVUFDckIsTUFBTSxLQUFLLGFBQWE7QUFBQSxRQUMxQjtBQUFBLFFBQ0EsU0FBUztBQUFBLFVBQ1AsR0FBRyxLQUFLLFNBQVM7QUFBQSxVQUNqQixHQUFHLEtBQUssU0FBUztBQUFBLFVBQ2pCLEdBQUcsS0FBSyxTQUFTO0FBQUEsVUFDakIsUUFBUSxLQUFLLFNBQVM7QUFBQSxVQUN0QixNQUFNLEtBQUssU0FBUztBQUFBLFVBQ3BCLFFBQVEsS0FBSyxTQUFTO0FBQUEsVUFDdEIsZUFBZSxLQUFLLFNBQVM7QUFBQSxRQUMvQjtBQUFBLFFBQ0EsUUFBUTtBQUFBLFVBQ04sR0FBRyxLQUFLLE1BQU0sS0FBSyxXQUFXLENBQUM7QUFBQSxVQUMvQixHQUFHLEtBQUssTUFBTSxLQUFLLFdBQVcsQ0FBQztBQUFBLFFBQ2pDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLFVBQVUsR0FBa0I7QUFDakMsV0FBSyxTQUFTO0FBQUEsSUFDaEI7QUFBQSxJQUVPLGlCQUFpQixNQUEwQjtBQUNoRCxVQUFJLEtBQUssZUFBZSxLQUFLLHFCQUFxQixLQUFLLE9BQVE7QUFDL0QsVUFBSSxTQUFTLFlBQVksU0FBUyxXQUFXO0FBQzNDLGNBQU0sUUFBUSxLQUFLLFNBQVM7QUFDNUIsWUFBSSxTQUFTLElBQUk7QUFDZixlQUFLLFVBQVUscUJBQXFCO0FBQ3BDO0FBQUEsUUFDRjtBQUNBLGFBQUssYUFBYSxNQUFNLEtBQUssVUFBVSxLQUFLLE9BQU8sSUFBSSxPQUFPLElBQUksS0FBSyxVQUFVLEtBQUssT0FBTyxJQUFJLE9BQU8sRUFBRTtBQUFBLE1BQzVHLE9BQU87QUFDTCxjQUFNLGNBQWMsS0FBSyxlQUFlO0FBQ3hDLGNBQU0sUUFBUSxpQkFBaUIsV0FBVztBQUMxQyxZQUFJLFFBQVEsR0FBRztBQUNiLGVBQUssVUFBVSwwQkFBMEI7QUFDekM7QUFBQSxRQUNGO0FBQ0EsYUFBSyxjQUFjLE9BQU8sS0FBSyxPQUFPLElBQUksS0FBSyxLQUFLLENBQUM7QUFBQSxNQUN2RDtBQUNBLFdBQUssZ0JBQWdCO0FBQUEsSUFDdkI7QUFBQSxJQUVPLGtCQUFrQixlQUE4QjtBQUNyRCxVQUFJLEtBQUssZUFBZSxLQUFLLGtCQUFtQjtBQUNoRCxVQUFJLEtBQUssU0FBUyxXQUFXLEtBQUssS0FBSyxVQUFVLFdBQVcsRUFBRztBQUMvRCxpQkFBVyxLQUFLLEtBQUssVUFBVTtBQUM3QixVQUFFLE9BQU8sUUFBUTtBQUNqQixVQUFFLE1BQU0sUUFBUTtBQUFBLE1BQ2xCO0FBQ0EsaUJBQVcsS0FBSyxLQUFLLFdBQVc7QUFDOUIsVUFBRSxPQUFPLFFBQVE7QUFDakIsVUFBRSxNQUFNLFFBQVE7QUFBQSxNQUNsQjtBQUNBLFdBQUssV0FBVyxDQUFDO0FBQ2pCLFdBQUssWUFBWSxDQUFDO0FBQ2xCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssY0FBYztBQUNuQixtQkFBYSxLQUFLLE9BQU87QUFDekIsVUFBSSxlQUFlO0FBQ2pCLGFBQUssVUFBVSxnQkFBZ0I7QUFBQSxNQUNqQztBQUNBLFdBQUssZ0JBQWdCO0FBQUEsSUFDdkI7QUFBQSxJQUVRLGlCQUEyQztBQUNqRCxZQUFNLFNBQW1DLENBQUMsR0FBRyxHQUFHLENBQUM7QUFDakQsaUJBQVcsS0FBSyxLQUFLLFdBQVc7QUFDOUIsWUFBSSxFQUFFLFNBQVMsS0FBSyxFQUFFLFNBQVMsRUFBRyxRQUFPLEVBQUUsS0FBSztBQUFBLE1BQ2xEO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLHFCQUFxQixNQUFvQixHQUFXLEdBQVcsT0FBcUY7QUFDMUosWUFBTSxPQUFPLFNBQVMsYUFBYSxLQUFLLHNCQUFzQixLQUFLO0FBQ25FLFlBQU0sU0FBUyxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsSUFBSSxFQUFFLFNBQVMsT0FBTyxHQUFHLEVBQUUsU0FBUyxLQUFLO0FBQzdFLFlBQU0sTUFBTSxTQUFTLFdBQVcsTUFBTSxTQUFTLFlBQVksTUFBTTtBQUNqRSxZQUFNLFFBQVEsU0FBUyxXQUFXLFlBQVksU0FBUyxZQUFZLFlBQVk7QUFDL0UsWUFBTSxRQUFRLEtBQUssSUFDaEIsS0FBSyxHQUFHLEdBQUcsS0FBSztBQUFBLFFBQ2YsWUFBWTtBQUFBLFFBQ1osVUFBVSxTQUFTLGFBQWEsU0FBUztBQUFBLFFBQ3pDLFdBQVc7QUFBQSxRQUNYO0FBQUEsUUFDQSxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxRQUFRLEdBQUc7QUFDdkIsYUFBTyxFQUFFLFFBQVEsTUFBTTtBQUFBLElBQ3pCO0FBQUEsSUFFUSxhQUFhLE1BQTRCLEdBQVcsR0FBaUI7QUFDM0UsWUFBTSxFQUFFLFFBQVEsTUFBTSxJQUFJLEtBQUsscUJBQXFCLE1BQU0sR0FBRyxHQUFHLENBQUM7QUFDakUsV0FBSyxTQUFTLEtBQUs7QUFBQSxRQUNqQixJQUFJLEtBQUs7QUFBQSxRQUNUO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsU0FBUyxLQUFLO0FBQUEsUUFDZCxTQUFTLEtBQUs7QUFBQSxRQUNkLE9BQU8sS0FBSyxPQUFPLElBQUksS0FBSyxLQUFLO0FBQUEsTUFDbkMsQ0FBQztBQUNELFdBQUssd0JBQXdCO0FBQzdCLG1CQUFhLEtBQUssU0FBUyxXQUFXLGlCQUFpQixlQUFlO0FBQ3RFLFVBQUksT0FBTyxjQUFjLGVBQWUsVUFBVSxTQUFTO0FBQ3pELGtCQUFVLFFBQVEsRUFBRTtBQUFBLE1BQ3RCO0FBQUEsSUFDRjtBQUFBLElBRVEsY0FBYyxPQUFlLE9BQXFCO0FBQ3hELFlBQU0sSUFBSSxLQUFLLFdBQVcsS0FBSztBQUMvQixZQUFNLElBQUksS0FBSyxTQUFTLEtBQUssSUFBSSxLQUFLLElBQUk7QUFDMUMsWUFBTSxJQUFJLEtBQUssU0FBUyxLQUFLLElBQUksS0FBSyxJQUFJO0FBQzFDLFlBQU0sRUFBRSxRQUFRLE1BQU0sSUFBSSxLQUFLLHFCQUFxQixZQUFZLEdBQUcsR0FBRyxDQUFDO0FBQ3ZFLFdBQUssVUFBVSxLQUFLO0FBQUEsUUFDbEIsSUFBSSxLQUFLO0FBQUEsUUFDVDtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRixDQUFDO0FBQ0QsV0FBSyxxQkFBcUIsS0FBSztBQUMvQixtQkFBYSxLQUFLLGdCQUFnQjtBQUNsQyxVQUFJLE9BQU8sY0FBYyxlQUFlLFVBQVUsU0FBUztBQUN6RCxrQkFBVSxRQUFRLEVBQUU7QUFBQSxNQUN0QjtBQUFBLElBQ0Y7QUFBQSxJQUVRLDBCQUFnQztBQUN0QyxZQUFNLFFBQVEsS0FBSyxTQUFTO0FBQzVCLFlBQU0sVUFBVSxLQUFLLElBQUksSUFBSSxLQUFLLHNCQUFzQixJQUFJO0FBQzVELGVBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGNBQU0sSUFBSSxLQUFLLFNBQVMsQ0FBQztBQUN6QixZQUFJLE1BQU0sR0FBRztBQUNYLFlBQUUsVUFBVSxLQUFLO0FBQ2pCLFlBQUUsVUFBVSxLQUFLO0FBQUEsUUFDbkIsT0FBTztBQUNMLGdCQUFNLElBQUksS0FBSyxJQUFJLEtBQUssV0FBVyxJQUFJLEtBQUssS0FBSyxDQUFDLElBQUksT0FBTztBQUM3RCxnQkFBTSxJQUFJLElBQUk7QUFDZCxZQUFFLFVBQVUsS0FBSyxTQUFTLEtBQUssSUFBSSxDQUFDLElBQUk7QUFDeEMsWUFBRSxVQUFVLEtBQUssU0FBUyxLQUFLLElBQUksQ0FBQyxJQUFJO0FBQUEsUUFDMUM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEscUJBQXFCLE9BQXFCO0FBQ2hELFlBQU0sVUFBVSxLQUFLLFVBQVUsT0FBTyxDQUFDLE1BQU0sRUFBRSxVQUFVLEtBQUs7QUFDOUQsVUFBSSxRQUFRLFdBQVcsRUFBRztBQUMxQixZQUFNLFlBQVksUUFBUSxDQUFDLEVBQUU7QUFDN0IsZUFBUyxJQUFJLEdBQUcsSUFBSSxRQUFRLFFBQVEsS0FBSztBQUN2QyxnQkFBUSxDQUFDLEVBQUUsUUFBUSxZQUFhLElBQUksUUFBUSxTQUFVLEtBQUssS0FBSztBQUFBLE1BQ2xFO0FBQUEsSUFDRjtBQUFBLElBRVEsa0JBQWtCLE1BQTBCO0FBQ2xELFVBQUksU0FBUyxZQUFZLFNBQVMsV0FBVztBQUMzQyxpQkFBUyxJQUFJLEtBQUssU0FBUyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDbEQsY0FBSSxLQUFLLFNBQVMsQ0FBQyxFQUFFLFNBQVMsTUFBTTtBQUNsQyxpQkFBSyx1QkFBdUIsV0FBVyxLQUFLLFNBQVMsQ0FBQyxFQUFFLEVBQUU7QUFDMUQ7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLE1BQ0YsV0FBVyxLQUFLLFVBQVUsU0FBUyxHQUFHO0FBRXBDLFlBQUksT0FBTyxLQUFLLFVBQVUsS0FBSyxVQUFVLFNBQVMsQ0FBQztBQUNuRCxtQkFBVyxLQUFLLEtBQUssV0FBVztBQUM5QixjQUFJLEVBQUUsU0FBUyxLQUFLLE1BQU8sUUFBTztBQUFBLFFBQ3BDO0FBQ0EsYUFBSyx1QkFBdUIsWUFBWSxLQUFLLEVBQUU7QUFBQSxNQUNqRDtBQUFBLElBQ0Y7QUFBQSxJQUVRLHVCQUF1QixNQUE4QixJQUFrQjtBQUM3RSxVQUFJLFNBQVMsV0FBVztBQUN0QixjQUFNLE1BQU0sS0FBSyxTQUFTLFVBQVUsQ0FBQyxNQUFNLEVBQUUsT0FBTyxFQUFFO0FBQ3RELFlBQUksT0FBTyxHQUFHO0FBQ1osZ0JBQU0sSUFBSSxLQUFLLFNBQVMsR0FBRztBQUMzQixZQUFFLE9BQU8sUUFBUTtBQUNqQixZQUFFLE1BQU0sUUFBUTtBQUNoQixlQUFLLFNBQVMsT0FBTyxLQUFLLENBQUM7QUFDM0IsZUFBSyx3QkFBd0I7QUFDN0IsdUJBQWEsS0FBSyxRQUFRO0FBQzFCLGVBQUssZ0JBQWdCO0FBQUEsUUFDdkI7QUFBQSxNQUNGLE9BQU87QUFDTCxjQUFNLE1BQU0sS0FBSyxVQUFVLFVBQVUsQ0FBQyxNQUFNLEVBQUUsT0FBTyxFQUFFO0FBQ3ZELFlBQUksT0FBTyxHQUFHO0FBQ1osZ0JBQU0sSUFBSSxLQUFLLFVBQVUsR0FBRztBQUM1QixnQkFBTSxRQUFRLEVBQUU7QUFDaEIsWUFBRSxPQUFPLFFBQVE7QUFDakIsWUFBRSxNQUFNLFFBQVE7QUFDaEIsZUFBSyxVQUFVLE9BQU8sS0FBSyxDQUFDO0FBQzVCLGVBQUsscUJBQXFCLEtBQUs7QUFDL0IsdUJBQWEsS0FBSyxRQUFRO0FBQzFCLGVBQUssZ0JBQWdCO0FBQUEsUUFDdkI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsc0JBQXNCLEdBQVcsR0FBZ0U7QUFFdkcsZUFBUyxJQUFJLEtBQUssVUFBVSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDbkQsY0FBTSxJQUFJLEtBQUssVUFBVSxDQUFDO0FBQzFCLFlBQUksZUFBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxHQUFHLEdBQUcsRUFBRSxHQUFHLEVBQUUsQ0FBQyxLQUFLLEtBQUssc0JBQXNCLE1BQU07QUFDbkYsaUJBQU8sRUFBRSxNQUFNLFlBQVksSUFBSSxFQUFFLEdBQUc7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFFQSxlQUFTLElBQUksS0FBSyxTQUFTLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNsRCxjQUFNLElBQUksS0FBSyxTQUFTLENBQUM7QUFDekIsWUFBSSxlQUFBQSxRQUFPLEtBQUssU0FBUyxRQUFRLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxDQUFDLEtBQUssS0FBSyxzQkFBc0IsTUFBTTtBQUNuRixpQkFBTyxFQUFFLE1BQU0sV0FBVyxJQUFJLEVBQUUsR0FBRztBQUFBLFFBQ3JDO0FBQUEsTUFDRjtBQUNBLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFUSxhQUFhLE1BQW9CLEdBQVcsR0FBaUI7QUFDbkUsWUFBTSxFQUFFLFFBQVEsTUFBTSxJQUFJLEtBQUsscUJBQXFCLE1BQU0sR0FBRyxHQUFHLEVBQUU7QUFDbEUsYUFBTyxTQUFVLE9BQU8sU0FBVSxJQUFJO0FBQ3RDLFdBQUssWUFBWTtBQUFBLFFBQ2Y7QUFBQSxRQUNBLGFBQWE7QUFBQSxRQUNiO0FBQUEsUUFDQTtBQUFBLFFBQ0EsUUFBUTtBQUFBLFFBQ1IsUUFBUTtBQUFBLFFBQ1IsVUFBVTtBQUFBLFFBQ1YsVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1Q7QUFDQSxtQkFBYSxLQUFLLFFBQVE7QUFBQSxJQUM1QjtBQUFBLElBRVEscUJBQXFCLE1BQThCLElBQVksR0FBVyxHQUFpQjtBQUNqRyxVQUFJLE9BQXFCO0FBQ3pCLFVBQUksU0FBUyxXQUFXO0FBQ3RCLGNBQU0sTUFBTSxLQUFLLFNBQVMsVUFBVSxDQUFDQyxPQUFNQSxHQUFFLE9BQU8sRUFBRTtBQUN0RCxZQUFJLE1BQU0sRUFBRztBQUNiLGNBQU0sSUFBSSxLQUFLLFNBQVMsR0FBRztBQUMzQixlQUFPLEVBQUU7QUFDVCxVQUFFLE9BQU8sUUFBUTtBQUNqQixVQUFFLE1BQU0sUUFBUTtBQUNoQixhQUFLLFNBQVMsT0FBTyxLQUFLLENBQUM7QUFDM0IsYUFBSyx3QkFBd0I7QUFBQSxNQUMvQixPQUFPO0FBQ0wsY0FBTSxNQUFNLEtBQUssVUFBVSxVQUFVLENBQUNDLE9BQU1BLEdBQUUsT0FBTyxFQUFFO0FBQ3ZELFlBQUksTUFBTSxFQUFHO0FBQ2IsY0FBTSxJQUFJLEtBQUssVUFBVSxHQUFHO0FBQzVCLGNBQU0sUUFBUSxFQUFFO0FBQ2hCLFVBQUUsT0FBTyxRQUFRO0FBQ2pCLFVBQUUsTUFBTSxRQUFRO0FBQ2hCLGFBQUssVUFBVSxPQUFPLEtBQUssQ0FBQztBQUM1QixhQUFLLHFCQUFxQixLQUFLO0FBQUEsTUFDakM7QUFFQSxZQUFNLEVBQUUsUUFBUSxNQUFNLElBQUksS0FBSyxxQkFBcUIsTUFBTSxHQUFHLEdBQUcsRUFBRTtBQUNsRSxhQUFPLFNBQVMsT0FBTyxTQUFTLElBQUk7QUFDcEMsV0FBSyxZQUFZO0FBQUEsUUFDZjtBQUFBLFFBQ0EsYUFBYTtBQUFBLFFBQ2IsVUFBVTtBQUFBLFFBQ1Y7QUFBQSxRQUNBO0FBQUEsUUFDQSxRQUFRO0FBQUEsUUFDUixRQUFRO0FBQUEsUUFDUixVQUFVO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVDtBQUNBLG1CQUFhLEtBQUssUUFBUTtBQUMxQixXQUFLLGdCQUFnQjtBQUFBLElBQ3ZCO0FBQUEsSUFFUSxXQUFXLEdBQVcsR0FBaUI7QUFDN0MsWUFBTSxPQUFPLEtBQUs7QUFDbEIsVUFBSSxDQUFDLEtBQU07QUFDWCxXQUFLLFlBQVk7QUFDakIsV0FBSyxPQUFPLFFBQVE7QUFDcEIsV0FBSyxNQUFNLFFBQVE7QUFFbkIsWUFBTSxlQUFlLGVBQUFGLFFBQU8sS0FBSyxTQUFTLFFBQVEsR0FBRyxHQUFHLEtBQUssUUFBUSxLQUFLLE1BQU07QUFHaEYsVUFBSSxDQUFDLEtBQUssZUFBZSxDQUFDLEtBQUssT0FBTztBQUNwQyxhQUFLLGlCQUFpQixLQUFLLElBQUk7QUFDL0I7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLLGVBQWUsQ0FBQyxLQUFLLE9BQU87QUFDbkMscUJBQWEsS0FBSyxRQUFRO0FBQzFCLGFBQUssZ0JBQWdCO0FBQ3JCO0FBQUEsTUFDRjtBQUdBLFVBQUksZUFBZSxLQUFLLGVBQWUsSUFBSTtBQUN6QyxxQkFBYSxLQUFLLFFBQVE7QUFDMUIsYUFBSyxnQkFBZ0I7QUFDckI7QUFBQSxNQUNGO0FBRUEsVUFBSSxLQUFLLFNBQVMsWUFBWSxLQUFLLFNBQVMsV0FBVztBQUVyRCxZQUFJLEtBQUssU0FBUyxVQUFVLElBQUk7QUFDOUIsZUFBSyxVQUFVLHFCQUFxQjtBQUNwQztBQUFBLFFBQ0Y7QUFDQSxhQUFLLGFBQWEsS0FBSyxNQUFNLEdBQUcsQ0FBQztBQUNqQyxhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCLE9BQU87QUFFTCxjQUFNLGNBQWMsS0FBSyxlQUFlO0FBQ3hDLFlBQUksY0FBYztBQUNsQixZQUFJLFlBQVk7QUFDaEIsaUJBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQUksWUFBWSxDQUFDLElBQUksaUJBQWlCLENBQUMsR0FBRztBQUN4QyxrQkFBTSxJQUFJLEtBQUssSUFBSSxlQUFlLEtBQUssV0FBVyxDQUFDLENBQUM7QUFDcEQsZ0JBQUksSUFBSSxXQUFXO0FBQ2pCLDBCQUFZO0FBQ1osNEJBQWM7QUFBQSxZQUNoQjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQ0EsWUFBSSxjQUFjLEdBQUc7QUFDbkIsZUFBSyxVQUFVLGlCQUFpQjtBQUNoQztBQUFBLFFBQ0Y7QUFDQSxjQUFNLFFBQVEsS0FBSyxNQUFNLElBQUksS0FBSyxRQUFRLElBQUksS0FBSyxNQUFNO0FBQ3pELGFBQUssY0FBYyxhQUFhLEtBQUs7QUFDckMsYUFBSyxnQkFBZ0I7QUFBQSxNQUN2QjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGtCQUF3QjtBQUM5QixVQUFJLElBQUk7QUFDUixVQUFJLElBQUk7QUFDUixpQkFBVyxPQUFPLEtBQUssVUFBVTtBQUMvQixZQUFJLElBQUksU0FBUyxTQUFVO0FBQUEsWUFDdEI7QUFBQSxNQUNQO0FBQ0EsWUFBTSxJQUFJLEtBQUssVUFBVTtBQUN6QixXQUFLLFdBQVcsWUFBWSxHQUFHLEdBQUcsR0FBRyxLQUFLLFlBQVk7QUFDdEQsV0FBSyxnQkFBZ0I7QUFFckIsVUFBSSxLQUFLLFNBQVMsZ0JBQWdCLENBQUMsS0FBSyxlQUFlLENBQUMsS0FBSyxtQkFBbUI7QUFDOUUsYUFBSyxzQkFBc0I7QUFBQSxNQUM3QjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGtCQUF3QjtBQUM5QixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sSUFBSSxLQUFLO0FBRWYsV0FBSyxpQkFBaUIsUUFBUSxFQUFFLE1BQU07QUFDdEMsV0FBSyxlQUFlLFFBQVEsRUFBRSxJQUFJO0FBQ2xDLFdBQUssZUFBZSxRQUFRLEtBQUssRUFBRSxDQUFDLFVBQVUsRUFBRSxJQUFJLEVBQUU7QUFFdEQsVUFBSSxLQUFLLFdBQVc7QUFDbEIsYUFBSyxnQkFBZ0IsUUFBUSxTQUFTLEVBQUUsQ0FBQyxPQUFPLEVBQUUsQ0FBQyxPQUFPLEVBQUUsQ0FBQyxJQUFJLEVBQUUsU0FBUyxTQUFTO0FBQUEsTUFDdkYsT0FBTztBQUNMLGFBQUssZ0JBQWdCLFFBQVEsd0JBQXdCLEVBQUUsU0FBUyxTQUFTO0FBQUEsTUFDM0U7QUFDQSxXQUFLLFlBQVksUUFBUSxLQUFLLFlBQVksY0FBYyxZQUFZO0FBRXBFLFdBQUssZUFBZSxRQUFRLFFBQVEsS0FBSyxhQUFhLENBQUMsSUFBSSxhQUFhLE1BQU0sWUFBWSxLQUFLLE1BQU0sZUFBZSxDQUFDLEVBQUU7QUFDdkgsV0FBSyxlQUFlLFFBQVEsRUFBRSxNQUFNO0FBQ3BDLFdBQUssZUFBZSxTQUFTLEVBQUUsZ0JBQWdCLFlBQVksRUFBRSxNQUFNLElBQUksWUFBWSxTQUFTO0FBQzVGLFdBQUssYUFBYSxRQUFRLEdBQUcsRUFBRSxXQUFXLEdBQUcsRUFBRSxJQUFJLElBQUksSUFBSSxFQUFFLFVBQVUsS0FBSyxFQUFFLEVBQUU7QUFDaEYsV0FBSyxhQUFhLFFBQVEsU0FBUyxFQUFFLFVBQVUsTUFBTSxFQUFFLElBQUksT0FBTyxFQUFFLENBQUMsS0FBSyxFQUFFLENBQUMsS0FBSyxFQUFFLENBQUMsSUFBSTtBQUN6RixXQUFLLGVBQWUsUUFBUSxRQUFRLEVBQUUsVUFBVSxFQUFFO0FBQ2xELFdBQUssZUFBZSxTQUFTLEVBQUUsY0FBYyxJQUFJLFlBQVksU0FBUztBQUN0RSxXQUFLLGVBQWUsUUFBUSxFQUFFLFVBQVU7QUFDeEMsV0FBSyxlQUFlLFNBQVMsSUFBSSxFQUFFLFlBQVksU0FBUyxFQUFFLEVBQUUsU0FBUyxHQUFHLEdBQUcsQ0FBQyxFQUFFO0FBRTlFLFlBQU0sTUFBTSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sS0FBSyxTQUFTLENBQUM7QUFDbEQsV0FBSyxpQkFBaUIsUUFBUSxHQUFHLEdBQUcsR0FBRztBQUN2QyxXQUFLLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxZQUFZLE1BQU0sS0FBSyxZQUFZLFNBQVM7QUFBQSxJQUN4RjtBQUFBLElBRVEsd0JBQThCO0FBQ3BDLFdBQUssY0FBYztBQUNuQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLO0FBRUwsWUFBTSxZQUFZLE1BQU0sS0FBSyxhQUFhLElBQUk7QUFDOUMsWUFBTSxpQkFBaUIsS0FBSyxNQUFNLEtBQUssWUFBWSxDQUFDO0FBQ3BELFlBQU0sY0FBYyxLQUFLLFlBQVksSUFBSTtBQUN6QyxZQUFNLGVBQWUsS0FBSyxTQUFTLEtBQUs7QUFDeEMsWUFBTSxhQUFhLFlBQVksaUJBQWlCLGNBQWM7QUFDOUQsV0FBSyxTQUFTO0FBRWQsa0JBQVk7QUFBQSxRQUNWLFdBQVcsS0FBSztBQUFBLFFBQ2hCLFdBQVcsS0FBSyxJQUFJLGNBQWMsRUFBRSxXQUFXLEtBQUssYUFBYSxDQUFDO0FBQUEsTUFDcEUsQ0FBQztBQUVELFdBQUssZ0JBQWdCO0FBQ3JCLG1CQUFhLEtBQUssV0FBVztBQUM3QixXQUFLLFFBQVEsS0FBSyxNQUFNLEtBQUssS0FBSyxLQUFLLEtBQUssS0FBSztBQUNqRCxXQUFLLGtCQUFrQixFQUFFO0FBR3pCLFlBQU0sS0FBSyxLQUFLLElBQUksS0FBSyxRQUFRLElBQUksR0FBRztBQUN4QyxZQUFNLEtBQUs7QUFDWCxXQUFLLFNBQVMsTUFBTTtBQUNwQixXQUFLLFNBQVMsVUFBVSxRQUFVLElBQUk7QUFDdEMsV0FBSyxTQUFTLGdCQUFnQixLQUFLLFNBQVMsS0FBSyxHQUFHLEtBQUssU0FBUyxLQUFLLEdBQUcsSUFBSSxJQUFJLEVBQUU7QUFDcEYsV0FBSyxTQUFTLFVBQVUsS0FBSyxVQUFVLENBQUM7QUFDeEMsV0FBSyxTQUFTLGtCQUFrQixLQUFLLFNBQVMsS0FBSyxHQUFHLEtBQUssU0FBUyxLQUFLLEdBQUcsSUFBSSxJQUFJLEVBQUU7QUFDdEYsV0FBSyxTQUFTLFdBQVcsSUFBSTtBQUU3QixXQUFLLFlBQVksUUFBUSxHQUFHLEtBQUssYUFBYSxLQUFLLFlBQVksQ0FBQyxjQUFjLEVBQUUsWUFBWSxLQUFLLFFBQVEsS0FBSyxTQUFTLEVBQUUsRUFBRSxXQUFXLElBQUk7QUFDMUksV0FBSyxVQUNGLFFBQVEsSUFBSSxXQUFXLGVBQWUsQ0FBQyxPQUFPLGNBQWMsSUFBSSxzQkFBc0IsRUFBRSxFQUFFLEVBQzFGLFlBQVksS0FBSyxRQUFRLEtBQUssU0FBUyxFQUFFLEVBQ3pDLFdBQVcsSUFBSTtBQUFBLElBQ3BCO0FBQUEsSUFFUSxlQUFxQjtBQUMzQixXQUFLLFNBQVMsV0FBVyxLQUFLO0FBQzlCLFdBQUssWUFBWSxXQUFXLEtBQUs7QUFDakMsV0FBSyxVQUFVLFdBQVcsS0FBSztBQUUvQixVQUFJLEtBQUssYUFBYSxLQUFLLGFBQWEsUUFBUTtBQUU5QyxvQkFBWSxFQUFFLFdBQVcsS0FBSyxPQUFPLFdBQVcsYUFBYSxPQUFPLENBQUM7QUFDckUsYUFBSyxNQUFNLE1BQU0saUJBQWlCO0FBQUEsVUFDaEMsU0FBUztBQUFBLFVBQ1QsT0FBTyxLQUFLO0FBQUEsVUFDWixlQUFlLGFBQWE7QUFBQSxVQUM1QixVQUFVLEtBQUssYUFBYTtBQUFBLFFBQzlCLENBQUM7QUFDRDtBQUFBLE1BQ0Y7QUFFQSxXQUFLO0FBQ0wsV0FBSyxlQUFlLGFBQWEsS0FBSyxVQUFVO0FBQ2hELFdBQUssWUFBWTtBQUNqQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxjQUFjO0FBR25CLGlCQUFXLEtBQUssS0FBSyxVQUFVO0FBQzdCLFVBQUUsT0FBTyxRQUFRO0FBQ2pCLFVBQUUsTUFBTSxRQUFRO0FBQUEsTUFDbEI7QUFDQSxpQkFBVyxLQUFLLEtBQUssV0FBVztBQUM5QixVQUFFLE9BQU8sUUFBUTtBQUNqQixVQUFFLE1BQU0sUUFBUTtBQUFBLE1BQ2xCO0FBQ0EsV0FBSyxXQUFXLENBQUM7QUFDakIsV0FBSyxZQUFZLENBQUM7QUFFbEIsV0FBSyxVQUFVLGdCQUFnQixLQUFLLGFBQWEsS0FBSyxZQUFZLENBQUMsRUFBRTtBQUNyRSxXQUFLLGdCQUFnQjtBQUFBLElBQ3ZCO0FBQUEsSUFFUSw0QkFBa0M7QUFFeEMsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLElBQUksS0FBSztBQUNmLFVBQUksVUFBVTtBQUVkLFVBQUksRUFBRSxJQUFJLEVBQUUsR0FBRztBQUNiLGFBQUssa0JBQWtCLFFBQVE7QUFDL0I7QUFBQSxNQUNGO0FBQ0EsVUFBSSxFQUFFLElBQUksRUFBRSxLQUFLLFVBQVUsR0FBRztBQUM1QixhQUFLLGtCQUFrQixTQUFTO0FBQ2hDO0FBQUEsTUFDRjtBQUNBLFVBQUksRUFBRSxJQUFJLEVBQUUsS0FBSyxVQUFVLEdBQUc7QUFDNUIsYUFBSyxrQkFBa0IsVUFBVTtBQUNqQztBQUFBLE1BQ0Y7QUFHQSxVQUFJLFlBQVksS0FBSyxFQUFFLGlCQUFpQixLQUFLLFNBQVMsU0FBUyxHQUFHO0FBQ2hFLGNBQU0sT0FBTyxLQUFLLFNBQVMsS0FBSyxNQUFNLEtBQUssT0FBTyxJQUFJLEtBQUssU0FBUyxNQUFNLENBQUM7QUFDM0UsYUFBSyx1QkFBdUIsV0FBVyxLQUFLLEVBQUU7QUFDOUM7QUFBQSxNQUNGO0FBRUEsVUFBSSxVQUFVLEdBQUc7QUFDZixhQUFLLGtCQUFrQjtBQUN2QixxQkFBYSxLQUFLLE9BQU87QUFDekIsYUFBSyxRQUFRLEtBQUssTUFBTSxLQUFLLElBQUs7QUFDbEMsYUFBSyxVQUFVLG1CQUFtQixPQUFPLFlBQVksVUFBVSxJQUFJLE1BQU0sRUFBRSxlQUFlO0FBQUEsTUFDNUY7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFBa0IsT0FBcUI7QUFDN0MsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBTSxRQUFRLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUN4QyxjQUFNLFFBQVEsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUNwQyxjQUFNLElBQUksS0FBSyxJQUNaLE1BQU0sS0FBSyxRQUFRLEtBQUssUUFBUSxlQUFlLEVBQy9DLFVBQVUsS0FBSyxLQUFLLE9BQU8sSUFBSSxNQUFNLEdBQUcsRUFDeEMsU0FBUyxFQUFFLEVBQ1gsYUFBYSxlQUFBQSxRQUFPLFdBQVcsR0FBRztBQUNyQyxhQUFLLFNBQVMsS0FBSztBQUFBLFVBQ2pCLFFBQVE7QUFBQSxVQUNSLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSTtBQUFBLFVBQ3RCLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxRQUFRO0FBQUEsVUFDOUIsV0FBVyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDbEMsTUFBTTtBQUFBLFVBQ04sU0FBUyxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsUUFDakMsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFUSxVQUFVLEtBQW1CO0FBQ25DLFdBQUssVUFBVSxRQUFRLEdBQUcsRUFBRSxTQUFTLENBQUM7QUFDdEMsV0FBSyxhQUFhO0FBQUEsSUFDcEI7QUFBQSxJQUVRLGFBQWEsVUFBcUM7QUFDeEQsV0FBSyxPQUFPLFNBQVMsT0FBTyxTQUFTLE1BQU07QUFBQSxJQUM3QztBQUFBLElBRVEsT0FBTyxHQUFXLEdBQWlCO0FBQ3pDLFdBQUssUUFBUTtBQUNiLFdBQUssUUFBUTtBQUNiLFdBQUssVUFBVSxJQUFJLE9BQU8sSUFBSTtBQUc5QixZQUFNLFVBQVUsS0FBSyxJQUFJLElBQUksTUFBTSxJQUFJLElBQUk7QUFDM0MsV0FBSyxHQUFHLFlBQVksSUFBSSxHQUFHLElBQUksQ0FBQyxFQUFFLFNBQVMsT0FBTztBQUVsRCxZQUFNLFVBQVUsS0FBSyxVQUFVLEtBQUs7QUFDcEMsWUFBTSxTQUFTLEtBQUssVUFBVSxLQUFLO0FBQ25DLFlBQU0sUUFBUSxLQUFLLFVBQVUsS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLElBQUksSUFBSSxDQUFDLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLElBQUksSUFBSSxDQUFDO0FBQ3JHLFlBQU0sU0FBUyxLQUFLLFVBQVUsS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLElBQUksSUFBSSxDQUFDLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLElBQUksSUFBSSxDQUFDO0FBR3RHLFlBQU0sWUFBWSxVQUFVLFFBQVE7QUFDcEMsWUFBTSxhQUFhLElBQUksVUFBVSxTQUFTO0FBQzFDLFdBQUssVUFBVSxZQUFZLGNBQWM7QUFDekMsV0FBSyxTQUFTLElBQUk7QUFDbEIsWUFBTSxTQUFTLEtBQUssSUFBSSxLQUFLLGFBQWEsU0FBUztBQUNuRCxZQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssS0FBSyxLQUFLLFVBQVUsS0FBSyxHQUFHO0FBQ3pELFdBQUssZUFBZSxLQUFLLElBQUksUUFBUSxNQUFNLElBQUk7QUFDL0MsV0FBSyxXQUFXLEtBQUssZUFBZTtBQUNwQyxXQUFLLGFBQWEsQ0FBQyxLQUFLLGVBQWUsTUFBTSxLQUFLLGVBQWUsTUFBTSxLQUFLLGVBQWUsSUFBSTtBQUMvRixXQUFLLHNCQUFzQixLQUFLLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxLQUFLLGVBQWUsS0FBSyxDQUFDO0FBQy9FLFdBQUssc0JBQXNCLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLEtBQUssZUFBZSxLQUFLLENBQUM7QUFHL0UsaUJBQVcsS0FBSyxLQUFLLFVBQVU7QUFDN0IsVUFBRSxPQUFPLFNBQVMsS0FBSyxzQkFBc0IsR0FBRztBQUFBLE1BQ2xEO0FBQ0EsaUJBQVcsS0FBSyxLQUFLLFdBQVc7QUFDOUIsVUFBRSxPQUFPLFNBQVMsS0FBSyxzQkFBc0IsR0FBRztBQUFBLE1BQ2xEO0FBQ0EsV0FBSyx3QkFBd0I7QUFHN0IsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsYUFBSyxZQUFZLENBQUMsRUFDZixZQUFZLEtBQUssVUFBVSxTQUFTLE1BQU0sRUFDMUMsWUFBWSxLQUFLLFFBQVEsS0FBSyxTQUFTLEtBQUssV0FBVyxDQUFDLElBQUksQ0FBQztBQUFBLE1BQ2xFO0FBR0EsWUFBTSxVQUFVLEtBQUssVUFBVSxNQUFNO0FBQ3JDLFlBQU0sUUFBUTtBQUNkLFlBQU0sVUFBVTtBQUVoQixXQUFLLFNBQ0YsWUFBWSxRQUFRLFNBQVMsS0FBSyxVQUFVLEtBQUssS0FBSyxXQUFXLEtBQUssVUFBVSxLQUFLLEdBQUcsRUFDeEYsVUFBVSxLQUFLLFVBQVUsS0FBSyxNQUFNLEdBQUc7QUFFMUMsV0FBSyxpQkFBaUIsWUFBWSxLQUFLLFVBQVUsU0FBUyxNQUFNLEVBQUUsWUFBWSxRQUFRLElBQUksVUFBVSxDQUFDO0FBQ3JHLFdBQUssaUJBQ0YsWUFBWSxLQUFLLFVBQVUsU0FBUyxNQUFNLEVBQzFDLFlBQVksU0FBUyxLQUFLLFVBQVUsS0FBSyxLQUFLLFdBQVcsS0FBSyxVQUFVLEtBQUssR0FBRztBQUNuRixXQUFLLGVBQ0YsWUFBWSxLQUFLLFVBQVUsU0FBUyxNQUFNLEVBQzFDLFlBQVksU0FBUyxLQUFLLFVBQVUsS0FBSyxLQUFLLFdBQVcsS0FBSyxVQUFVLEtBQUssR0FBRztBQUNuRixXQUFLLGVBQ0YsWUFBWSxLQUFLLFVBQVUsU0FBUyxNQUFNLEVBQzFDLFlBQVksU0FBUyxLQUFLLFVBQVUsS0FBSyxLQUFLLFdBQVcsS0FBSyxVQUFVLEtBQUssR0FBRztBQUNuRixXQUFLLGdCQUNGLFlBQVksS0FBSyxVQUFVLFNBQVMsTUFBTSxFQUMxQyxZQUFZLFFBQVEsSUFBSSxVQUFVLFdBQVcsS0FBSyxVQUFVLEtBQUssR0FBRztBQUd2RSxZQUFNLFVBQVUsS0FBSyxVQUFVLElBQUk7QUFDbkMsWUFBTSxXQUFXLFVBQVUsV0FBVyxLQUFLLFVBQVUsS0FBSztBQUMxRCxZQUFNLGFBQWEsSUFBSSxXQUFXO0FBQ2xDLFlBQU0sUUFBUSxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxLQUFLLE9BQU8sYUFBYSxVQUFVLEtBQUssQ0FBQyxDQUFDLENBQUM7QUFDbkYsWUFBTSxTQUFTO0FBRWYsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLE1BQU0sUUFBUSxLQUFLO0FBQzFDLGNBQU0sT0FBTyxLQUFLLE1BQU0sQ0FBQztBQUN6QixhQUFLLElBQUk7QUFDVCxhQUFLLElBQUksV0FBVyxLQUFLLFFBQVE7QUFDakMsYUFBSyxJQUFJLFFBQVEsU0FBUztBQUMxQixhQUFLLElBQUk7QUFFVCxhQUFLLEdBQUcsTUFBTTtBQUNkLGFBQUssR0FBRyxVQUFVLFFBQVUsSUFBSTtBQUNoQyxhQUFLLEdBQUcsZ0JBQWdCLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxFQUFFO0FBQzFELGNBQU0sWUFBWSxLQUFLLFNBQVMsV0FBVyxXQUFXLEtBQUssU0FBUyxZQUFZLFVBQVc7QUFDM0YsYUFBSyxHQUFHLFVBQVUsS0FBSyxXQUFXLElBQUk7QUFDdEMsYUFBSyxHQUFHLGtCQUFrQixLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsRUFBRTtBQUU1RCxjQUFNLFdBQVcsS0FBSyxVQUFVLEtBQUs7QUFDckMsYUFBSyxLQUFLLFlBQVksS0FBSyxLQUFLLEtBQUssVUFBVSxLQUFLLEtBQUssS0FBSyxJQUFJLEtBQUssSUFBSSxDQUFDLEVBQUUsU0FBUyxXQUFXLEdBQUc7QUFDckcsYUFBSyxNQUNGLFlBQVksS0FBSyxVQUFVLFNBQVMsTUFBTSxFQUMxQyxZQUFZLEtBQUssS0FBSyxLQUFLLFVBQVUsS0FBSyxLQUFLLEtBQUssSUFBSSxLQUFLLElBQUksSUFBSTtBQUN4RSxhQUFLLElBQ0YsWUFBWSxLQUFLLFVBQVUsU0FBUyxNQUFNLEVBQzFDLFlBQVksS0FBSyxLQUFLLEtBQUssVUFBVSxLQUFLLEtBQUssS0FBSyxJQUFJLEtBQUssSUFBSSxJQUFJO0FBQ3hFLGFBQUssS0FBSyxZQUFZLEtBQUssSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksS0FBSyxJQUFJLENBQUMsRUFBRSxRQUFRLEtBQUssR0FBRyxLQUFLLENBQUM7QUFFdEYsY0FBTSxLQUFLLEtBQUssSUFBSSxLQUFLLElBQUk7QUFDN0IsYUFBSyxRQUFRLE1BQU07QUFDbkIsYUFBSyxRQUFRLFVBQVUsU0FBVSxJQUFJO0FBQ3JDLGFBQUssUUFBUSxnQkFBZ0IsSUFBSSxLQUFLLEdBQUcsUUFBUSxLQUFLLEdBQUcsRUFBRTtBQUMzRCxhQUFLLFFBQVEsVUFBVSxLQUFLLFVBQVUsSUFBSTtBQUMxQyxhQUFLLFFBQVEsa0JBQWtCLElBQUksS0FBSyxHQUFHLFFBQVEsS0FBSyxHQUFHLEVBQUU7QUFDN0QsYUFBSyxVQUFVLFlBQVksS0FBSyxTQUFTLEdBQUcsS0FBSyxJQUFJLEtBQUssSUFBSSxDQUFDO0FBQy9ELGFBQUssVUFBVSxZQUFZLEtBQUssU0FBUyxHQUFHLEtBQUssSUFBSSxLQUFLLElBQUksQ0FBQyxFQUFFLFFBQVEsUUFBUSxLQUFLLENBQUM7QUFBQSxNQUN6RjtBQUdBLFlBQU0sU0FBUyxJQUFJLFVBQVU7QUFDN0IsWUFBTSxTQUFTLEtBQUssVUFBVSxLQUFLO0FBRW5DLFdBQUssZUFDRixZQUFZLEtBQUssVUFBVSxTQUFTLE1BQU0sRUFDMUMsWUFBWSxTQUFTLElBQUksU0FBUyxFQUFFO0FBRXZDLFlBQU0sUUFBUSxVQUFVLEtBQUssVUFBVSxLQUFLO0FBQzVDLFlBQU0sUUFBUSxLQUFLLFVBQVUsTUFBTTtBQUVuQyxXQUFLLGVBQWUsWUFBWSxLQUFLLFVBQVUsU0FBUyxNQUFNLEVBQUUsWUFBWSxTQUFTLElBQUksUUFBUSxDQUFDO0FBQ2xHLFdBQUssZUFDRixZQUFZLEtBQUssVUFBVSxTQUFTLE1BQU0sRUFDMUMsWUFBWSxVQUFVLEtBQUssVUFBVSxLQUFLLEtBQUssU0FBUyxLQUFLLFVBQVUsS0FBSyxHQUFHO0FBQ2xGLFdBQUssYUFDRixZQUFZLEtBQUssVUFBVSxTQUFTLE1BQU0sRUFDMUMsWUFBWSxVQUFVLEtBQUssVUFBVSxLQUFLLEtBQUssU0FBUyxLQUFLLFVBQVUsS0FBSyxHQUFHO0FBQ2xGLFdBQUssYUFDRixZQUFZLEtBQUssVUFBVSxTQUFTLE1BQU0sRUFDMUMsWUFBWSxTQUFTLElBQUksU0FBUyxLQUFLLFVBQVUsS0FBSyxJQUFJO0FBQzdELFdBQUssZUFDRixZQUFZLEtBQUssVUFBVSxTQUFTLE1BQU0sRUFDMUMsWUFBWSxTQUFTLElBQUksU0FBUyxLQUFLLFVBQVUsS0FBSyxJQUFJO0FBQzdELFdBQUssZUFDRixZQUFZLEtBQUssVUFBVSxTQUFTLE1BQU0sRUFDMUMsWUFBWSxTQUFTLFNBQVMsR0FBRyxTQUFTLEtBQUssVUFBVSxNQUFNLElBQUk7QUFFdEUsV0FBSyxtQkFDRixZQUFZLEtBQUssVUFBVSxTQUFTLE1BQU0sRUFDMUMsWUFBWSxTQUFTLElBQUksUUFBUSxTQUFTLEtBQUssVUFBVSxLQUFLLEdBQUc7QUFDcEUsV0FBSyxpQkFDRixZQUFZLEtBQUssVUFBVSxTQUFTLE1BQU0sRUFDMUMsWUFBWSxTQUFTLFNBQVMsSUFBSSxRQUFRLFNBQVMsS0FBSyxVQUFVLEtBQUssR0FBRztBQUc3RSxZQUFNLFNBQVMsUUFBUSxTQUFTLEtBQUssVUFBVSxLQUFLO0FBQ3BELFlBQU0sT0FBTztBQUNiLFdBQUssV0FBVyxNQUFNO0FBQ3RCLFdBQUssV0FBVyxVQUFVLFNBQVUsR0FBRztBQUN2QyxXQUFLLFdBQVcsZ0JBQWdCLFFBQVEsUUFBUSxRQUFRLE1BQU0sRUFBRTtBQUNoRSxXQUFLLFdBQVcsVUFBVSxLQUFLLFVBQVUsR0FBRztBQUM1QyxXQUFLLFdBQVcsa0JBQWtCLFFBQVEsUUFBUSxRQUFRLE1BQU0sRUFBRTtBQUNsRSxXQUFLLGFBQWEsWUFBWSxTQUFTLFNBQVMsR0FBRyxTQUFTLE9BQU8sQ0FBQztBQUNwRSxXQUFLLGFBQWEsWUFBWSxTQUFTLFNBQVMsR0FBRyxTQUFTLE9BQU8sQ0FBQyxFQUFFLFFBQVEsUUFBUSxJQUFJO0FBRTFGLFlBQU0sUUFBUSxTQUFTLFFBQVEsS0FBSyxVQUFVLElBQUk7QUFDbEQsWUFBTSxTQUFTLFNBQVMsS0FBSztBQUU3QixXQUFLLFVBQVUsTUFBTTtBQUNyQixXQUFLLFVBQVUsVUFBVSxRQUFVLEdBQUc7QUFDdEMsV0FBSyxVQUFVLGdCQUFnQixRQUFRLE9BQU8sT0FBTyxNQUFNLEVBQUU7QUFDN0QsV0FBSyxVQUFVLFVBQVUsS0FBSyxTQUFVLElBQUk7QUFDNUMsV0FBSyxVQUFVLGtCQUFrQixRQUFRLE9BQU8sT0FBTyxNQUFNLEVBQUU7QUFDL0QsV0FBSyxZQUFZLFlBQVksU0FBUyxRQUFRLEdBQUcsUUFBUSxPQUFPLENBQUM7QUFDakUsV0FBSyxZQUFZLFlBQVksU0FBUyxRQUFRLEdBQUcsUUFBUSxPQUFPLENBQUMsRUFBRSxRQUFRLE9BQU8sSUFBSTtBQUV0RixZQUFNLFFBQVEsU0FBUyxRQUFRO0FBQy9CLFdBQUssVUFBVSxNQUFNO0FBQ3JCLFdBQUssVUFBVSxVQUFVLFFBQVUsR0FBRztBQUN0QyxXQUFLLFVBQVUsZ0JBQWdCLE9BQU8sT0FBTyxPQUFPLE1BQU0sRUFBRTtBQUM1RCxXQUFLLFVBQVUsVUFBVSxLQUFLLFNBQVUsSUFBSTtBQUM1QyxXQUFLLFVBQVUsa0JBQWtCLE9BQU8sT0FBTyxPQUFPLE1BQU0sRUFBRTtBQUM5RCxXQUFLLFlBQVksWUFBWSxRQUFRLFFBQVEsR0FBRyxRQUFRLE9BQU8sQ0FBQztBQUNoRSxXQUFLLFlBQVksWUFBWSxRQUFRLFFBQVEsR0FBRyxRQUFRLE9BQU8sQ0FBQyxFQUFFLFFBQVEsT0FBTyxJQUFJO0FBR3JGLFdBQUssVUFBVSxZQUFZLEtBQUssUUFBUSxLQUFLLFVBQVUsS0FBSyxFQUFFO0FBRzlELFdBQUssWUFBWSxVQUFVLEtBQUssVUFBVSxLQUFLLE1BQU0sR0FBRztBQUd4RCxXQUFLLGNBQWMsT0FBTyxTQUFTLE9BQU8sU0FBUyxRQUFRLFFBQVEsUUFBUSxPQUFPLEtBQUs7QUFBQSxJQUN6RjtBQUFBLElBRVEsY0FDTixPQUNBLFNBQ0EsT0FDQSxTQUNBLFFBQ0EsUUFDQSxRQUNBLE9BQ0EsT0FDTTtBQUNOLFdBQUssT0FBTyxNQUFNO0FBR2xCLFdBQUssT0FBTyxVQUFVLFFBQVUsSUFBSTtBQUNwQyxXQUFLLE9BQU8sZ0JBQWdCLE9BQU8sU0FBUyxPQUFPLFNBQVMsRUFBRTtBQUM5RCxXQUFLLE9BQU8sVUFBVSxHQUFHLFVBQVUsR0FBRztBQUN0QyxXQUFLLE9BQU8sa0JBQWtCLE9BQU8sU0FBUyxPQUFPLFNBQVMsRUFBRTtBQUdoRSxXQUFLLE9BQU8sVUFBVSxRQUFVLElBQUk7QUFDcEMsV0FBSyxPQUFPLGdCQUFnQixRQUFRLFFBQVEsUUFBUSxLQUFLLFVBQVUsS0FBSyxJQUFJLEVBQUU7QUFDOUUsV0FBSyxPQUFPLFVBQVUsS0FBSyxTQUFVLElBQUk7QUFDekMsV0FBSyxPQUFPLGtCQUFrQixRQUFRLFFBQVEsUUFBUSxLQUFLLFVBQVUsS0FBSyxJQUFJLEVBQUU7QUFHaEYsV0FBSyxPQUFPLFVBQVUsUUFBVSxJQUFJO0FBQ3BDLFdBQUssT0FBTyxnQkFBZ0IsUUFBUSxPQUFPLFFBQVEsT0FBTyxFQUFFO0FBQzVELFdBQUssT0FBTyxVQUFVLEdBQUcsU0FBVSxJQUFJO0FBQ3ZDLFdBQUssT0FBTyxrQkFBa0IsUUFBUSxPQUFPLFFBQVEsT0FBTyxFQUFFO0FBRzlELFlBQU0sUUFBUSxTQUFTLEtBQUssVUFBVSxNQUFNO0FBQzVDLFdBQUssT0FBTyxVQUFVLFFBQVUsSUFBSTtBQUNwQyxXQUFLLE9BQU8sZ0JBQWdCLFNBQVMsSUFBSSxPQUFPLFNBQVMsSUFBSSxLQUFLLFVBQVUsS0FBSyxJQUFJLENBQUM7QUFBQSxJQUN4RjtBQUFBLElBRU8sZUFBZSxJQUFrQjtBQUN0QyxVQUFJLEtBQUssVUFBVSxLQUFLLGtCQUFtQjtBQUUzQyxXQUFLLFdBQVc7QUFHaEIsVUFBSSxLQUFLLGFBQWEsR0FBRztBQUN2QixhQUFLLGNBQWM7QUFDbkIsWUFBSSxLQUFLLGNBQWMsS0FBSztBQUMxQixlQUFLLFVBQVUsU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLGFBQWEsR0FBRyxDQUFDO0FBQUEsUUFDNUQ7QUFBQSxNQUNGO0FBR0EsZUFBUyxJQUFJLEtBQUssU0FBUyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDbEQsY0FBTSxJQUFJLEtBQUssU0FBUyxDQUFDO0FBQ3pCLFVBQUUsUUFBUTtBQUNWLFVBQUUsTUFBTSxNQUFNO0FBQ2QsVUFBRSxPQUFPLEtBQUssRUFBRSxLQUFLO0FBQ3JCLFVBQUUsT0FBTyxLQUFLLEVBQUUsS0FBSztBQUNyQixVQUFFLE9BQU8sWUFBWSxFQUFFLFdBQVc7QUFDbEMsVUFBRSxPQUFPLFNBQVMsS0FBSyxJQUFJLEdBQUcsSUFBSSxFQUFFLE9BQU8sRUFBRSxPQUFPLENBQUM7QUFDckQsWUFBSSxFQUFFLFFBQVEsRUFBRSxTQUFTO0FBQ3ZCLFlBQUUsT0FBTyxRQUFRO0FBQ2pCLGVBQUssU0FBUyxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQzNCO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxtQkFBbUIsR0FBRztBQUM3QixhQUFLLG1CQUFtQixLQUFLO0FBQzdCLFlBQUksS0FBSyxrQkFBa0IsS0FBSyxlQUFlLE1BQU07QUFDbkQsZUFBSyxrQkFBa0I7QUFBQSxRQUN6QjtBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssYUFBYTtBQUNwQixhQUFLLGtCQUFrQjtBQUN2QixhQUFLLHdCQUF3QixFQUFFO0FBQy9CLGFBQUssZUFBZTtBQUNwQixZQUFJLEtBQUssa0JBQWtCLEdBQUc7QUFDNUIsZUFBSyxhQUFhO0FBQUEsUUFDcEI7QUFDQTtBQUFBLE1BQ0Y7QUFHQSxVQUFJLFlBQVksTUFBTSxLQUFLLGFBQWE7QUFDeEMsVUFBSSxLQUFLLFNBQVMsZUFBZTtBQUMvQixxQkFBYTtBQUNiLGFBQUssdUJBQXVCO0FBQzVCLFlBQUksS0FBSyx1QkFBdUIsR0FBRztBQUNqQyx1QkFBYSxLQUFLLGFBQWE7QUFDL0IsZUFBSyxzQkFBc0I7QUFBQSxRQUM3QjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLEtBQUssSUFBSSxLQUFLLFNBQVMsU0FBUyxLQUFLLEdBQUc7QUFDMUMscUJBQWE7QUFBQSxNQUNmO0FBRUEsV0FBSyxZQUFZLEtBQUssSUFBSSxHQUFHLEtBQUssWUFBWSxZQUFZLEVBQUU7QUFDNUQsWUFBTSxNQUFNLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxLQUFLLFNBQVMsQ0FBQztBQUNsRCxXQUFLLGlCQUFpQixRQUFRLEdBQUcsR0FBRyxHQUFHO0FBQ3ZDLFdBQUssaUJBQWlCLFNBQVMsTUFBTSxLQUFLLFlBQVksTUFBTSxLQUFLLFlBQVksU0FBUztBQUd0RixZQUFNLFlBQ0osS0FBSyxTQUFTLElBQUksS0FBSyxhQUFhLEtBQ3BDLEtBQUssU0FBUyxJQUFJLEtBQUssYUFBYSxLQUNwQyxLQUFLLFNBQVMsSUFBSSxLQUFLLGFBQWEsS0FDcEMsS0FBSyxTQUFTO0FBQ2hCLFVBQUksV0FBVztBQUNiLGFBQUssZUFBZTtBQUNwQixZQUFJLEtBQUssZUFBZSxLQUFLO0FBQzNCLGVBQUssY0FBYztBQUNuQixlQUFLLDBCQUEwQjtBQUFBLFFBQ2pDO0FBQUEsTUFDRixPQUFPO0FBQ0wsYUFBSyxjQUFjLEtBQUssSUFBSSxHQUFHLEtBQUssY0FBYyxLQUFLLEdBQUc7QUFBQSxNQUM1RDtBQUVBLFVBQUksS0FBSyxhQUFhLEdBQUc7QUFDdkIsYUFBSyxvQkFBb0I7QUFDekIscUJBQWEsS0FBSyxVQUFVO0FBQzVCLG9CQUFZLEVBQUUsV0FBVyxLQUFLLE9BQU8sV0FBVyxLQUFLLFdBQVcsQ0FBQztBQUNqRSxhQUFLLE1BQU0sTUFBTSxpQkFBaUI7QUFBQSxVQUNoQyxTQUFTO0FBQUEsVUFDVCxPQUFPLEtBQUs7QUFBQSxVQUNaLGVBQWUsS0FBSztBQUFBLFVBQ3BCLFVBQVUsS0FBSyxhQUFhO0FBQUEsUUFDOUIsQ0FBQztBQUNEO0FBQUEsTUFDRjtBQUVBLFdBQUssd0JBQXdCLEVBQUU7QUFDL0IsV0FBSyxlQUFlO0FBQ3BCLFdBQUssWUFBWTtBQUFBLElBQ25CO0FBQUEsSUFFUSx3QkFBd0IsSUFBa0I7QUFDaEQsWUFBTSxZQUFZLEtBQUssU0FBUyxnQkFBZ0IsTUFBTTtBQUN0RCxZQUFNLGFBQWEsS0FBSyxTQUFTLGdCQUFnQixLQUFLO0FBRXRELGlCQUFXLEtBQUssS0FBSyxVQUFVO0FBQzdCLFVBQUUsSUFBSSxlQUFBQSxRQUFPLEtBQUssT0FBTyxFQUFFLEdBQUcsRUFBRSxTQUFTLEtBQUssSUFBSSxHQUFHLEtBQUssRUFBRSxDQUFDO0FBQzdELFVBQUUsSUFBSSxlQUFBQSxRQUFPLEtBQUssT0FBTyxFQUFFLEdBQUcsRUFBRSxTQUFTLEtBQUssSUFBSSxHQUFHLEtBQUssRUFBRSxDQUFDO0FBQzdELGNBQU0sS0FBSyxLQUFLLElBQUksS0FBSyxVQUFVLGFBQWEsRUFBRSxLQUFLLElBQUk7QUFDM0QsY0FBTSxLQUFLLEtBQUssSUFBSSxLQUFLLFdBQVcsYUFBYSxRQUFRLEVBQUUsS0FBSyxJQUFJO0FBQ3BFLFVBQUUsT0FBTyxZQUFZLEVBQUUsSUFBSSxJQUFJLEVBQUUsSUFBSSxFQUFFO0FBQ3ZDLFVBQUUsTUFBTSxZQUFZLEVBQUUsSUFBSSxJQUFJLEVBQUUsSUFBSSxFQUFFO0FBQUEsTUFDeEM7QUFFQSxZQUFNLGNBQWMsQ0FBQyxNQUFNLE1BQU0sSUFBSTtBQUNyQyxpQkFBVyxLQUFLLEtBQUssV0FBVztBQUM5QixVQUFFLFNBQVMsWUFBWSxFQUFFLEtBQUssSUFBSTtBQUNsQyxjQUFNLElBQUksS0FBSyxXQUFXLEVBQUUsS0FBSztBQUNqQyxjQUFNLFNBQVMsS0FBSyxTQUFTLFFBQVEsS0FBSyxJQUFJLEtBQUssVUFBVSxLQUFLLEVBQUUsRUFBRSxJQUFJLE1BQU07QUFDaEYsVUFBRSxJQUFJLEtBQUssU0FBUyxLQUFLLElBQUksRUFBRSxLQUFLLEtBQUssSUFBSTtBQUM3QyxVQUFFLElBQUksS0FBSyxTQUFTLEtBQUssSUFBSSxFQUFFLEtBQUssS0FBSyxJQUFJO0FBQzdDLFVBQUUsT0FBTyxZQUFZLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFDN0IsVUFBRSxNQUFNLFlBQVksRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUFBLE1BQzlCO0FBQUEsSUFDRjtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBR1IsUUFBRSxVQUFVLFFBQVUsSUFBSTtBQUMxQixRQUFFLFdBQVcsS0FBSyxRQUFRLEtBQUssUUFBUSxLQUFLLGVBQWUsQ0FBQztBQUc1RCxZQUFNLFdBQVcsS0FBSyxTQUFTLGdCQUFnQixXQUFXLEtBQUssU0FBUyxlQUFlLFVBQVc7QUFDbEcsWUFBTSxXQUFXLE9BQU8sT0FBTyxLQUFLLElBQUksS0FBSyxXQUFXLEtBQUssU0FBUyxnQkFBZ0IsS0FBSyxFQUFFO0FBQzdGLFFBQUUsVUFBVSxVQUFVLEtBQUssU0FBUyxnQkFBZ0IsT0FBTyxHQUFJO0FBQy9ELFFBQUUsV0FBVyxLQUFLLFFBQVEsS0FBSyxRQUFRLEtBQUssUUFBUTtBQUNwRCxRQUFFLFVBQVUsR0FBRyxVQUFVLE9BQU8sUUFBUTtBQUN4QyxRQUFFLGFBQWEsS0FBSyxRQUFRLEtBQUssUUFBUSxLQUFLLFFBQVE7QUFHdEQsVUFBSSxLQUFLLGNBQWMsS0FBSyxVQUFVLFNBQVMsWUFBWSxLQUFLLFVBQVUsU0FBUyxZQUFZO0FBQzdGLFVBQUUsVUFBVSxLQUFLLFVBQVUsR0FBRztBQUM5QixVQUFFLGFBQWEsS0FBSyxRQUFRLEtBQUssUUFBUSxLQUFLLFdBQVcsQ0FBQztBQUFBLE1BQzVEO0FBR0EsWUFBTSxhQUFhLEtBQUssYUFBYSxJQUFJLE1BQU0sS0FBSyxVQUFVLEtBQUssQ0FBQyxNQUFNLEVBQUUsVUFBVSxDQUFDO0FBQ3ZGLFlBQU0sY0FBYyxLQUFLLGVBQWU7QUFDeEMsVUFBSSxpQkFBaUI7QUFDckIsVUFBSSxLQUFLLFdBQVcsU0FBUyxZQUFZO0FBQ3ZDLGNBQU0sT0FBTyxlQUFBQSxRQUFPLEtBQUssU0FBUyxRQUFRLEtBQUssVUFBVSxVQUFVLEtBQUssVUFBVSxVQUFVLEtBQUssUUFBUSxLQUFLLE1BQU07QUFDcEgsWUFBSSxPQUFPO0FBQ1gsaUJBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQUksWUFBWSxDQUFDLElBQUksaUJBQWlCLENBQUMsR0FBRztBQUN4QyxrQkFBTSxJQUFJLEtBQUssSUFBSSxPQUFPLEtBQUssV0FBVyxDQUFDLENBQUM7QUFDNUMsZ0JBQUksSUFBSSxNQUFNO0FBQ1oscUJBQU87QUFDUCwrQkFBaUI7QUFBQSxZQUNuQjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUVBLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sVUFBVSxJQUFJLEtBQUssY0FBYyxtQkFBbUI7QUFDMUQsYUFBSyxZQUFZLENBQUMsRUFBRSxXQUFXLE9BQU87QUFDdEMsWUFBSSxDQUFDLFFBQVM7QUFFZCxjQUFNLE9BQU8sTUFBTTtBQUNuQixjQUFNLFNBQVMsWUFBWSxDQUFDLEtBQUssaUJBQWlCLENBQUM7QUFDbkQsY0FBTSxVQUFVLE9BQU8sV0FBVyxTQUFTLFVBQVc7QUFDdEQsY0FBTSxRQUFRLE9BQU8sT0FBTyxTQUFTLE9BQU87QUFDNUMsVUFBRSxVQUFVLE9BQU8sSUFBSSxHQUFHLFNBQVMsS0FBSztBQUN4QyxVQUFFLGFBQWEsS0FBSyxRQUFRLEtBQUssUUFBUSxLQUFLLFdBQVcsQ0FBQyxDQUFDO0FBQUEsTUFDN0Q7QUFHQSxRQUFFLFVBQVUsR0FBRyxRQUFVLElBQUk7QUFDN0IsUUFBRSxhQUFhLEtBQUssUUFBUSxLQUFLLFFBQVEsS0FBSyxZQUFZO0FBRTFELFlBQU0sV0FBVyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxLQUFLLFlBQVksR0FBRyxDQUFDO0FBQzlELFlBQU0sVUFBVSxLQUFLLGNBQ2pCLFdBQ0EsV0FBVyxNQUNULFVBQ0EsV0FBVyxPQUNULFdBQ0E7QUFDUixRQUFFLFVBQVUsR0FBRyxTQUFTLElBQUk7QUFDNUIsUUFBRSxVQUFVO0FBQ1osUUFBRTtBQUFBLFFBQ0EsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsQ0FBQyxLQUFLLEtBQUs7QUFBQSxRQUNYLENBQUMsS0FBSyxLQUFLLElBQUksS0FBSyxLQUFLLElBQUk7QUFBQSxRQUM3QjtBQUFBLE1BQ0Y7QUFDQSxRQUFFLFdBQVc7QUFHYixlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixjQUFNLElBQUksS0FBSyxVQUFVLE9BQVEsSUFBSSxLQUFNLEtBQUssS0FBSztBQUNyRCxjQUFNLE1BQU0sS0FBSyxlQUFlO0FBQ2hDLGNBQU0sT0FBTyxLQUFLLGVBQWU7QUFDakMsVUFBRSxVQUFVLEtBQUssU0FBUyxJQUFJO0FBQzlCLFVBQUU7QUFBQSxVQUNBLEtBQUssU0FBUyxLQUFLLElBQUksQ0FBQyxJQUFJO0FBQUEsVUFDNUIsS0FBSyxTQUFTLEtBQUssSUFBSSxDQUFDLElBQUk7QUFBQSxVQUM1QixLQUFLLFNBQVMsS0FBSyxJQUFJLENBQUMsSUFBSTtBQUFBLFVBQzVCLEtBQUssU0FBUyxLQUFLLElBQUksQ0FBQyxJQUFJO0FBQUEsUUFDOUI7QUFBQSxNQUNGO0FBR0EsWUFBTSxLQUFLLEtBQUs7QUFDaEIsU0FBRyxNQUFNO0FBR1QsWUFBTSxTQUFTLEtBQUssVUFBVSxLQUFLLElBQUksS0FBSyxLQUFLLE1BQU0sS0FBSyxRQUFRLElBQUksQ0FBQyxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxLQUFLLFFBQVEsSUFBSSxDQUFDO0FBQ3hILFlBQU0sU0FBUyxLQUFLLFNBQVMsS0FBSyxVQUFVLEtBQUssTUFBTTtBQUN2RCxZQUFNLFNBQVMsS0FBSyxVQUFVLEtBQUssT0FBTyxLQUFLLFVBQVUsS0FBSztBQUM5RCxZQUFNLFFBQVEsS0FBSyxVQUFVLE1BQU07QUFDbkMsWUFBTSxPQUFPLFNBQVM7QUFDdEIsWUFBTSxPQUFPLFFBQVEsUUFBUTtBQUM3QixZQUFNLE9BQU8sU0FBUztBQUN0QixTQUFHLFVBQVUsUUFBVSxDQUFDO0FBQ3hCLFNBQUcsZ0JBQWdCLE1BQU0sTUFBTSxNQUFNLEdBQUcsQ0FBQztBQUN6QyxTQUFHLFVBQVUsU0FBUyxDQUFDO0FBQ3ZCLFNBQUcsZ0JBQWdCLE1BQU0sTUFBTSxLQUFLLElBQUksR0FBRyxPQUFPLFFBQVEsR0FBRyxHQUFHLENBQUM7QUFHakUsVUFBSSxLQUFLLG1CQUFtQixHQUFHO0FBQzdCLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxJQUFJLEtBQUssbUJBQW1CLEtBQUssZUFBZSxLQUFLO0FBQy9FLFdBQUcsVUFBVSxHQUFHLFVBQVUsS0FBSztBQUMvQixXQUFHLGFBQWEsS0FBSyxRQUFRLEtBQUssUUFBUSxLQUFLLGVBQWU7QUFDOUQsV0FBRyxVQUFVLEdBQUcsU0FBVSxRQUFRLEdBQUc7QUFDckMsV0FBRyxhQUFhLEtBQUssUUFBUSxLQUFLLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxrQkFBa0IsRUFBRSxDQUFDO0FBQUEsTUFDbEY7QUFHQSxVQUFJLEtBQUssZUFBZTtBQUN0QixhQUFLLFlBQVksV0FBVyxJQUFJO0FBQ2hDLGNBQU0sVUFBVSxLQUFLLFlBQVksTUFBTTtBQUN2QyxjQUFNLFVBQVUsS0FBSyxZQUFZLEtBQUs7QUFDdEMsYUFBSyxZQUFZLFlBQVksS0FBSyxXQUFXLElBQUksU0FBUyxLQUFLLFdBQVcsSUFBSSxPQUFPO0FBRXJGLFlBQUksS0FBSyxXQUFXO0FBQ2xCLGFBQUcsVUFBVSxHQUFHLFNBQVUsSUFBSTtBQUM5QixhQUFHLFlBQVksS0FBSyxZQUFZLEdBQUcsS0FBSyxZQUFZLEdBQUcsS0FBSyxVQUFVLFVBQVUsS0FBSyxVQUFVLFFBQVE7QUFDdkcsYUFBRyxVQUFVLEtBQUssVUFBVSxJQUFJO0FBQ2hDLGFBQUcsYUFBYSxLQUFLLFVBQVUsVUFBVSxLQUFLLFVBQVUsVUFBVSxLQUFLLHNCQUFzQixJQUFJO0FBQUEsUUFDbkc7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsY0FBb0I7QUFDMUIsWUFBTSxPQUFPLFVBQVUsY0FBYztBQUNyQyxVQUFJLENBQUMsS0FBTTtBQUNYLFlBQU0sTUFBTSxLQUFLLENBQUM7QUFDbEIsVUFBSSxDQUFDLElBQUs7QUFFVixZQUFNLFVBQVUsSUFBSSxRQUFRLElBQUksQ0FBQyxNQUFNLFFBQVEsR0FBRyxPQUFPLENBQUM7QUFDMUQsWUFBTSxjQUFjLENBQUMsUUFBZ0IsUUFBUSxHQUFHLEtBQUssQ0FBQyxLQUFLLG1CQUFtQixHQUFHO0FBRWpGLFVBQUksWUFBWSxDQUFDLEVBQUcsTUFBSyxpQkFBaUIsUUFBUTtBQUNsRCxVQUFJLFlBQVksQ0FBQyxFQUFHLE1BQUssaUJBQWlCLFNBQVM7QUFDbkQsVUFBSSxZQUFZLENBQUMsRUFBRyxNQUFLLGlCQUFpQixVQUFVO0FBQ3BELFVBQUksWUFBWSxDQUFDLEVBQUcsTUFBSyxrQkFBa0IsSUFBSTtBQUUvQyxXQUFLLHFCQUFxQjtBQUFBLElBQzVCO0FBQUEsSUFFTyxPQUFPLE9BQWUsT0FBcUI7QUFDaEQsWUFBTSxLQUFLLEtBQUssSUFBSSxRQUFRLEtBQU0sSUFBSTtBQUN0QyxXQUFLLGVBQWUsRUFBRTtBQUFBLElBQ3hCO0FBQUEsRUFDRjs7O0FDbm1EQSxNQUFBRyxpQkFBbUI7QUFJWixNQUFNLGFBQU4sY0FBeUIsZUFBQUMsUUFBTyxNQUFNO0FBQUEsSUFDbkM7QUFBQSxJQUNBO0FBQUEsSUFDQSxvQkFBeUcsQ0FBQztBQUFBLElBQzFHLGlCQUFpRixDQUFDO0FBQUEsSUFDbEY7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQSxZQUFZO0FBQUEsSUFDWixXQUFXO0FBQUEsSUFDWCxhQUFhO0FBQUEsSUFDYixVQUFVO0FBQUEsSUFDVixVQUFVO0FBQUEsSUFDVixZQUFZO0FBQUEsSUFFcEIsY0FBYztBQUNaLFlBQU0sWUFBWTtBQUFBLElBQ3BCO0FBQUEsSUFFTyxTQUFlO0FBQ3BCLFdBQUssV0FBVztBQUNoQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssb0JBQW9CLENBQUM7QUFDMUIsV0FBSyxpQkFBaUIsQ0FBQztBQUV2QixXQUFLLEtBQUssS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGFBQWEsRUFBRSxVQUFVLEdBQUc7QUFDM0QsV0FBSyxjQUFjLEtBQUssSUFBSSxTQUFTO0FBR3JDLFlBQU0sV0FBVztBQUNqQixlQUFTLElBQUksR0FBRyxJQUFJLFVBQVUsS0FBSztBQUNqQyxjQUFNLFdBQVcsSUFBSSxNQUFNO0FBQzNCLGNBQU0sSUFBSSxNQUFNLElBQUksSUFBSSxLQUFLLEtBQUssQ0FBQyxJQUFJO0FBQ3ZDLGNBQU0sSUFBSSxJQUFJO0FBQ2QsY0FBTSxTQUFTLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxXQUFXLFdBQVcsU0FBUyxFQUFFLFNBQVMsSUFBSTtBQUNsRixhQUFLLGVBQWUsS0FBSyxFQUFFLFFBQVEsSUFBSSxLQUFLLElBQUksQ0FBQyxJQUFJLEdBQUcsSUFBSSxLQUFLLElBQUksQ0FBQyxJQUFJLEVBQUUsQ0FBQztBQUFBLE1BQy9FO0FBQ0EsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsY0FBTSxRQUFRLElBQUksSUFBSSxJQUFJO0FBQzFCLGNBQU0sYUFBYSxVQUFVLElBQUksSUFBSSxJQUFJO0FBQ3pDLGNBQU0sZUFBZSxVQUFVLElBQUksSUFBSTtBQUN2QyxjQUFNLFNBQVMsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLFVBQVUsRUFBRSxTQUFTLElBQUk7QUFDN0QsYUFBSyxrQkFBa0IsS0FBSztBQUFBLFVBQzFCO0FBQUEsVUFDQTtBQUFBLFVBQ0EsT0FBUSxhQUFhLGVBQWdCLEtBQUssS0FBSztBQUFBLFVBQy9DLE9BQU8sVUFBVSxJQUFJLE1BQU07QUFBQSxRQUM3QixDQUFDO0FBQUEsTUFDSDtBQUdBLFdBQUssY0FBYyxLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFDMUMsV0FBSyxXQUFXLEtBQUssSUFBSSxTQUFTO0FBQ2xDLFdBQUssYUFBYSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsaUJBQWlCLEVBQUUsVUFBVSxHQUFHO0FBRXZFLFdBQUssWUFBWSxLQUFLLElBQ25CLEtBQUssR0FBRyxHQUFHLG1CQUFtQjtBQUFBLFFBQzdCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsV0FBSyxlQUFlLEtBQUssSUFDdEIsS0FBSyxHQUFHLEdBQUcsbUNBQW1DO0FBQUEsUUFDN0MsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixXQUFLLGFBQWEsS0FBSyxJQUNwQixLQUFLLEdBQUcsR0FBRyw0RkFBa0Y7QUFBQSxRQUM1RixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFlBQU0sT0FBTyxjQUFjO0FBQzNCLFdBQUssZ0JBQWdCLEtBQUssSUFDdkIsS0FBSyxHQUFHLEdBQUcsS0FBSyxZQUFZLElBQUksZUFBZSxLQUFLLFVBQVUsZUFBZSxDQUFDLDhCQUF5QixLQUFLLFNBQVMsUUFBUSx5REFBeUQ7QUFBQSxRQUNyTCxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFlBQU0sVUFBVSxPQUFPLFdBQVcsZUFBZSxPQUFPLGFBQWEsbUJBQW1CLEVBQUU7QUFDMUYsV0FBSyxXQUFXLEtBQUssSUFDbEIsS0FBSyxHQUFHLEdBQUcsVUFBVSx1REFBdUQsa0VBQWtFO0FBQUEsUUFDN0ksWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixXQUFLLGFBQWEsS0FBSyxJQUFJLFNBQVM7QUFDcEMsV0FBSyxnQkFBZ0IsS0FBSyxJQUN2QixLQUFLLEdBQUcsR0FBRyxrQkFBa0I7QUFBQSxRQUM1QixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFdBQUssY0FBYyxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsS0FBSyxFQUFFLEVBQUUsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQ3RGLFdBQUssWUFBWSxHQUFHLGVBQWUsTUFBTTtBQUN2QyxhQUFLLGFBQWE7QUFDbEIsYUFBSyxnQkFBZ0I7QUFBQSxNQUN2QixDQUFDO0FBQ0QsV0FBSyxZQUFZLEdBQUcsY0FBYyxNQUFNO0FBQ3RDLGFBQUssYUFBYTtBQUNsQixhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCLENBQUM7QUFDRCxXQUFLLFlBQVksR0FBRyxlQUFlLE1BQU0sS0FBSyxXQUFXLENBQUM7QUFFMUQsV0FBSyxZQUFZLEtBQUssSUFBSSxTQUFTO0FBQ25DLFdBQUssZUFBZSxLQUFLLElBQ3RCLEtBQUssR0FBRyxHQUFHLGFBQWEsUUFBUSxJQUFJLGVBQWUsYUFBYTtBQUFBLFFBQy9ELFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFDaEIsV0FBSyxhQUFhLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxLQUFLLEVBQUUsRUFBRSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDckYsV0FBSyxXQUFXLEdBQUcsZUFBZSxNQUFNO0FBQ3RDLHFCQUFhLGtCQUFrQjtBQUMvQixjQUFNLFFBQVEsYUFBYSxXQUFXO0FBQ3RDLGFBQUssYUFBYSxRQUFRLFFBQVEsZUFBZSxXQUFXO0FBQUEsTUFDOUQsQ0FBQztBQUVELFdBQUssWUFBWSxJQUFJO0FBQUEsUUFDbkIsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLE1BQ1AsQ0FBQztBQUdELFdBQUssTUFBTSxVQUFVLEdBQUcsaUJBQWlCLE1BQU0sS0FBSyxXQUFXLENBQUM7QUFDaEUsV0FBSyxNQUFNLFVBQVUsR0FBRyxpQkFBaUIsTUFBTSxLQUFLLFdBQVcsQ0FBQztBQUVoRSxXQUFLLE9BQU8sS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU07QUFDL0MsV0FBSyxNQUFNLEdBQUcsVUFBVSxLQUFLLGNBQWMsSUFBSTtBQUMvQyxXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsYUFBSyxNQUFNLElBQUksVUFBVSxLQUFLLGNBQWMsSUFBSTtBQUFBLE1BQ2xELENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxhQUFtQjtBQUN4QixVQUFJLEtBQUssU0FBVTtBQUNuQixXQUFLLFdBQVc7QUFDaEIsbUJBQWEsa0JBQWtCO0FBQy9CLG1CQUFhLEtBQUssVUFBVTtBQUM1QixXQUFLLE1BQU0sTUFBTSxhQUFhLEVBQUUsWUFBWSxHQUFHLE9BQU8sR0FBRyxRQUFRLEVBQUUsQ0FBQztBQUFBLElBQ3RFO0FBQUEsSUFFUSxhQUFhLFVBQXFDO0FBQ3hELFdBQUssT0FBTyxTQUFTLE9BQU8sU0FBUyxNQUFNO0FBQUEsSUFDN0M7QUFBQSxJQUVRLGtCQUF3QjtBQUM5QixZQUFNLElBQUk7QUFDVixZQUFNLElBQUk7QUFDVixZQUFNLEtBQUssS0FBSyxZQUFZLElBQUksSUFBSTtBQUNwQyxZQUFNLEtBQUssS0FBSyxZQUFZLElBQUksSUFBSTtBQUNwQyxXQUFLLFdBQVcsTUFBTTtBQUN0QixXQUFLLFdBQVcsVUFBVSxLQUFLLGFBQWEsVUFBVyxTQUFVLENBQUM7QUFDbEUsV0FBSyxXQUFXLGdCQUFnQixJQUFJLElBQUksR0FBRyxHQUFHLEVBQUU7QUFDaEQsV0FBSyxXQUFXLFVBQVUsR0FBRyxVQUFVLEtBQUssYUFBYSxJQUFJLElBQUk7QUFDakUsV0FBSyxXQUFXLGtCQUFrQixJQUFJLElBQUksR0FBRyxHQUFHLEVBQUU7QUFBQSxJQUNwRDtBQUFBLElBRVEsT0FBTyxHQUFXLEdBQWlCO0FBQ3pDLFdBQUssVUFBVSxJQUFJO0FBQ25CLFdBQUssVUFBVSxJQUFJO0FBQ25CLFlBQU0sVUFBVSxJQUFJLE9BQU8sSUFBSTtBQUcvQixZQUFNLFVBQVUsS0FBSyxJQUFJLElBQUksTUFBTSxJQUFJLElBQUk7QUFDM0MsV0FBSyxHQUFHLFlBQVksS0FBSyxTQUFTLEtBQUssT0FBTyxFQUFFLFNBQVMsT0FBTztBQUVoRSxXQUFLLFlBQVksS0FBSyxJQUFJLEdBQUcsQ0FBQyxJQUFJO0FBR2xDLFlBQU0sUUFBUSxJQUFJO0FBQ2xCLFlBQU0sUUFBUSxVQUFVLEtBQUs7QUFDN0IsV0FBSyxVQUFVLE1BQU07QUFDckIsV0FBSyxVQUFVLFVBQVUsUUFBVSxJQUFJO0FBQ3ZDLFdBQUssVUFBVSxnQkFBZ0IsUUFBUSxJQUFJLFFBQVEsSUFBSSxLQUFLLElBQUksQ0FBQztBQUNqRSxXQUFLLFVBQVUsVUFBVSxLQUFLLFNBQVUsR0FBRztBQUMzQyxXQUFLLFVBQVUsa0JBQWtCLFFBQVEsSUFBSSxRQUFRLElBQUksS0FBSyxJQUFJLENBQUM7QUFDbkUsV0FBSyxhQUFhLFlBQVksT0FBTyxLQUFLO0FBQzFDLFdBQUssV0FBVyxZQUFZLE9BQU8sS0FBSztBQUd4QyxZQUFNLFFBQVEsS0FBSyxJQUFJLElBQUksSUFBSSxVQUFVLE1BQU0sR0FBRztBQUNsRCxZQUFNLFFBQVEsS0FBSyxJQUFJLElBQUksSUFBSSxVQUFVLE1BQU0sR0FBRztBQUNsRCxZQUFNLFFBQVEsS0FBSyxVQUFVLFFBQVE7QUFDckMsWUFBTSxRQUFRLEtBQUssVUFBVSxRQUFRO0FBRXJDLFdBQUssU0FBUyxNQUFNO0FBQ3BCLFdBQUssU0FBUyxVQUFVLFFBQVUsSUFBSTtBQUN0QyxXQUFLLFNBQVMsZ0JBQWdCLE9BQU8sT0FBTyxPQUFPLE9BQU8sRUFBRTtBQUM1RCxXQUFLLFNBQVMsVUFBVSxHQUFHLFNBQVUsSUFBSTtBQUN6QyxXQUFLLFNBQVMsa0JBQWtCLE9BQU8sT0FBTyxPQUFPLE9BQU8sRUFBRTtBQUU5RCxXQUFLLFNBQVMsVUFBVSxVQUFVLEdBQUc7QUFDckMsV0FBSyxTQUFTLFNBQVMsS0FBSyxVQUFVLElBQUksUUFBUSxHQUFHLEtBQUssQ0FBQztBQUUzRCxZQUFNLFdBQVcsVUFBVSxLQUFLO0FBQ2hDLFdBQUssV0FDRixZQUFZLEtBQUssU0FBUyxTQUFTLFVBQVUsS0FBSyxHQUFHLEVBQ3JELFNBQVMsV0FBVyxHQUFHO0FBRTFCLFdBQUssVUFDRixZQUFZLFVBQVUsU0FBUyxNQUFNLEVBQ3JDLFlBQVksS0FBSyxTQUFTLFNBQVMsVUFBVSxNQUFNLElBQUk7QUFFMUQsV0FBSyxhQUNGLFlBQVksVUFBVSxTQUFTLE1BQU0sRUFDckMsWUFBWSxLQUFLLFNBQVMsU0FBUyxVQUFVLE1BQU0sSUFBSTtBQUUxRCxXQUFLLFdBQ0YsWUFBWSxVQUFVLFNBQVMsTUFBTSxFQUNyQyxpQkFBaUIsUUFBUSxFQUFFLEVBQzNCLFNBQVMsUUFBUSxFQUNqQixZQUFZLEtBQUssU0FBUyxTQUFTLFVBQVUsTUFBTSxJQUFJO0FBRTFELFdBQUssY0FDRixZQUFZLFVBQVUsU0FBUyxNQUFNLEVBQ3JDLFlBQVksS0FBSyxTQUFTLFNBQVMsVUFBVSxNQUFNLElBQUk7QUFFMUQsWUFBTSxPQUFPLFFBQVEsU0FBUyxVQUFVLEtBQUs7QUFDN0MsV0FBSyxZQUFZLFlBQVksS0FBSyxTQUFTLElBQUk7QUFDL0MsV0FBSyxjQUFjLFlBQVksS0FBSyxTQUFTLElBQUk7QUFDakQsV0FBSyxnQkFBZ0I7QUFFckIsV0FBSyxTQUNGLFlBQVksVUFBVSxTQUFTLE1BQU0sRUFDckMsWUFBWSxLQUFLLFNBQVMsUUFBUSxTQUFTLFVBQVUsS0FBSyxHQUFHO0FBQUEsSUFDbEU7QUFBQSxJQUVPLE9BQU8sT0FBZSxPQUFxQjtBQUNoRCxZQUFNLEtBQUssS0FBSyxJQUFJLFFBQVEsS0FBTSxJQUFJO0FBQ3RDLFdBQUssYUFBYTtBQUdsQixXQUFLLFlBQVksTUFBTTtBQUN2QixZQUFNLEtBQUssTUFBTSxLQUFLO0FBQ3RCLFlBQU0sS0FBSyxNQUFNLEtBQUs7QUFDdEIsWUFBTSxTQUFTLE1BQU0sS0FBSztBQUUxQixXQUFLLFlBQVksVUFBVSxHQUFHLFNBQVUsSUFBSTtBQUM1QyxXQUFLLFlBQVksYUFBYSxLQUFLLFNBQVMsS0FBSyxTQUFTLEVBQUU7QUFDNUQsV0FBSyxZQUFZLGFBQWEsS0FBSyxTQUFTLEtBQUssU0FBUyxFQUFFO0FBQzVELFdBQUssWUFBWSxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQzVDLFdBQUssWUFBWSxhQUFhLEtBQUssU0FBUyxLQUFLLFNBQVMsTUFBTTtBQUVoRSxZQUFNLFdBQVksS0FBSyxLQUFLLFlBQWE7QUFDekMsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLGVBQWUsUUFBUSxLQUFLO0FBQ25ELGNBQU0sSUFBSSxLQUFLLGVBQWUsQ0FBQztBQUMvQixjQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssWUFBWSxNQUFNLENBQUMsSUFBSTtBQUNwRCxVQUFFLE9BQ0MsWUFBWSxLQUFLLFdBQVcsRUFBRSxLQUFLLFVBQVUsS0FBSyxXQUFXLEtBQUssV0FBVyxFQUFFLEtBQUssVUFBVSxLQUFLLFNBQVMsRUFDNUcsU0FBUyxRQUFRO0FBQUEsTUFDdEI7QUFFQSxZQUFNLFNBQVUsS0FBSyxLQUFLLFlBQWE7QUFDdkMsaUJBQVcsS0FBSyxLQUFLLG1CQUFtQjtBQUN0QyxVQUFFLFNBQVMsRUFBRSxRQUFRO0FBQ3JCLGNBQU0sSUFBSSxFQUFFLFVBQVUsSUFBSSxLQUFLO0FBQy9CLFVBQUUsT0FDQyxZQUFZLEtBQUssVUFBVSxLQUFLLElBQUksRUFBRSxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsS0FBSyxJQUFJLEVBQUUsS0FBSyxJQUFJLENBQUMsRUFDdEYsU0FBUyxNQUFNO0FBQUEsTUFDcEI7QUFHQSxZQUFNLE9BQU8sVUFBVSxjQUFjO0FBQ3JDLFVBQUksTUFBTTtBQUNSLG1CQUFXLE9BQU8sTUFBTTtBQUN0QixjQUFJLFFBQVEsSUFBSSxRQUFRLENBQUMsR0FBRyxXQUFXLElBQUksUUFBUSxDQUFDLEdBQUcsVUFBVTtBQUMvRCxpQkFBSyxXQUFXO0FBQ2hCO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBUHJUQSxXQUFTLGFBQW1CO0FBQzFCLFVBQU0sWUFBWSxTQUFTLGVBQWUsZ0JBQWdCO0FBQzFELFVBQU0sUUFBUSxXQUFXLGVBQWUsT0FBTyxjQUFjO0FBQzdELFVBQU0sU0FBUyxXQUFXLGdCQUFnQixPQUFPLGVBQWU7QUFFaEUsVUFBTSxPQUFPLElBQUksZUFBQUMsUUFBTyxLQUFLO0FBQUEsTUFDM0IsTUFBTSxlQUFBQSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUjtBQUFBLE1BQ0E7QUFBQSxNQUNBLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsV0FBVyxZQUFZLFdBQVcsYUFBYTtBQUFBLElBQ3pELENBQUM7QUFHRCxTQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFBQSxRQUNuQixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0YsQ0FBQztBQUVELFVBQU0sU0FBcUI7QUFBQSxNQUN6QixJQUFJLFFBQTJCO0FBQzdCLGNBQU0sT0FBTyxjQUFjO0FBQzNCLFlBQUksS0FBSyxNQUFNLFNBQVMsV0FBVyxHQUFHO0FBQ3BDLGdCQUFNLFFBQVEsS0FBSyxNQUFNLFNBQVMsV0FBVztBQUM3QyxpQkFBTyxNQUFNLGlCQUFpQjtBQUFBLFFBQ2hDO0FBQ0EsWUFBSSxLQUFLLE1BQU0sU0FBUyxlQUFlLEdBQUc7QUFDeEMsZ0JBQU0sUUFBUSxLQUFLLE1BQU0sU0FBUyxlQUFlO0FBQ2pELGlCQUFPO0FBQUEsWUFDTCxRQUFRO0FBQUEsWUFDUixPQUFPLE1BQU0sY0FBYztBQUFBLFlBQzNCLFdBQVcsS0FBSyxJQUFJLEtBQUssV0FBVyxNQUFNLGNBQWMsQ0FBQztBQUFBLFlBQ3pELE9BQU87QUFBQSxZQUNQLE9BQU87QUFBQSxZQUNQLGFBQWEsYUFBYTtBQUFBLFlBQzFCLFdBQVc7QUFBQSxZQUNYLFFBQVE7QUFBQSxZQUNSLFNBQVMsTUFBTSxXQUFXO0FBQUEsWUFDMUIsUUFBUTtBQUFBLFlBQ1IsU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLFFBQVEsTUFBTSxNQUFNLEdBQUcsUUFBUSxHQUFHLGVBQWUsTUFBTTtBQUFBLFlBQ3BGLFFBQVEsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsVUFDdkI7QUFBQSxRQUNGO0FBQ0EsZUFBTztBQUFBLFVBQ0wsUUFBUTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsV0FBVyxLQUFLO0FBQUEsVUFDaEIsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsYUFBYSxhQUFhO0FBQUEsVUFDMUIsV0FBVztBQUFBLFVBQ1gsUUFBUTtBQUFBLFVBQ1IsU0FBUztBQUFBLFVBQ1QsUUFBUTtBQUFBLFVBQ1IsU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLFFBQVEsTUFBTSxNQUFNLEdBQUcsUUFBUSxHQUFHLGVBQWUsTUFBTTtBQUFBLFVBQ3BGLFFBQVEsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsUUFDdkI7QUFBQSxNQUNGO0FBQUEsTUFFQSxJQUFJLFNBQXVCO0FBQ3pCLFlBQUksQ0FBQyxLQUFLLE1BQU0sU0FBUyxXQUFXLEVBQUc7QUFDdkMsY0FBTSxRQUFRLEtBQUssTUFBTSxTQUFTLFdBQVc7QUFDN0MsY0FBTSxPQUFPLElBQUk7QUFDakIsWUFBSSxZQUFZLEtBQUssSUFBSSxHQUFHLE9BQU87QUFDbkMsZUFBTyxZQUFZLEdBQUc7QUFDcEIsZ0JBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxTQUFTO0FBQ25DLGdCQUFNLGVBQWUsRUFBRTtBQUN2Qix1QkFBYTtBQUFBLFFBQ2Y7QUFBQSxNQUNGO0FBQUEsTUFFQSxRQUFjO0FBQ1osWUFBSSxLQUFLLE1BQU0sU0FBUyxXQUFXLEdBQUc7QUFDcEMsVUFBQyxLQUFLLE1BQU0sU0FBUyxXQUFXLEVBQWdCLFVBQVUsSUFBSTtBQUFBLFFBQ2hFO0FBQUEsTUFDRjtBQUFBLE1BRUEsU0FBZTtBQUNiLFlBQUksS0FBSyxNQUFNLFNBQVMsV0FBVyxHQUFHO0FBQ3BDLFVBQUMsS0FBSyxNQUFNLFNBQVMsV0FBVyxFQUFnQixVQUFVLEtBQUs7QUFBQSxRQUNqRTtBQUFBLE1BQ0Y7QUFBQSxNQUVBLFlBQWtCO0FBQ2hCLFlBQUksS0FBSyxNQUFNLFNBQVMsWUFBWSxHQUFHO0FBQ3JDLFVBQUMsS0FBSyxNQUFNLFNBQVMsWUFBWSxFQUFpQixXQUFXO0FBQUEsUUFDL0QsV0FBVyxLQUFLLE1BQU0sU0FBUyxlQUFlLEdBQUc7QUFDL0MsVUFBQyxLQUFLLE1BQU0sU0FBUyxlQUFlLEVBQW9CLFlBQVk7QUFBQSxRQUN0RTtBQUFBLE1BQ0Y7QUFBQSxNQUVBLFlBQVksTUFBMEI7QUFDcEMsWUFBSSxLQUFLLE1BQU0sU0FBUyxXQUFXLEdBQUc7QUFDcEMsVUFBQyxLQUFLLE1BQU0sU0FBUyxXQUFXLEVBQWdCLGlCQUFpQixJQUFJO0FBQUEsUUFDdkU7QUFBQSxNQUNGO0FBQUEsTUFFQSxXQUFpQjtBQUNmLFlBQUksS0FBSyxNQUFNLFNBQVMsV0FBVyxHQUFHO0FBQ3BDLFVBQUMsS0FBSyxNQUFNLFNBQVMsV0FBVyxFQUFnQixrQkFBa0IsS0FBSztBQUFBLFFBQ3pFO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxXQUFPLE9BQU87QUFBQSxFQUNoQjtBQUVBLE1BQUksU0FBUyxTQUFTLFNBQVMsTUFBTSxPQUFPO0FBQzFDLGFBQVMsTUFBTSxNQUFNLEtBQUssVUFBVSxFQUFFLE1BQU0sVUFBVTtBQUFBLEVBQ3hELE9BQU87QUFDTCxlQUFXO0FBQUEsRUFDYjsiLAogICJuYW1lcyI6IFsiSG93bGVyR2xvYmFsIiwgIkhvd2xlciIsICJlIiwgImkiLCAiSG93bCIsICJTb3VuZCIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJuIiwgImUiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
