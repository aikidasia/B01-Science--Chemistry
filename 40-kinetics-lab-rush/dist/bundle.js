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

  // ../tmp/pf-build-phaser-shim-hcsjWE/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-hcsjWE/phaser-global-shim.cjs"(exports, module) {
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

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/ChamberScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/config.ts
  var ROUNDS = [
    {
      round: 1,
      name: "Catalytic Ignition",
      targetYield: 18,
      durationSec: 45,
      baseEa: 56,
      initialSolids: 3,
      solidRespawnSec: 12,
      impurityIntervalSec: 11,
      maxImpurities: 2,
      heatRateScale: 0.9,
      brief: "Raise Temperature & Catalyst Bed so molecules exceed the Ea barrier."
    },
    {
      round: 2,
      name: "Surface Area Blitz",
      targetYield: 28,
      durationSec: 50,
      baseEa: 62,
      initialSolids: 5,
      solidRespawnSec: 9,
      impurityIntervalSec: 9.5,
      maxImpurities: 3,
      heatRateScale: 1,
      brief: "Crush large amber chunks into powder to expose reactive surface area."
    },
    {
      round: 3,
      name: "Activation Sprint",
      targetYield: 40,
      durationSec: 52,
      baseEa: 72,
      initialSolids: 4,
      solidRespawnSec: 9,
      impurityIntervalSec: 8.5,
      maxImpurities: 3,
      heatRateScale: 1.12,
      brief: "High Ea barrier! Rely on your Catalyst Bed to avoid thermal runaway."
    },
    {
      round: 4,
      name: "Contaminant Surge",
      targetYield: 54,
      durationSec: 55,
      baseEa: 74,
      initialSolids: 5,
      solidRespawnSec: 8.5,
      impurityIntervalSec: 6.8,
      maxImpurities: 4,
      heatRateScale: 1.18,
      brief: "Zap rogue impurities fast to trigger 2x Cyan Spark Shower boosts!"
    },
    {
      round: 5,
      name: "Supercritical Deadline",
      targetYield: 70,
      durationSec: 58,
      baseEa: 80,
      initialSolids: 6,
      solidRespawnSec: 8,
      impurityIntervalSec: 6,
      maxImpurities: 4,
      heatRateScale: 1.28,
      brief: "Master all four kinetics dials before the reactor hits critical heat."
    }
  ];
  var UPGRADES = [
    {
      id: "precisionDials",
      name: "Precision Dials",
      desc: "Faster dial response & +12% alignment assist per level.",
      maxLevel: 3,
      baseCost: 50,
      costStep: 45
    },
    {
      id: "reinforcedChamber",
      name: "Reinforced Chamber",
      desc: "-18% heat buildup & +25% faster thermal cooling per level.",
      maxLevel: 3,
      baseCost: 55,
      costStep: 50
    },
    {
      id: "autoCrusher",
      name: "Auto-Crusher",
      desc: "Auto-fractures solid chunks periodically & boosts Crush yield.",
      maxLevel: 3,
      baseCost: 60,
      costStep: 50
    },
    {
      id: "catalystMatrix",
      name: "Catalyst Matrix",
      desc: "Lowers activation energy Ea further & boosts catalyst pad aura.",
      maxLevel: 3,
      baseCost: 65,
      costStep: 55
    },
    {
      id: "impurityScanner",
      name: "Impurity Scanner",
      desc: "Neon lock rings, +2.5s cyan boost duration & +15 bonus credits/zap.",
      maxLevel: 3,
      baseCost: 50,
      costStep: 45
    }
  ];
  function createInitialUpgrades() {
    return {
      precisionDials: 0,
      reinforcedChamber: 0,
      autoCrusher: 0,
      catalystMatrix: 0,
      impurityScanner: 0
    };
  }
  function getUpgradeCost(def, currentLevel) {
    return def.baseCost + currentLevel * def.costStep;
  }

  // src/systems/AudioManager.ts
  var import_howler = __toESM(require_howler());
  var AudioManager = class {
    bgm = null;
    sfx = /* @__PURE__ */ new Map();
    lastPlayed = /* @__PURE__ */ new Map();
    unlocked = false;
    muted = false;
    constructor() {
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_lab.mp3"],
        loop: true,
        volume: 0.34,
        preload: true
      });
      const manifest = {
        spark: { path: "assets/audio/sfx_spark.wav", vol: 0.42 },
        bounce: { path: "assets/audio/sfx_bounce.wav", vol: 0.16 },
        crush: { path: "assets/audio/sfx_crush.wav", vol: 0.55 },
        click: { path: "assets/audio/sfx_click.wav", vol: 0.32 },
        zap: { path: "assets/audio/sfx_zap.wav", vol: 0.62 },
        alarm: { path: "assets/audio/sfx_alarm.wav", vol: 0.38 },
        explosion: { path: "assets/audio/sfx_explosion.wav", vol: 0.78 },
        win: { path: "assets/audio/sfx_win.wav", vol: 0.65 },
        upgrade: { path: "assets/audio/sfx_upgrade.wav", vol: 0.55 }
      };
      Object.keys(manifest).forEach((name) => {
        const cfg = manifest[name];
        this.sfx.set(
          name,
          new import_howler.Howl({
            src: [cfg.path],
            volume: cfg.vol,
            preload: true
          })
        );
      });
    }
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          void import_howler.Howler.ctx.resume();
        }
        if (this.bgm && !this.bgm.playing() && !this.muted) {
          this.bgm.play();
        }
      } catch {
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.muted = !this.muted;
      import_howler.Howler.mute(this.muted);
      if (!this.muted && this.unlocked && this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
      return this.muted;
    }
    play(name, minIntervalMs = 0) {
      if (this.muted || !this.unlocked) return;
      const now = performance.now();
      const prev = this.lastPlayed.get(name) ?? 0;
      if (minIntervalMs > 0 && now - prev < minIntervalMs) return;
      this.lastPlayed.set(name, now);
      const sound = this.sfx.get(name);
      if (sound) {
        try {
          sound.play();
        } catch {
        }
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/systems/EventBus.ts
  var bus = new eventemitter3_default();

  // src/platform.ts
  var memStore = /* @__PURE__ */ new Map();
  var STORAGE_KEY = "kinetics_lab_rush_save_v1";
  async function loadSave() {
    const fallback = { bestScore: 0, bestRound: 1 };
    try {
      if (window.pillowfort?.storage) {
        const stored = await Promise.race([
          window.pillowfort.storage.get(STORAGE_KEY, fallback),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (!stored) return fallback;
        return {
          bestScore: typeof stored.bestScore === "number" ? stored.bestScore : 0,
          bestRound: typeof stored.bestRound === "number" ? stored.bestRound : 1
        };
      }
      let raw = null;
      try {
        raw = window.localStorage.getItem(STORAGE_KEY);
      } catch {
        raw = memStore.get(STORAGE_KEY) ?? null;
      }
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
        bestRound: typeof parsed.bestRound === "number" ? parsed.bestRound : 1
      };
    } catch {
      return fallback;
    }
  }
  async function persistSave(data) {
    const serialized = JSON.stringify(data);
    memStore.set(STORAGE_KEY, serialized);
    try {
      if (window.pillowfort?.storage) {
        await window.pillowfort.storage.set(STORAGE_KEY, data);
      } else {
        window.localStorage.setItem(STORAGE_KEY, serialized);
      }
    } catch {
    }
  }

  // src/scenes/ChamberScene.ts
  var ChamberScene = class extends import_phaser.default.Scene {
    audio;
    screen = "title";
    failReason = null;
    roundIndex = 0;
    yieldCount = 0;
    timeLeft = 45;
    heat = 15;
    credits = 0;
    score = 0;
    bestScore = 0;
    bestRound = 1;
    lastRoundBonus = 0;
    effectiveCollisions = 0;
    ineffectiveCollisions = 0;
    impuritiesZapped = 0;
    paused = false;
    // Target vs smoothed controls (Precision Dials makes smoothing snappier)
    targetControls = {
      temperature: 48,
      concentration: 55,
      catalyst: 30
    };
    controls = {
      temperature: 48,
      concentration: 55,
      catalyst: 30
    };
    upgrades = createInitialUpgrades();
    // Timers & boosts
    multiplier = 1;
    multiplierTimeLeft = 0;
    solidSpawnTimer = 0;
    impuritySpawnTimer = 4.5;
    autoCrushTimer = 4.5;
    alarmTimer = 0;
    cyanShowerTimer = 0;
    cueCooldown = 0;
    telemetryTimer = 0;
    nextParticleId = 1;
    // Chamber bounds in viewport pixels
    chamberRect = new import_phaser.default.Geom.Rectangle(40, 80, 1200, 520);
    // Phaser display layers
    bgFloor;
    frameGfx;
    fxGfx;
    deckFxGfx;
    catalystPads = [];
    particles = [];
    sparks = [];
    deckSparks = [];
    rings = [];
    flyers = [];
    cues = [];
    lasers = [];
    // Keyboard & resize references
    resizeHandler;
    keyHandlersBound = false;
    spaceKey;
    zKey;
    gamepadCooldown = 0;
    constructor() {
      super({ key: "ChamberScene" });
    }
    preload() {
      this.load.image("chamber_floor", "assets/backgrounds/chamber_floor.png");
      this.load.image("reactant_a", "assets/sprites/reactant_a.png");
      this.load.image("reactant_b", "assets/sprites/reactant_b.png");
      this.load.image("solid_chunk", "assets/sprites/solid_chunk.png");
      this.load.image("impurity", "assets/sprites/impurity.png");
      this.load.image("product_crystal", "assets/sprites/product_crystal.png");
      this.load.image("catalyst_pad", "assets/sprites/catalyst_pad.png");
    }
    create() {
      if (!this.audio) {
        this.audio = new AudioManager();
      }
      this.particles = [];
      this.sparks = [];
      this.deckSparks = [];
      this.rings = [];
      this.flyers = [];
      this.cues = [];
      this.lasers = [];
      this.catalystPads = [];
      this.bgFloor = this.add.image(0, 0, "chamber_floor").setDepth(0);
      for (let i = 0; i < 3; i++) {
        const pad = this.add.image(0, 0, "catalyst_pad").setDepth(2).setAlpha(0).setScale(0.42);
        this.catalystPads.push(pad);
      }
      this.frameGfx = this.add.graphics().setDepth(3);
      this.fxGfx = this.add.graphics().setDepth(25);
      this.deckFxGfx = this.add.graphics().setDepth(40);
      this.computeLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.computeLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.input.on("pointerdown", (pointer) => {
        this.audio.unlock();
        if (this.screen !== "playing" || this.paused) return;
        this.handleChamberTap(pointer.x, pointer.y);
      });
      if (this.input.keyboard && !this.keyHandlersBound) {
        this.spaceKey = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
        this.zKey = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.Z);
        this.keyHandlersBound = true;
      }
      void loadSave().then((save) => {
        this.bestScore = save.bestScore;
        this.bestRound = save.bestRound;
      });
      this.bindBusEvents();
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.unbindBusEvents();
        this.keyHandlersBound = false;
      });
      this.screen = "title";
      this.seedAttractChamber();
      this.emitTelemetry();
    }
    onStart = () => {
      this.audio.unlock();
      this.startNewShift();
    };
    onControls = (partial) => {
      this.audio.unlock();
      this.setControls(partial);
    };
    onCrush = () => {
      this.audio.unlock();
      this.crushSolids();
    };
    onZap = () => {
      this.audio.unlock();
      this.zapImpurity();
    };
    onBuy = (id) => {
      this.audio.unlock();
      this.buyUpgrade(id);
    };
    onNextRound = () => {
      this.audio.unlock();
      this.nextRound();
    };
    onRetry = () => {
      this.audio.unlock();
      this.retryRound();
    };
    onNewShift = () => {
      this.audio.unlock();
      this.startNewShift();
    };
    onToggleMute = () => {
      this.audio.unlock();
      this.audio.toggleMute();
      this.emitTelemetry();
    };
    onTogglePause = () => {
      this.audio.unlock();
      if (this.screen !== "playing") return;
      this.paused = !this.paused;
      this.audio.play("click");
      this.emitTelemetry();
    };
    bindBusEvents() {
      bus.on("ui:start", this.onStart);
      bus.on("ui:controls", this.onControls);
      bus.on("ui:crush", this.onCrush);
      bus.on("ui:zap", this.onZap);
      bus.on("ui:buy", this.onBuy);
      bus.on("ui:nextRound", this.onNextRound);
      bus.on("ui:retry", this.onRetry);
      bus.on("ui:newShift", this.onNewShift);
      bus.on("ui:toggleMute", this.onToggleMute);
      bus.on("ui:togglePause", this.onTogglePause);
    }
    unbindBusEvents() {
      bus.off("ui:start", this.onStart);
      bus.off("ui:controls", this.onControls);
      bus.off("ui:crush", this.onCrush);
      bus.off("ui:zap", this.onZap);
      bus.off("ui:buy", this.onBuy);
      bus.off("ui:nextRound", this.onNextRound);
      bus.off("ui:retry", this.onRetry);
      bus.off("ui:newShift", this.onNewShift);
      bus.off("ui:toggleMute", this.onToggleMute);
      bus.off("ui:togglePause", this.onTogglePause);
    }
    computeLayout(w, h) {
      const compact = w <= 920 || h <= 460;
      const topMargin = compact ? 58 : 74;
      const bottomMargin = compact ? 74 : 96;
      const sideMargin = compact ? 14 : 26;
      const cw = Math.max(260, w - sideMargin * 2);
      const ch = Math.max(160, h - topMargin - bottomMargin);
      this.chamberRect.setTo(sideMargin, topMargin, cw, ch);
      if (this.bgFloor) {
        this.bgFloor.setPosition(w * 0.5, h * 0.5);
        const scaleX = w / this.bgFloor.width;
        const scaleY = h / this.bgFloor.height;
        this.bgFloor.setScale(Math.max(scaleX, scaleY));
      }
      const padScale = import_phaser.default.Math.Clamp(Math.min(cw, ch) / 760, 0.24, 0.5);
      this.catalystPads.forEach((pad, idx) => {
        const frac = (idx + 1) / (this.catalystPads.length + 1);
        pad.setPosition(
          this.chamberRect.x + this.chamberRect.width * frac,
          this.chamberRect.centerY
        );
        pad.setScale(padScale);
      });
      for (const p of this.particles) {
        p.x = import_phaser.default.Math.Clamp(
          p.x,
          this.chamberRect.left + p.radius + 4,
          this.chamberRect.right - p.radius - 4
        );
        p.y = import_phaser.default.Math.Clamp(
          p.y,
          this.chamberRect.top + p.radius + 4,
          this.chamberRect.bottom - p.radius - 4
        );
        p.sprite.setPosition(p.x, p.y);
      }
    }
    getCurrentRound() {
      return ROUNDS[Math.min(this.roundIndex, ROUNDS.length - 1)];
    }
    startNewShift() {
      this.roundIndex = 0;
      this.score = 0;
      this.credits = 0;
      this.upgrades = createInitialUpgrades();
      this.startRound(0);
    }
    retryRound() {
      this.startRound(this.roundIndex);
    }
    nextRound() {
      if (this.roundIndex + 1 >= ROUNDS.length) {
        this.screen = "victory";
        this.emitTelemetry();
        return;
      }
      this.roundIndex += 1;
      this.startRound(this.roundIndex);
    }
    startRound(idx) {
      this.roundIndex = idx;
      const cfg = this.getCurrentRound();
      this.screen = "playing";
      this.failReason = null;
      this.paused = false;
      this.yieldCount = 0;
      this.timeLeft = cfg.durationSec;
      this.heat = 14;
      this.multiplier = 1;
      this.multiplierTimeLeft = 0;
      this.effectiveCollisions = 0;
      this.ineffectiveCollisions = 0;
      this.impuritiesZapped = 0;
      this.lastRoundBonus = 0;
      this.targetControls = {
        temperature: 46,
        concentration: 55,
        catalyst: 30
      };
      this.controls = { ...this.targetControls };
      this.solidSpawnTimer = cfg.solidRespawnSec;
      this.impuritySpawnTimer = Math.max(4.5, cfg.impurityIntervalSec * 0.6);
      this.autoCrushTimer = Math.max(2.2, 6 - this.upgrades.autoCrusher * 1.4);
      this.clearEntities();
      const targetReactants = this.getDesiredReactantCount();
      for (let i = 0; i < targetReactants; i++) {
        this.spawnParticle(i % 2 === 0 ? "A" : "B");
      }
      for (let i = 0; i < cfg.initialSolids; i++) {
        this.spawnSolidChunk(3);
      }
      this.audio.play("click");
      this.emitTelemetry();
    }
    seedAttractChamber() {
      this.clearEntities();
      for (let i = 0; i < 16; i++) {
        this.spawnParticle(i % 2 === 0 ? "A" : "B");
      }
      for (let i = 0; i < 3; i++) {
        this.spawnSolidChunk(3);
      }
    }
    clearEntities() {
      for (const p of this.particles) {
        p.sprite.destroy();
        p.ring?.destroy();
      }
      this.particles = [];
      for (const f of this.flyers) {
        f.sprite.destroy();
      }
      this.flyers = [];
      for (const c of this.cues) {
        c.text.destroy();
      }
      this.cues = [];
      this.sparks = [];
      this.deckSparks = [];
      this.rings = [];
      this.lasers = [];
    }
    setControls(partial) {
      if (typeof partial.temperature === "number") {
        this.targetControls.temperature = import_phaser.default.Math.Clamp(partial.temperature, 0, 100);
      }
      if (typeof partial.concentration === "number") {
        this.targetControls.concentration = import_phaser.default.Math.Clamp(partial.concentration, 15, 100);
      }
      if (typeof partial.catalyst === "number") {
        this.targetControls.catalyst = import_phaser.default.Math.Clamp(partial.catalyst, 0, 100);
      }
      this.audio.play("click", 90);
      this.emitTelemetry();
    }
    buyUpgrade(id) {
      const def = UPGRADES.find((u) => u.id === id);
      if (!def) return false;
      const cur = this.upgrades[id];
      if (cur >= def.maxLevel) return false;
      const cost = getUpgradeCost(def, cur);
      if (this.credits < cost) return false;
      this.credits -= cost;
      this.upgrades[id] = cur + 1;
      this.audio.play("upgrade");
      this.emitTelemetry();
      return true;
    }
    getDesiredReactantCount() {
      return Math.round(6 + this.controls.concentration / 100 * 28);
    }
    getTargetSpeed() {
      return 95 + this.controls.temperature / 100 * 255;
    }
    getEffectiveEa() {
      const cfg = this.getCurrentRound();
      const catFactor = this.controls.catalyst / 100;
      const matrixBonus = 1 + this.upgrades.catalystMatrix * 0.14;
      const reduction = Math.min(0.56, catFactor * 0.36 * matrixBonus);
      return Math.max(18, cfg.baseEa * (1 - reduction));
    }
    getAvgKENormalized() {
      const boostAdd = this.multiplier > 1 ? 10 : 0;
      return import_phaser.default.Math.Clamp(16 + this.controls.temperature * 0.8 + boostAdd, 0, 100);
    }
    getParticleScale(kind, solidTier = 3) {
      const base = import_phaser.default.Math.Clamp(Math.min(this.chamberRect.width, this.chamberRect.height) / 560, 0.72, 1.08);
      if (kind === "SOLID") {
        if (solidTier === 3) return 0.21 * base;
        if (solidTier === 2) return 0.15 * base;
        return 0.105 * base;
      }
      if (kind === "IMPURITY") return 0.18 * base;
      return 0.145 * base;
    }
    spawnParticle(kind) {
      const scale = this.getParticleScale(kind);
      const radius = 112 * scale;
      const margin = radius + 10;
      const x = import_phaser.default.Math.FloatBetween(
        this.chamberRect.left + margin,
        this.chamberRect.right - margin
      );
      const y = import_phaser.default.Math.FloatBetween(
        this.chamberRect.top + margin,
        this.chamberRect.bottom - margin
      );
      const spd = this.getTargetSpeed() * import_phaser.default.Math.FloatBetween(0.82, 1.18);
      const dir = import_phaser.default.Math.FloatBetween(0, Math.PI * 2);
      const sprite = this.add.image(x, y, kind === "A" ? "reactant_a" : "reactant_b").setScale(scale).setDepth(10);
      this.particles.push({
        id: this.nextParticleId++,
        kind,
        x,
        y,
        vx: Math.cos(dir) * spd,
        vy: Math.sin(dir) * spd,
        angle: import_phaser.default.Math.FloatBetween(0, Math.PI * 2),
        angVel: import_phaser.default.Math.FloatBetween(-2.6, 2.6),
        radius,
        solidTier: 0,
        cooldown: 0.25,
        sprite
      });
    }
    spawnSolidChunk(tier, x, y) {
      const scale = this.getParticleScale("SOLID", tier);
      const radius = 115 * scale;
      const margin = radius + 14;
      const px = x ?? import_phaser.default.Math.FloatBetween(
        this.chamberRect.left + margin,
        this.chamberRect.right - margin
      );
      const py = y ?? import_phaser.default.Math.FloatBetween(
        this.chamberRect.top + margin,
        this.chamberRect.bottom - margin
      );
      const baseSpd = tier === 3 ? 36 : tier === 2 ? 78 : 145;
      const dir = import_phaser.default.Math.FloatBetween(0, Math.PI * 2);
      const sprite = this.add.image(px, py, "solid_chunk").setScale(scale).setDepth(9);
      this.particles.push({
        id: this.nextParticleId++,
        kind: "SOLID",
        x: px,
        y: py,
        vx: Math.cos(dir) * baseSpd,
        vy: Math.sin(dir) * baseSpd,
        angle: import_phaser.default.Math.FloatBetween(0, Math.PI * 2),
        angVel: import_phaser.default.Math.FloatBetween(-1.2, 1.2),
        radius,
        solidTier: tier,
        cooldown: 0.2,
        sprite
      });
    }
    spawnImpurity() {
      const scale = this.getParticleScale("IMPURITY");
      const radius = 104 * scale;
      const edge = import_phaser.default.Math.Between(0, 3);
      let x = this.chamberRect.centerX;
      let y = this.chamberRect.centerY;
      if (edge === 0) {
        x = this.chamberRect.left + radius + 8;
        y = import_phaser.default.Math.FloatBetween(this.chamberRect.top + 30, this.chamberRect.bottom - 30);
      } else if (edge === 1) {
        x = this.chamberRect.right - radius - 8;
        y = import_phaser.default.Math.FloatBetween(this.chamberRect.top + 30, this.chamberRect.bottom - 30);
      } else if (edge === 2) {
        x = import_phaser.default.Math.FloatBetween(this.chamberRect.left + 30, this.chamberRect.right - 30);
        y = this.chamberRect.top + radius + 8;
      } else {
        x = import_phaser.default.Math.FloatBetween(this.chamberRect.left + 30, this.chamberRect.right - 30);
        y = this.chamberRect.bottom - radius - 8;
      }
      const toCenter = Math.atan2(this.chamberRect.centerY - y, this.chamberRect.centerX - x);
      const spd = 72 + this.roundIndex * 10;
      const sprite = this.add.image(x, y, "impurity").setScale(scale).setDepth(14);
      const ring = this.add.circle(x, y, radius + 10).setStrokeStyle(2, 9240366, 0.7).setDepth(13);
      this.particles.push({
        id: this.nextParticleId++,
        kind: "IMPURITY",
        x,
        y,
        vx: Math.cos(toCenter) * spd,
        vy: Math.sin(toCenter) * spd,
        angle: 0,
        angVel: 2.2,
        radius,
        solidTier: 0,
        cooldown: 0,
        sprite,
        ring
      });
      this.rings.push({
        x,
        y,
        r: radius,
        maxR: radius + 46,
        life: 0.45,
        maxLife: 0.45,
        color: 9240366,
        lineWidth: 2.5
      });
    }
    crushSolids(target) {
      if (this.screen !== "playing" || this.paused) return;
      const candidates = target ? [target] : this.particles.filter((p) => p.kind === "SOLID" && p.solidTier > 1);
      if (candidates.length === 0) return;
      const toCrush = target ? candidates : candidates.slice(0, 2 + Math.floor(this.upgrades.autoCrusher / 2));
      let crushedAny = false;
      for (const chunk of toCrush) {
        const idx = this.particles.indexOf(chunk);
        if (idx === -1) continue;
        crushedAny = true;
        const cx = chunk.x;
        const cy = chunk.y;
        const nextTier = Math.max(1, chunk.solidTier - 1);
        const count = nextTier === 2 ? 2 : 3 + (this.upgrades.autoCrusher > 0 ? 1 : 0);
        chunk.sprite.destroy();
        chunk.ring?.destroy();
        this.particles.splice(idx, 1);
        for (let i = 0; i < count; i++) {
          const ang = Math.PI * 2 * i / count + import_phaser.default.Math.FloatBetween(-0.3, 0.3);
          const offset = 14;
          this.spawnSolidChunk(
            nextTier,
            import_phaser.default.Math.Clamp(cx + Math.cos(ang) * offset, this.chamberRect.left + 16, this.chamberRect.right - 16),
            import_phaser.default.Math.Clamp(cy + Math.sin(ang) * offset, this.chamberRect.top + 16, this.chamberRect.bottom - 16)
          );
        }
        this.emitSparks(cx, cy, 12, 16755243);
        this.rings.push({
          x: cx,
          y: cy,
          r: 10,
          maxR: 54,
          life: 0.3,
          maxLife: 0.3,
          color: 16755243,
          lineWidth: 2.5
        });
      }
      if (crushedAny) {
        this.audio.play("crush", 80);
        this.spawnCue(
          toCrush[0].x,
          toCrush[0].y - 12,
          "+SURFACE AREA",
          "#ffca57"
        );
        this.emitTelemetry();
      }
    }
    zapImpurity(target) {
      if (this.screen !== "playing" || this.paused) return false;
      const imp = target ?? this.particles.find((p) => p.kind === "IMPURITY");
      if (!imp) return false;
      const idx = this.particles.indexOf(imp);
      if (idx === -1) return false;
      const ix = imp.x;
      const iy = imp.y;
      imp.sprite.destroy();
      imp.ring?.destroy();
      this.particles.splice(idx, 1);
      this.lasers.push({
        x1: this.chamberRect.centerX,
        y1: this.chamberRect.bottom + 8,
        x2: ix,
        y2: iy,
        life: 0.24,
        maxLife: 0.24
      });
      this.impuritiesZapped += 1;
      const bonusDuration = 7 + this.upgrades.impurityScanner * 2.5;
      this.multiplier = 2;
      this.multiplierTimeLeft = Math.max(this.multiplierTimeLeft, bonusDuration);
      const creditReward = 25 + this.upgrades.impurityScanner * 15;
      this.credits += creditReward;
      this.score += 120;
      this.emitSparks(ix, iy, 26, 61695);
      this.emitSparks(ix, iy, 12, 9240366);
      this.rings.push({
        x: ix,
        y: iy,
        r: 8,
        maxR: 88,
        life: 0.42,
        maxLife: 0.42,
        color: 61695,
        lineWidth: 3.5
      });
      this.triggerDeckCyanShower(48);
      this.spawnCue(ix, iy - 16, `2.0x BOOST! +${creditReward} CR`, "#00f0ff");
      this.audio.play("zap", 120);
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(18);
      }
      this.emitTelemetry();
      return true;
    }
    handleChamberTap(x, y) {
      if (!this.chamberRect.contains(x, y)) return;
      let bestImp = null;
      let bestImpDist = 52;
      for (const p of this.particles) {
        if (p.kind !== "IMPURITY") continue;
        const d = import_phaser.default.Math.Distance.Between(x, y, p.x, p.y);
        if (d < bestImpDist) {
          bestImpDist = d;
          bestImp = p;
        }
      }
      if (bestImp) {
        this.zapImpurity(bestImp);
        return;
      }
      let bestSolid = null;
      let bestSolidDist = 48;
      for (const p of this.particles) {
        if (p.kind !== "SOLID" || p.solidTier <= 1) continue;
        const d = import_phaser.default.Math.Distance.Between(x, y, p.x, p.y);
        if (d < bestSolidDist) {
          bestSolidDist = d;
          bestSolid = p;
        }
      }
      if (bestSolid) {
        this.crushSolids(bestSolid);
      }
    }
    emitSparks(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        if (this.sparks.length > 260) this.sparks.shift();
        const ang = import_phaser.default.Math.FloatBetween(0, Math.PI * 2);
        const spd = import_phaser.default.Math.FloatBetween(60, 260);
        const maxLife = import_phaser.default.Math.FloatBetween(0.22, 0.55);
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: maxLife,
          maxLife,
          size: import_phaser.default.Math.FloatBetween(2, 4.5),
          color,
          gravity: 0
        });
      }
    }
    triggerDeckCyanShower(count) {
      const w = this.scale.width;
      const h = this.scale.height;
      for (let i = 0; i < count; i++) {
        if (this.deckSparks.length > 220) this.deckSparks.shift();
        const maxLife = import_phaser.default.Math.FloatBetween(0.7, 1.45);
        this.deckSparks.push({
          x: import_phaser.default.Math.FloatBetween(20, w - 20),
          y: import_phaser.default.Math.FloatBetween(10, h * 0.25),
          vx: import_phaser.default.Math.FloatBetween(-55, 55),
          vy: import_phaser.default.Math.FloatBetween(120, 300),
          life: maxLife,
          maxLife,
          size: import_phaser.default.Math.FloatBetween(2.5, 5.5),
          color: i % 3 === 0 ? 16777215 : 61695,
          gravity: 190
        });
      }
    }
    spawnCue(x, y, msg, color) {
      if (this.cues.length > 14) {
        const old = this.cues.shift();
        old?.text.destroy();
      }
      const text = this.add.text(x, y, msg, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color,
        stroke: "#050812",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(30);
      this.cues.push({
        text,
        vy: -36,
        life: 0.85,
        maxLife: 0.85
      });
    }
    spawnProductFlyer(x, y) {
      const sprite = this.add.image(x, y, "product_crystal").setScale(0.14).setDepth(18);
      this.flyers.push({
        sprite,
        x,
        y,
        vx: (this.chamberRect.centerX - x) * 1.1,
        vy: -170,
        life: 0.55,
        maxLife: 0.55
      });
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.pollGamepad(dt);
      this.handleKeyboard();
      this.stepSimulation(dt);
      this.renderOverlayGraphics();
    }
    stepDeterministic(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        this.stepSimulation(dt);
        remaining -= dt;
      }
      this.renderOverlayGraphics();
      this.emitTelemetry();
    }
    handleKeyboard() {
      if (this.screen !== "playing" || this.paused) return;
      if (this.spaceKey && import_phaser.default.Input.Keyboard.JustDown(this.spaceKey)) {
        this.crushSolids();
      }
      if (this.zKey && import_phaser.default.Input.Keyboard.JustDown(this.zKey)) {
        this.zapImpurity();
      }
    }
    pollGamepad(dt) {
      if (this.screen !== "playing" || this.paused) return;
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const gp = pads?.[0];
      if (!gp) return;
      const deadzone = 0.22;
      const lx = Math.abs(gp.axes[0] ?? 0) > deadzone ? gp.axes[0] : 0;
      const ly = Math.abs(gp.axes[1] ?? 0) > deadzone ? gp.axes[1] : 0;
      if (ly !== 0) {
        this.targetControls.temperature = import_phaser.default.Math.Clamp(
          this.targetControls.temperature - ly * 55 * dt,
          0,
          100
        );
      }
      if (lx !== 0) {
        this.targetControls.concentration = import_phaser.default.Math.Clamp(
          this.targetControls.concentration + lx * 55 * dt,
          15,
          100
        );
      }
      if (gp.buttons[4]?.pressed) {
        this.targetControls.catalyst = import_phaser.default.Math.Clamp(this.targetControls.catalyst - 60 * dt, 0, 100);
      }
      if (gp.buttons[5]?.pressed) {
        this.targetControls.catalyst = import_phaser.default.Math.Clamp(this.targetControls.catalyst + 60 * dt, 0, 100);
      }
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      if (this.gamepadCooldown <= 0) {
        if (gp.buttons[0]?.pressed) {
          this.crushSolids();
          this.gamepadCooldown = 0.28;
        } else if (gp.buttons[1]?.pressed || gp.buttons[2]?.pressed) {
          this.zapImpurity();
          this.gamepadCooldown = 0.28;
        }
      }
    }
    stepSimulation(dt) {
      this.updateVfx(dt);
      if (this.paused) return;
      if (this.screen === "title") {
        this.stepAttractParticles(dt);
        return;
      }
      if (this.screen !== "playing") {
        return;
      }
      const cfg = this.getCurrentRound();
      const dialSpeed = 5.5 + this.upgrades.precisionDials * 3.5;
      const alpha = Math.min(1, dialSpeed * dt);
      this.controls.temperature = import_phaser.default.Math.Linear(
        this.controls.temperature,
        this.targetControls.temperature,
        alpha
      );
      this.controls.concentration = import_phaser.default.Math.Linear(
        this.controls.concentration,
        this.targetControls.concentration,
        alpha
      );
      this.controls.catalyst = import_phaser.default.Math.Linear(
        this.controls.catalyst,
        this.targetControls.catalyst,
        alpha
      );
      const catAlpha = this.controls.catalyst / 100 * 0.85;
      this.catalystPads.forEach((pad, idx) => {
        pad.setAlpha(catAlpha);
        pad.rotation += (idx % 2 === 0 ? 0.14 : -0.14) * dt * (0.3 + this.controls.catalyst / 100);
      });
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.timeLeft <= 0 && this.yieldCount < cfg.targetYield) {
        this.triggerFail("deadline");
        return;
      }
      if (this.multiplierTimeLeft > 0) {
        this.multiplierTimeLeft = Math.max(0, this.multiplierTimeLeft - dt);
        this.cyanShowerTimer -= dt;
        if (this.cyanShowerTimer <= 0) {
          this.cyanShowerTimer = 0.22;
          this.triggerDeckCyanShower(6);
        }
        if (this.multiplierTimeLeft <= 0) {
          this.multiplier = 1;
        }
      }
      const reinforcedFactor = Math.max(0.42, 1 - this.upgrades.reinforcedChamber * 0.18);
      const coolBonus = 1 + this.upgrades.reinforcedChamber * 0.25;
      const tempOver = Math.max(0, this.controls.temperature - 58);
      const concLoad = 0.65 + this.controls.concentration / 100 * 0.65;
      const heatGain = Math.pow(tempOver / 42, 1.45) * 18.5 * concLoad * cfg.heatRateScale * reinforcedFactor;
      const passiveCool = (this.controls.temperature < 54 ? 9.5 : 3.2) * coolBonus;
      this.heat = import_phaser.default.Math.Clamp(this.heat + (heatGain - passiveCool) * dt, 0, 100);
      if (this.heat >= 75) {
        this.alarmTimer -= dt;
        if (this.alarmTimer <= 0) {
          this.alarmTimer = this.heat >= 90 ? 0.45 : 0.9;
          this.audio.play("alarm", 350);
        }
      }
      if (this.heat >= 100) {
        this.triggerExplosion();
        return;
      }
      const desiredReactants = this.getDesiredReactantCount();
      const currentReactants = this.particles.filter((p) => p.kind === "A" || p.kind === "B");
      if (currentReactants.length < desiredReactants) {
        const aCount = currentReactants.filter((p) => p.kind === "A").length;
        const bCount = currentReactants.length - aCount;
        this.spawnParticle(aCount <= bCount ? "A" : "B");
      } else if (currentReactants.length > desiredReactants + 2) {
        const rem = currentReactants[currentReactants.length - 1];
        const idx = this.particles.indexOf(rem);
        if (idx !== -1) {
          rem.sprite.destroy();
          this.particles.splice(idx, 1);
        }
      }
      this.solidSpawnTimer -= dt;
      const solids = this.particles.filter((p) => p.kind === "SOLID");
      if (this.solidSpawnTimer <= 0 && solids.length < 10) {
        this.solidSpawnTimer = cfg.solidRespawnSec;
        this.spawnSolidChunk(3);
      }
      if (this.upgrades.autoCrusher > 0) {
        this.autoCrushTimer -= dt;
        if (this.autoCrushTimer <= 0) {
          this.autoCrushTimer = Math.max(1.8, 5.6 - this.upgrades.autoCrusher * 1.3);
          const bigChunk = this.particles.find((p) => p.kind === "SOLID" && p.solidTier > 1);
          if (bigChunk) {
            this.crushSolids(bigChunk);
          }
        }
      }
      this.impuritySpawnTimer -= dt;
      const impurities = this.particles.filter((p) => p.kind === "IMPURITY");
      if (this.impuritySpawnTimer <= 0 && impurities.length < cfg.maxImpurities) {
        this.impuritySpawnTimer = cfg.impurityIntervalSec;
        this.spawnImpurity();
      }
      const speedMult = this.multiplier > 1 ? 1.24 : 1;
      const targetSpd = this.getTargetSpeed() * speedMult;
      const left = this.chamberRect.left;
      const right = this.chamberRect.right;
      const top = this.chamberRect.top;
      const bottom = this.chamberRect.bottom;
      for (const p of this.particles) {
        p.cooldown = Math.max(0, p.cooldown - dt);
        if (p.kind === "A" || p.kind === "B") {
          const curSpd = Math.hypot(p.vx, p.vy) || 1;
          let damp = 1;
          for (const imp of impurities) {
            if (import_phaser.default.Math.Distance.Between(p.x, p.y, imp.x, imp.y) < 110) {
              damp = 0.58;
              break;
            }
          }
          const desired = targetSpd * damp;
          const newSpd = import_phaser.default.Math.Linear(curSpd, desired, Math.min(1, 3.2 * dt));
          p.vx = p.vx / curSpd * newSpd;
          p.vy = p.vy / curSpd * newSpd;
        } else if (p.kind === "SOLID") {
          const tierSpd = (p.solidTier === 3 ? 34 : p.solidTier === 2 ? 75 : 155) * (0.65 + this.controls.temperature / 100 * 0.7);
          const curSpd = Math.hypot(p.vx, p.vy) || 1;
          const newSpd = import_phaser.default.Math.Linear(curSpd, tierSpd, Math.min(1, 2.5 * dt));
          p.vx = p.vx / curSpd * newSpd;
          p.vy = p.vy / curSpd * newSpd;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle += p.angVel * dt;
        if (p.x - p.radius < left) {
          p.x = left + p.radius;
          p.vx = Math.abs(p.vx);
        } else if (p.x + p.radius > right) {
          p.x = right - p.radius;
          p.vx = -Math.abs(p.vx);
        }
        if (p.y - p.radius < top) {
          p.y = top + p.radius;
          p.vy = Math.abs(p.vy);
        } else if (p.y + p.radius > bottom) {
          p.y = bottom - p.radius;
          p.vy = -Math.abs(p.vy);
        }
        p.sprite.setPosition(p.x, p.y);
        p.sprite.setRotation(p.angle);
        if (p.ring) {
          const pulse = 1 + Math.sin(this.time.now * 0.01) * 0.14;
          p.ring.setPosition(p.x, p.y).setScale(pulse);
          p.ring.setStrokeStyle(
            this.upgrades.impurityScanner > 0 ? 3 : 2,
            this.upgrades.impurityScanner > 0 ? 61695 : 9240366,
            0.82
          );
        }
      }
      this.cueCooldown = Math.max(0, this.cueCooldown - dt);
      this.resolveCollisions();
      if (this.yieldCount >= cfg.targetYield) {
        this.completeRound();
        return;
      }
      this.telemetryTimer += dt;
      if (this.telemetryTimer >= 0.065) {
        this.telemetryTimer = 0;
        this.emitTelemetry();
      }
    }
    resolveCollisions() {
      const n = this.particles.length;
      const eaNorm = this.getEffectiveEa();
      const speedThreshold = 75 + eaNorm * 3.1;
      const alignAssist = this.upgrades.precisionDials * 0.08 + this.controls.catalyst / 100 * 0.14;
      const toConsume = /* @__PURE__ */ new Set();
      for (let i = 0; i < n; i++) {
        const a = this.particles[i];
        if (toConsume.has(a)) continue;
        for (let j = i + 1; j < n; j++) {
          const b = this.particles[j];
          if (toConsume.has(b)) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDist = a.radius + b.radius;
          const distSq = dx * dx + dy * dy;
          if (distSq >= minDist * minDist || distSq < 1e-4) continue;
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minDist - dist) * 0.52;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;
          const rvx = b.vx - a.vx;
          const rvy = b.vy - a.vy;
          const relNormal = rvx * nx + rvy * ny;
          if (relNormal > 0) continue;
          const impulse = -relNormal;
          a.vx -= impulse * nx;
          a.vy -= impulse * ny;
          b.vx += impulse * nx;
          b.vy += impulse * ny;
          const isAB = a.kind === "A" && b.kind === "B" || a.kind === "B" && b.kind === "A";
          const isSolidPair = a.kind === "SOLID" && (b.kind === "A" || b.kind === "B") || b.kind === "SOLID" && (a.kind === "A" || a.kind === "B");
          if (!isAB && !isSolidPair || a.cooldown > 0 || b.cooldown > 0) {
            continue;
          }
          const impactSpeed = Math.hypot(rvx, rvy);
          const midX = (a.x + b.x) * 0.5;
          const midY = (a.y + b.y) * 0.5;
          let onCatalystPad = false;
          if (this.controls.catalyst >= 15) {
            for (const pad of this.catalystPads) {
              if (import_phaser.default.Math.Distance.Between(midX, midY, pad.x, pad.y) < 62 + this.upgrades.catalystMatrix * 14) {
                onCatalystPad = true;
                break;
              }
            }
          }
          const localSpeedReq = onCatalystPad ? speedThreshold * 0.82 : speedThreshold;
          const hasEnergy = impactSpeed >= localSpeedReq;
          let hasOrientation = false;
          if (isAB) {
            const dotA = Math.cos(a.angle) * nx + Math.sin(a.angle) * ny;
            const dotB = Math.cos(b.angle) * -nx + Math.sin(b.angle) * -ny;
            const minDot = Math.max(-0.15, 0.16 - alignAssist - (onCatalystPad ? 0.16 : 0));
            hasOrientation = dotA >= minDot && dotB >= minDot;
          } else {
            const solid = a.kind === "SOLID" ? a : b;
            const fluid = a.kind === "SOLID" ? b : a;
            const fnx = solid === a ? -nx : nx;
            const fny = solid === a ? -ny : ny;
            const dotFluid = Math.cos(fluid.angle) * fnx + Math.sin(fluid.angle) * fny;
            const tierTol = solid.solidTier === 1 ? -0.65 : solid.solidTier === 2 ? -0.1 : 0.35;
            hasOrientation = dotFluid >= tierTol - alignAssist;
          }
          a.cooldown = 0.42;
          b.cooldown = 0.42;
          if (hasEnergy && hasOrientation) {
            this.effectiveCollisions += 1;
            const yieldGain = this.multiplier >= 2 ? 2 : 1;
            this.yieldCount += yieldGain;
            this.score += 50 * yieldGain;
            this.credits += 4 * yieldGain;
            const reinforcedFactor = Math.max(0.42, 1 - this.upgrades.reinforcedChamber * 0.18);
            this.heat = Math.min(100, this.heat + 0.75 * reinforcedFactor);
            if (isSolidPair) {
              const solid = a.kind === "SOLID" ? a : b;
              if (solid.solidTier === 1) {
                toConsume.add(solid);
              }
            }
            this.emitSparks(midX, midY, 18, isSolidPair ? 16763479 : 61695);
            this.emitSparks(midX, midY, 8, 16723638);
            this.rings.push({
              x: midX,
              y: midY,
              r: 6,
              maxR: 48,
              life: 0.28,
              maxLife: 0.28,
              color: this.multiplier >= 2 ? 61695 : 16777215,
              lineWidth: 2.8
            });
            this.spawnProductFlyer(midX, midY);
            this.spawnCue(
              midX,
              midY - 12,
              `+${yieldGain}`,
              this.multiplier >= 2 ? "#00f0ff" : "#39ff9c"
            );
            this.audio.play("spark", 70);
          } else {
            this.ineffectiveCollisions += 1;
            this.rings.push({
              x: midX,
              y: midY,
              r: 4,
              maxR: 22,
              life: 0.2,
              maxLife: 0.2,
              color: 4939650,
              lineWidth: 1.5
            });
            this.audio.play("bounce", 150);
            if (this.cueCooldown <= 0) {
              this.cueCooldown = 1.6;
              this.spawnCue(
                midX,
                midY - 8,
                !hasEnergy ? "LOW E" : "ANGLE",
                "#7f96b8"
              );
            }
          }
        }
      }
      if (toConsume.size > 0) {
        for (const p of toConsume) {
          const idx = this.particles.indexOf(p);
          if (idx !== -1) {
            p.sprite.destroy();
            p.ring?.destroy();
            this.particles.splice(idx, 1);
          }
        }
      }
    }
    stepAttractParticles(dt) {
      const left = this.chamberRect.left;
      const right = this.chamberRect.right;
      const top = this.chamberRect.top;
      const bottom = this.chamberRect.bottom;
      for (const p of this.particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle += p.angVel * dt;
        if (p.x - p.radius < left) {
          p.x = left + p.radius;
          p.vx = Math.abs(p.vx);
        }
        if (p.x + p.radius > right) {
          p.x = right - p.radius;
          p.vx = -Math.abs(p.vx);
        }
        if (p.y - p.radius < top) {
          p.y = top + p.radius;
          p.vy = Math.abs(p.vy);
        }
        if (p.y + p.radius > bottom) {
          p.y = bottom - p.radius;
          p.vy = -Math.abs(p.vy);
        }
        p.sprite.setPosition(p.x, p.y).setRotation(p.angle);
      }
    }
    updateVfx(dt) {
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.94;
        s.vy *= 0.94;
      }
      for (let i = this.deckSparks.length - 1; i >= 0; i--) {
        const s = this.deckSparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          this.deckSparks.splice(i, 1);
          continue;
        }
        s.vy += s.gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life -= dt;
        if (r.life <= 0) {
          this.rings.splice(i, 1);
          continue;
        }
        const prog = 1 - r.life / r.maxLife;
        r.r = import_phaser.default.Math.Linear(6, r.maxR, prog);
      }
      for (let i = this.flyers.length - 1; i >= 0; i--) {
        const f = this.flyers[i];
        f.life -= dt;
        if (f.life <= 0) {
          f.sprite.destroy();
          this.flyers.splice(i, 1);
          continue;
        }
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        const t = f.life / f.maxLife;
        f.sprite.setPosition(f.x, f.y).setAlpha(t).setScale(0.14 * (0.6 + t * 0.6));
      }
      for (let i = this.cues.length - 1; i >= 0; i--) {
        const c = this.cues[i];
        c.life -= dt;
        if (c.life <= 0) {
          c.text.destroy();
          this.cues.splice(i, 1);
          continue;
        }
        c.text.y += c.vy * dt;
        c.text.setAlpha(Math.min(1, c.life / c.maxLife * 1.4));
      }
      for (let i = this.lasers.length - 1; i >= 0; i--) {
        const l = this.lasers[i];
        l.life -= dt;
        if (l.life <= 0) {
          this.lasers.splice(i, 1);
        }
      }
    }
    renderOverlayGraphics() {
      this.frameGfx.clear();
      const r = this.chamberRect;
      let borderColor = 61695;
      let glowAlpha = 0.22;
      if (this.heat >= 75) {
        borderColor = 16724821;
        glowAlpha = 0.35 + Math.sin(this.time.now * 0.018) * 0.18;
      } else if (this.heat >= 52) {
        borderColor = 16755243;
        glowAlpha = 0.28;
      } else if (this.multiplier > 1) {
        borderColor = 65535;
        glowAlpha = 0.42;
      }
      this.frameGfx.fillStyle(330004, 0.52);
      this.frameGfx.fillRoundedRect(r.x, r.y, r.width, r.height, 14);
      this.frameGfx.lineStyle(6, borderColor, glowAlpha);
      this.frameGfx.strokeRoundedRect(r.x, r.y, r.width, r.height, 14);
      this.frameGfx.lineStyle(2, borderColor, 0.9);
      this.frameGfx.strokeRoundedRect(r.x, r.y, r.width, r.height, 14);
      this.fxGfx.clear();
      for (const ring of this.rings) {
        const alpha = Math.max(0, ring.life / ring.maxLife);
        this.fxGfx.lineStyle(ring.lineWidth, ring.color, alpha);
        this.fxGfx.strokeCircle(ring.x, ring.y, ring.r);
      }
      for (const s of this.sparks) {
        const alpha = Math.max(0, s.life / s.maxLife);
        this.fxGfx.fillStyle(s.color, alpha);
        this.fxGfx.fillCircle(s.x, s.y, s.size * (0.5 + alpha * 0.5));
      }
      for (const l of this.lasers) {
        const alpha = Math.max(0, l.life / l.maxLife);
        this.fxGfx.lineStyle(8, 61695, alpha * 0.4);
        this.fxGfx.lineBetween(l.x1, l.y1, l.x2, l.y2);
        this.fxGfx.lineStyle(3, 16777215, alpha);
        this.fxGfx.lineBetween(l.x1, l.y1, l.x2, l.y2);
      }
      this.deckFxGfx.clear();
      for (const s of this.deckSparks) {
        const alpha = Math.max(0, s.life / s.maxLife);
        this.deckFxGfx.fillStyle(s.color, alpha);
        this.deckFxGfx.fillCircle(s.x, s.y, s.size);
        this.deckFxGfx.lineStyle(1.5, 61695, alpha * 0.7);
        this.deckFxGfx.lineBetween(s.x, s.y, s.x - s.vx * 0.04, s.y - s.vy * 0.04);
      }
    }
    triggerExplosion() {
      this.heat = 100;
      const cx = this.chamberRect.centerX;
      const cy = this.chamberRect.centerY;
      this.emitSparks(cx, cy, 85, 16729344);
      this.emitSparks(cx, cy, 55, 16723638);
      this.emitSparks(cx, cy, 40, 16777215);
      this.rings.push({
        x: cx,
        y: cy,
        r: 14,
        maxR: Math.max(this.chamberRect.width, this.chamberRect.height) * 0.65,
        life: 0.65,
        maxLife: 0.65,
        color: 16724821,
        lineWidth: 8
      });
      this.cameras.main.shake(420, 0.018);
      this.audio.play("explosion");
      this.triggerFail("explosion");
    }
    triggerFail(reason) {
      this.screen = "gameover";
      this.failReason = reason;
      this.saveProgress();
      this.emitTelemetry();
    }
    completeRound() {
      const timeBonus = Math.round(this.timeLeft * 3);
      const baseReward = 55 + this.roundIndex * 18;
      this.lastRoundBonus = baseReward + timeBonus;
      this.credits += this.lastRoundBonus;
      this.score += 300 + timeBonus * 10;
      this.audio.play("win");
      this.triggerDeckCyanShower(60);
      if (this.roundIndex + 1 >= ROUNDS.length) {
        this.screen = "victory";
      } else {
        this.screen = "upgrade";
      }
      this.saveProgress();
      this.emitTelemetry();
    }
    saveProgress() {
      let changed = false;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        changed = true;
      }
      if (this.roundIndex + 1 > this.bestRound) {
        this.bestRound = this.roundIndex + 1;
        changed = true;
      }
      if (changed) {
        void persistSave({ bestScore: this.bestScore, bestRound: this.bestRound });
      }
    }
    getTelemetry() {
      const cfg = this.getCurrentRound();
      const solidChunksCount = this.particles.filter((p) => p.kind === "SOLID" && p.solidTier > 1).length;
      const impuritiesCount = this.particles.filter((p) => p.kind === "IMPURITY").length;
      return {
        screen: this.screen,
        round: cfg.round,
        totalRounds: ROUNDS.length,
        roundName: cfg.name,
        yieldCount: this.yieldCount,
        targetYield: cfg.targetYield,
        timeLeft: this.timeLeft,
        durationSec: cfg.durationSec,
        heat: this.heat,
        avgKE: this.getAvgKENormalized(),
        eaThreshold: this.getEffectiveEa(),
        multiplier: this.multiplier,
        multiplierTimeLeft: this.multiplierTimeLeft,
        solidChunksCount,
        impuritiesCount,
        credits: this.credits,
        score: this.score,
        effectiveCollisions: this.effectiveCollisions,
        ineffectiveCollisions: this.ineffectiveCollisions,
        impuritiesZapped: this.impuritiesZapped,
        failReason: this.failReason,
        controls: { ...this.controls },
        upgrades: { ...this.upgrades },
        muted: this.audio ? this.audio.isMuted() : false,
        paused: this.paused,
        lastRoundBonus: this.lastRoundBonus
      };
    }
    setPaused(p) {
      this.paused = p;
      this.emitTelemetry();
    }
    emitTelemetry() {
      bus.emit("telemetry", this.getTelemetry());
    }
  };

  // src/ui/DeckUI.ts
  var DeckUI = class {
    root;
    topBar;
    deckBar;
    overlay;
    // Top bar elements
    roundBadge;
    yieldText;
    yieldFill;
    timerVal;
    heatText;
    heatFill;
    boostBadge;
    creditsVal;
    muteBtn;
    pauseBtn;
    // Deck controls
    tempSlider;
    tempReadout;
    concSlider;
    concReadout;
    catSlider;
    catReadout;
    eaKeFill;
    eaMarker;
    eaStatus;
    crushBtn;
    crushSub;
    zapBtn;
    zapSub;
    lastScreen = null;
    lastPaused = false;
    lastSnap = null;
    isCoarse = false;
    constructor(root) {
      this.root = root;
      this.isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      this.buildDom();
      bus.on("telemetry", this.onTelemetry);
    }
    buildDom() {
      this.root.innerHTML = `
      <div id="hud-top" class="interactive hidden">
        <div class="hud-group">
          <div class="hud-pill">
            <span class="hud-label" id="hud-round-label">ROUND 1/5</span>
            <span class="hud-val cyan" id="hud-round-name">Catalytic Ignition</span>
          </div>
          <div class="meter-wrap">
            <div class="meter-head">
              <span class="hud-label">YIELD</span>
              <span class="hud-val" id="hud-yield-text">0 / 18</span>
            </div>
            <div class="meter-track"><div class="meter-fill yield" id="hud-yield-fill"></div></div>
          </div>
          <div class="hud-pill">
            <span class="hud-label">DEADLINE</span>
            <span class="hud-val amber" id="hud-timer">45.0s</span>
          </div>
          <div class="meter-wrap">
            <div class="meter-head">
              <span class="hud-label">HEAT / PRESSURE</span>
              <span class="hud-val" id="hud-heat-text">14%</span>
            </div>
            <div class="meter-track"><div class="meter-fill heat" id="hud-heat-fill"></div></div>
          </div>
        </div>
        <div class="hud-group">
          <div id="boost-badge">2.0x BOOST</div>
          <div class="hud-pill">
            <span class="hud-label">CREDITS</span>
            <span class="hud-val cyan" id="hud-credits">0 CR</span>
          </div>
          <button class="icon-btn" id="btn-mute" title="Toggle Audio">SFX ON</button>
          <button class="icon-btn" id="btn-pause" title="Pause">II</button>
        </div>
      </div>

      <div id="hud-deck" class="interactive hidden">
        <div class="dial-box">
          <div class="dial-header">
            <span class="dial-title">TEMP</span>
            <span class="dial-readout temp" id="val-temp">480 K</span>
          </div>
          <input type="range" min="0" max="100" value="46" class="deck-slider temp-slider" id="slider-temp" aria-label="Temperature" />
        </div>

        <div class="dial-box">
          <div class="dial-header">
            <span class="dial-title">CONC</span>
            <span class="dial-readout conc" id="val-conc">55%</span>
          </div>
          <input type="range" min="15" max="100" value="55" class="deck-slider conc-slider" id="slider-conc" aria-label="Concentration" />
        </div>

        <div class="dial-box">
          <div class="dial-header">
            <span class="dial-title">CATALYST</span>
            <span class="dial-readout cat" id="val-cat">30%</span>
          </div>
          <input type="range" min="0" max="100" value="30" class="deck-slider" id="slider-cat" aria-label="Catalyst Bed" />
        </div>

        <div class="ea-widget">
          <div class="dial-header">
            <span class="dial-title">ENERGY vs Ea</span>
            <span class="dial-readout" id="val-ea-status">REACTING</span>
          </div>
          <div class="ea-bar-track">
            <div class="ea-ke-fill" id="ea-ke-fill"></div>
            <div class="ea-threshold-marker" id="ea-marker"></div>
          </div>
          <div class="ea-sub">
            <span>AVG KE</span>
            <span>Ea BARRIER</span>
          </div>
        </div>

        <button class="action-btn" id="btn-crush">
          <span>CRUSH</span>
          <span class="btn-sub" id="sub-crush">3 CHUNKS</span>
        </button>

        <button class="action-btn zap-btn" id="btn-zap">
          <span>ZAP</span>
          <span class="btn-sub" id="sub-zap">CLEAR</span>
        </button>
      </div>

      <div id="modal-overlay" class="overlay-screen"></div>
    `;
      this.topBar = this.root.querySelector("#hud-top");
      this.deckBar = this.root.querySelector("#hud-deck");
      this.overlay = this.root.querySelector("#modal-overlay");
      this.roundBadge = this.root.querySelector("#hud-round-name");
      this.yieldText = this.root.querySelector("#hud-yield-text");
      this.yieldFill = this.root.querySelector("#hud-yield-fill");
      this.timerVal = this.root.querySelector("#hud-timer");
      this.heatText = this.root.querySelector("#hud-heat-text");
      this.heatFill = this.root.querySelector("#hud-heat-fill");
      this.boostBadge = this.root.querySelector("#boost-badge");
      this.creditsVal = this.root.querySelector("#hud-credits");
      this.muteBtn = this.root.querySelector("#btn-mute");
      this.pauseBtn = this.root.querySelector("#btn-pause");
      this.tempSlider = this.root.querySelector("#slider-temp");
      this.tempReadout = this.root.querySelector("#val-temp");
      this.concSlider = this.root.querySelector("#slider-conc");
      this.concReadout = this.root.querySelector("#val-conc");
      this.catSlider = this.root.querySelector("#slider-cat");
      this.catReadout = this.root.querySelector("#val-cat");
      this.eaKeFill = this.root.querySelector("#ea-ke-fill");
      this.eaMarker = this.root.querySelector("#ea-marker");
      this.eaStatus = this.root.querySelector("#val-ea-status");
      this.crushBtn = this.root.querySelector("#btn-crush");
      this.crushSub = this.root.querySelector("#sub-crush");
      this.zapBtn = this.root.querySelector("#btn-zap");
      this.zapSub = this.root.querySelector("#sub-zap");
      this.tempSlider.addEventListener("input", () => {
        bus.emit("ui:controls", { temperature: Number(this.tempSlider.value) });
      });
      this.concSlider.addEventListener("input", () => {
        bus.emit("ui:controls", { concentration: Number(this.concSlider.value) });
      });
      this.catSlider.addEventListener("input", () => {
        bus.emit("ui:controls", { catalyst: Number(this.catSlider.value) });
      });
      this.crushBtn.addEventListener("click", () => bus.emit("ui:crush"));
      this.zapBtn.addEventListener("click", () => bus.emit("ui:zap"));
      this.muteBtn.addEventListener("click", () => bus.emit("ui:toggleMute"));
      this.pauseBtn.addEventListener("click", () => bus.emit("ui:togglePause"));
    }
    onTelemetry = (snap) => {
      this.lastSnap = snap;
      const showHud = snap.screen === "playing";
      this.topBar.classList.toggle("hidden", !showHud);
      this.deckBar.classList.toggle("hidden", !showHud);
      const roundLabel = this.root.querySelector("#hud-round-label");
      if (roundLabel) roundLabel.textContent = `ROUND ${snap.round}/${snap.totalRounds}`;
      this.roundBadge.textContent = snap.roundName;
      this.yieldText.textContent = `${snap.yieldCount} / ${snap.targetYield}`;
      const yieldPct = Math.min(100, snap.yieldCount / Math.max(1, snap.targetYield) * 100);
      this.yieldFill.style.width = `${yieldPct.toFixed(1)}%`;
      this.timerVal.textContent = `${snap.timeLeft.toFixed(1)}s`;
      this.timerVal.className = `hud-val ${snap.timeLeft <= 10 ? "danger" : "amber"}`;
      const heatInt = Math.round(snap.heat);
      this.heatText.textContent = `${heatInt}%`;
      this.heatText.className = `hud-val ${heatInt >= 75 ? "danger" : heatInt >= 52 ? "amber" : "cyan"}`;
      this.heatFill.style.width = `${Math.min(100, snap.heat).toFixed(1)}%`;
      if (snap.multiplier > 1) {
        this.boostBadge.classList.add("active");
        this.boostBadge.textContent = `2.0x BOOST ${snap.multiplierTimeLeft.toFixed(1)}s`;
      } else {
        this.boostBadge.classList.remove("active");
      }
      this.creditsVal.textContent = `${snap.credits} CR`;
      this.muteBtn.textContent = snap.muted ? "MUTED" : "AUDIO";
      this.pauseBtn.textContent = snap.paused ? "PLAY" : "II";
      const kelvin = Math.round(200 + snap.controls.temperature * 6);
      this.tempReadout.textContent = `${kelvin} K`;
      if (document.activeElement !== this.tempSlider) {
        this.tempSlider.value = String(Math.round(snap.controls.temperature));
      }
      this.concReadout.textContent = `${Math.round(snap.controls.concentration)}%`;
      if (document.activeElement !== this.concSlider) {
        this.concSlider.value = String(Math.round(snap.controls.concentration));
      }
      this.catReadout.textContent = `${Math.round(snap.controls.catalyst)}%`;
      if (document.activeElement !== this.catSlider) {
        this.catSlider.value = String(Math.round(snap.controls.catalyst));
      }
      this.eaKeFill.style.width = `${Math.min(100, snap.avgKE).toFixed(1)}%`;
      this.eaMarker.style.left = `${Math.min(96, Math.max(4, snap.eaThreshold)).toFixed(1)}%`;
      const overEa = snap.avgKE >= snap.eaThreshold;
      this.eaKeFill.classList.toggle("over", overEa);
      this.eaStatus.textContent = overEa ? "ACTIVE" : "LOW E";
      this.eaStatus.style.color = overEa ? "#39ff9c" : "#ffaa2b";
      this.crushSub.textContent = `${snap.solidChunksCount} CHUNKS`;
      this.zapBtn.classList.toggle("armed", snap.impuritiesCount > 0);
      this.zapSub.textContent = snap.impuritiesCount > 0 ? `${snap.impuritiesCount} ROGUE` : "CLEAR";
      if (snap.screen !== this.lastScreen || snap.paused !== this.lastPaused || snap.screen === "upgrade") {
        this.lastScreen = snap.screen;
        this.lastPaused = snap.paused;
        this.renderOverlay(snap);
      }
    };
    renderOverlay(snap) {
      if (snap.screen === "playing" && !snap.paused) {
        this.overlay.classList.add("hidden");
        return;
      }
      this.overlay.classList.remove("hidden");
      if (snap.screen === "title") {
        const hint = this.isCoarse ? "Drag dials, tap CRUSH, and tap glowing lime impurities directly to zap." : "Adjust dials, press SPACE to crush solids, and click impurities (or press Z) to zap.";
        this.overlay.innerHTML = `
        <div class="deck-modal">
          <div class="title-kicker">Observation Deck \xB7 Particle Kinetics Optimizer</div>
          <h1 class="game-title">Kinetics Lab Rush</h1>
          <p class="subtitle">
            Hit exact production deadlines by tuning <strong>Temperature</strong>,
            <strong>Concentration</strong>, <strong>Surface Area</strong>, and
            <strong>Catalyst Beds</strong> \u2014 without triggering a thermal runaway explosion.
          </p>
          <div class="cue-grid">
            <div class="cue-card c1">
              <h4>1. Energy &amp; Angle</h4>
              <p>Molecules react only when impact speed clears the <strong>Ea</strong> barrier with aligned faces.</p>
            </div>
            <div class="cue-card c2">
              <h4>2. Crush &amp; Catalyze</h4>
              <p>Crush amber solids into powder for surface area. Raise Catalyst Bed to lower <strong>Ea</strong> safely.</p>
            </div>
            <div class="cue-card c3">
              <h4>3. Zap Impurities</h4>
              <p>Clear spiky lime contaminants to trigger a <strong>2.0x Cyan Spark Shower</strong> boost!</p>
            </div>
          </div>
          <button class="primary-cta" id="btn-start-game">Start Lab Shift</button>
          <div class="control-hint">${hint}</div>
        </div>
      `;
        this.overlay.querySelector("#btn-start-game")?.addEventListener("click", () => {
          bus.emit("ui:start");
        });
        return;
      }
      if (snap.screen === "playing" && snap.paused) {
        this.overlay.innerHTML = `
        <div class="deck-modal" style="max-width: 460px;">
          <div class="title-kicker">Chamber Stasis</div>
          <h2 class="game-title" style="font-size: 32px;">Paused</h2>
          <p class="subtitle">Reaction chamber locked in stasis. Adjust your strategy and resume when ready.</p>
          <div class="btn-row">
            <button class="primary-cta" id="btn-resume">Resume</button>
            <button class="secondary-cta" id="btn-restart-round">Retry Round</button>
          </div>
        </div>
      `;
        this.overlay.querySelector("#btn-resume")?.addEventListener("click", () => {
          bus.emit("ui:togglePause");
        });
        this.overlay.querySelector("#btn-restart-round")?.addEventListener("click", () => {
          bus.emit("ui:retry");
        });
        return;
      }
      if (snap.screen === "upgrade") {
        const cardsHtml = UPGRADES.map((u) => {
          const lvl = snap.upgrades[u.id];
          const maxed = lvl >= u.maxLevel;
          const cost = getUpgradeCost(u, lvl);
          const canAfford = !maxed && snap.credits >= cost;
          const pips = Array.from(
            { length: u.maxLevel },
            (_, idx) => `<span class="pip ${idx < lvl ? "filled" : ""}"></span>`
          ).join("");
          return `
          <div class="upgrade-card">
            <div>
              <div class="upgrade-top">
                <span class="upgrade-name">${u.name}</span>
                <div class="pips">${pips}</div>
              </div>
              <p class="upgrade-desc">${u.desc}</p>
            </div>
            <button class="buy-btn" data-upgrade="${u.id}" ${canAfford ? "" : "disabled"}>
              ${maxed ? "MAXED" : `INSTALL \xB7 ${cost} CR`}
            </button>
          </div>
        `;
        }).join("");
        this.overlay.innerHTML = `
        <div class="deck-modal">
          <div class="title-kicker">Round ${snap.round} Complete \xB7 ${snap.roundName}</div>
          <h2 class="game-title" style="font-size: 34px;">Observation Deck Upgrades</h2>
          <div class="summary-strip">
            <div class="summary-stat">
              <div class="hud-label">YIELD HIT</div>
              <div class="hud-val cyan">${snap.yieldCount} UNITS</div>
            </div>
            <div class="summary-stat">
              <div class="hud-label">ROUND BONUS</div>
              <div class="hud-val lime">+${snap.lastRoundBonus} CR</div>
            </div>
            <div class="summary-stat">
              <div class="hud-label">AVAILABLE</div>
              <div class="hud-val amber">${snap.credits} CR</div>
            </div>
          </div>
          <div class="upgrade-grid">${cardsHtml}</div>
          <button class="primary-cta" id="btn-next-round">Launch Round ${snap.round + 1}</button>
        </div>
      `;
        this.overlay.querySelectorAll("[data-upgrade]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const id = btn.dataset.upgrade;
            bus.emit("ui:buy", id);
          });
        });
        this.overlay.querySelector("#btn-next-round")?.addEventListener("click", () => {
          bus.emit("ui:nextRound");
        });
        return;
      }
      if (snap.screen === "gameover") {
        const isExplosion = snap.failReason === "explosion";
        const title = isExplosion ? "Runaway Explosion!" : "Deadline Missed!";
        const desc = isExplosion ? "Chamber heat hit 100% critical pressure! Lower Temperature or boost your Catalyst Bed to react safely at lower heat." : `Produced ${snap.yieldCount} of ${snap.targetYield} units before the deadline. Crush solid chunks and zap impurities for 2.0x bursts!`;
        this.overlay.innerHTML = `
        <div class="deck-modal" style="max-width: 560px; border-color: rgba(255,51,85,0.65);">
          <div class="title-kicker" style="border-color: rgba(255,51,85,0.6); color: #ff8aa0;">
            ${isExplosion ? "CRITICAL OVERPRESSURE" : "PRODUCTION SHORTFALL"}
          </div>
          <h2 class="game-title" style="font-size: 36px;">${title}</h2>
          <p class="subtitle">${desc}</p>
          <div class="summary-strip">
            <div class="summary-stat">
              <div class="hud-label">SCORE</div>
              <div class="hud-val cyan">${snap.score}</div>
            </div>
            <div class="summary-stat">
              <div class="hud-label">EFFECTIVE HITS</div>
              <div class="hud-val lime">${snap.effectiveCollisions}</div>
            </div>
            <div class="summary-stat">
              <div class="hud-label">IMPURITIES ZAPPED</div>
              <div class="hud-val amber">${snap.impuritiesZapped}</div>
            </div>
          </div>
          <div class="btn-row">
            <button class="primary-cta" id="btn-retry-round">Retry Round ${snap.round}</button>
            <button class="secondary-cta" id="btn-new-shift">New Shift</button>
          </div>
        </div>
      `;
        this.overlay.querySelector("#btn-retry-round")?.addEventListener("click", () => {
          bus.emit("ui:retry");
        });
        this.overlay.querySelector("#btn-new-shift")?.addEventListener("click", () => {
          bus.emit("ui:newShift");
        });
        return;
      }
      if (snap.screen === "victory") {
        this.overlay.innerHTML = `
        <div class="deck-modal" style="max-width: 580px;">
          <div class="title-kicker">All 5 Production Deadlines Met</div>
          <h2 class="game-title" style="font-size: 38px;">Master Kinetics Engineer!</h2>
          <p class="subtitle">
            You mastered collision theory, activation energy barriers, surface area optimization, and thermal containment.
          </p>
          <div class="summary-strip">
            <div class="summary-stat">
              <div class="hud-label">FINAL SCORE</div>
              <div class="hud-val cyan">${snap.score}</div>
            </div>
            <div class="summary-stat">
              <div class="hud-label">EFFECTIVE HITS</div>
              <div class="hud-val lime">${snap.effectiveCollisions}</div>
            </div>
            <div class="summary-stat">
              <div class="hud-label">CREDITS LEFT</div>
              <div class="hud-val amber">${snap.credits} CR</div>
            </div>
          </div>
          <button class="primary-cta" id="btn-play-again">Run New Shift</button>
        </div>
      `;
        this.overlay.querySelector("#btn-play-again")?.addEventListener("click", () => {
          bus.emit("ui:newShift");
        });
      }
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
    }
    const uiLayer = document.getElementById("ui-layer");
    if (uiLayer) {
      new DeckUI(uiLayer);
    }
    const chamberScene = new ChamberScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "phaser-mount",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#070a14",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [chamberScene]
    });
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    window.game = {
      get state() {
        const snap = chamberScene.getTelemetry();
        return {
          screen: snap.screen,
          score: snap.score,
          lives: snap.screen === "gameover" ? 0 : 1,
          round: snap.round,
          yieldCount: snap.yieldCount,
          targetYield: snap.targetYield,
          heat: Math.round(snap.heat * 10) / 10,
          timeLeft: Math.round(snap.timeLeft * 10) / 10,
          credits: snap.credits,
          multiplier: snap.multiplier,
          impuritiesCount: snap.impuritiesCount,
          solidChunksCount: snap.solidChunksCount,
          player: {
            temperature: Math.round(snap.controls.temperature),
            concentration: Math.round(snap.controls.concentration),
            catalyst: Math.round(snap.controls.catalyst)
          }
        };
      },
      sim(seconds) {
        chamberScene.stepDeterministic(seconds);
      },
      pause() {
        chamberScene.setPaused(true);
      },
      resume() {
        chamberScene.setPaused(false);
      },
      startGame() {
        chamberScene.startNewShift();
      },
      crushSolids() {
        chamberScene.crushSolids();
      },
      zapImpurity() {
        return chamberScene.zapImpurity();
      },
      setControls(partial) {
        chamberScene.setControls(partial);
      },
      buyUpgrade(id) {
        return chamberScene.buyUpgrade(id);
      },
      nextRound() {
        chamberScene.nextRound();
      },
      retryRound() {
        chamberScene.retryRound();
      }
    };
  }
  void boot();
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWhjc2pXRS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0NoYW1iZXJTY2VuZS50cyIsICIuLi9zcmMvY29uZmlnLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL0F1ZGlvTWFuYWdlci50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zeXN0ZW1zL0V2ZW50QnVzLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvdWkvRGVja1VJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIi8qIVxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgdGhlIGdsb2JhbCBjb250cm9sbGVyLiBBbGwgY29udGFpbmVkIG1ldGhvZHMgYW5kIHByb3BlcnRpZXMgYXBwbHlcbiAgICogdG8gYWxsIHNvdW5kcyB0aGF0IGFyZSBjdXJyZW50bHkgcGxheWluZyBvciB3aWxsIGJlIGluIHRoZSBmdXR1cmUuXG4gICAqL1xuICB2YXIgSG93bGVyR2xvYmFsID0gZnVuY3Rpb24oKSB7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gQ3JlYXRlIGEgZ2xvYmFsIElEIGNvdW50ZXIuXG4gICAgICBzZWxmLl9jb3VudGVyID0gMTAwMDtcblxuICAgICAgLy8gUG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzLlxuICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wgPSBbXTtcbiAgICAgIHNlbGYuaHRtbDVQb29sU2l6ZSA9IDEwO1xuXG4gICAgICAvLyBJbnRlcm5hbCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fY29kZWNzID0ge307XG4gICAgICBzZWxmLl9ob3dscyA9IFtdO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IDE7XG4gICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheXRocm91Z2gnO1xuICAgICAgc2VsZi5fbmF2aWdhdG9yID0gKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5uYXZpZ2F0b3IpID8gd2luZG93Lm5hdmlnYXRvciA6IG51bGw7XG5cbiAgICAgIC8vIFB1YmxpYyBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5tYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIHNlbGYubm9BdWRpbyA9IGZhbHNlO1xuICAgICAgc2VsZi51c2luZ1dlYkF1ZGlvID0gdHJ1ZTtcbiAgICAgIHNlbGYuYXV0b1N1c3BlbmQgPSB0cnVlO1xuICAgICAgc2VsZi5jdHggPSBudWxsO1xuXG4gICAgICAvLyBTZXQgdG8gZmFsc2UgdG8gZGlzYWJsZSB0aGUgYXV0byBhdWRpbyB1bmxvY2tlci5cbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IHRydWU7XG5cbiAgICAgIC8vIFNldHVwIHRoZSB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAgc2VsZi5fc2V0dXAoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGdsb2JhbCB2b2x1bWUgZm9yIGFsbCBzb3VuZHMuXG4gICAgICogQHBhcmFtICB7RmxvYXR9IHZvbCBWb2x1bWUgZnJvbSAwLjAgdG8gMS4wLlxuICAgICAqIEByZXR1cm4ge0hvd2xlci9GbG9hdH0gICAgIFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKHZvbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZvbCA9IHBhcnNlRmxvYXQodm9sKTtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgLy8gRG9uJ3QgdXBkYXRlIGFueSBvZiB0aGUgbm9kZXMgaWYgd2UgYXJlIG11dGVkLlxuICAgICAgICBpZiAoc2VsZi5fbXV0ZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdXNpbmcgV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gYWRqdXN0IHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW5kIGNoYW5nZSB2b2x1bWUgZm9yIGFsbCBIVE1MNSBhdWRpbyBub2Rlcy5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGFuZ2UgdGhlIHZvbHVtZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogdm9sO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBtdXRpbmcgYW5kIHVubXV0aW5nIGdsb2JhbGx5LlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIElzIG11dGVkIG9yIG5vdC5cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgIC8vIFdpdGggV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gbXV0ZSB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNlbGYuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgbXV0ZSBhbGwgSFRNTDUgQXVkaW8gbm9kZXMuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBtYXJrIHRoZSBhdWRpbyBub2RlIGFzIG11dGVkLlxuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gKG11dGVkKSA/IHRydWUgOiBzb3VuZC5fbXV0ZWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgc3RvcHBpbmcgYWxsIHNvdW5kcyBnbG9iYWxseS5cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHN0b3AgdGhlbS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS5zdG9wKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgYWxsIGN1cnJlbnRseSBsb2FkZWQgSG93bCBvYmplY3RzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHRvIG1ha2Ugc3VyZSBpdCBpcyBmdWxseSByZXNldC5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8gJiYgc2VsZi5jdHggJiYgdHlwZW9mIHNlbGYuY3R4LmNsb3NlICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5jbG9zZSgpO1xuICAgICAgICBzZWxmLmN0eCA9IG51bGw7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgY29kZWMgc3VwcG9ydCBvZiBzcGVjaWZpYyBleHRlbnNpb24uXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBleHQgQXVkaW8gZmlsZSBleHRlbnRpb24uXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn1cbiAgICAgKi9cbiAgICBjb2RlY3M6IGZ1bmN0aW9uKGV4dCkge1xuICAgICAgcmV0dXJuICh0aGlzIHx8IEhvd2xlcikuX2NvZGVjc1tleHQucmVwbGFjZSgvXngtLywgJycpXTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0dXAgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIEtlZXBzIHRyYWNrIG9mIHRoZSBzdXNwZW5kL3Jlc3VtZSBzdGF0ZSBvZiB0aGUgQXVkaW9Db250ZXh0LlxuICAgICAgc2VsZi5zdGF0ZSA9IHNlbGYuY3R4ID8gc2VsZi5jdHguc3RhdGUgfHwgJ3N1c3BlbmRlZCcgOiAnc3VzcGVuZGVkJztcblxuICAgICAgLy8gQXV0b21hdGljYWxseSBiZWdpbiB0aGUgMzAtc2Vjb25kIHN1c3BlbmQgcHJvY2Vzc1xuICAgICAgc2VsZi5fYXV0b1N1c3BlbmQoKTtcblxuICAgICAgLy8gQ2hlY2sgaWYgYXVkaW8gaXMgYXZhaWxhYmxlLlxuICAgICAgaWYgKCFzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgLy8gTm8gYXVkaW8gaXMgYXZhaWxhYmxlIG9uIHRoaXMgc3lzdGVtIGlmIG5vQXVkaW8gaXMgc2V0IHRvIHRydWUuXG4gICAgICAgIGlmICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZSBjYW5wbGF5dGhyb3VnaCBldmVudCBpcyBhdmFpbGFibGUuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHRlc3Qub25jYW5wbGF5dGhyb3VnaCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXknO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2goZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUZXN0IHRvIG1ha2Ugc3VyZSBhdWRpbyBpc24ndCBkaXNhYmxlZCBpbiBJbnRlcm5ldCBFeHBsb3Jlci5cbiAgICAgIHRyeSB7XG4gICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG4gICAgICAgIGlmICh0ZXN0Lm11dGVkKSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZSkge31cblxuICAgICAgLy8gQ2hlY2sgZm9yIHN1cHBvcnRlZCBjb2RlY3MuXG4gICAgICBpZiAoIXNlbGYubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9zZXR1cENvZGVjcygpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGJyb3dzZXIgc3VwcG9ydCBmb3IgdmFyaW91cyBjb2RlY3MgYW5kIGNhY2hlIHRoZSByZXN1bHRzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXBDb2RlY3M6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZhciBhdWRpb1Rlc3QgPSBudWxsO1xuXG4gICAgICAvLyBNdXN0IHdyYXAgaW4gYSB0cnkvY2F0Y2ggYmVjYXVzZSBJRTExIGluIHNlcnZlciBtb2RlIHRocm93cyBhbiBlcnJvci5cbiAgICAgIHRyeSB7XG4gICAgICAgIGF1ZGlvVGVzdCA9ICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSA/IG5ldyBBdWRpbygpIDogbnVsbDtcbiAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKCFhdWRpb1Rlc3QgfHwgdHlwZW9mIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgdmFyIG1wZWdUZXN0ID0gYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcGVnOycpLnJlcGxhY2UoL15ubyQvLCAnJyk7XG5cbiAgICAgIC8vIE9wZXJhIHZlcnNpb24gPDMzIGhhcyBtaXhlZCBNUDMgc3VwcG9ydCwgc28gd2UgbmVlZCB0byBjaGVjayBmb3IgYW5kIGJsb2NrIGl0LlxuICAgICAgdmFyIHVhID0gc2VsZi5fbmF2aWdhdG9yID8gc2VsZi5fbmF2aWdhdG9yLnVzZXJBZ2VudCA6ICcnO1xuICAgICAgdmFyIGNoZWNrT3BlcmEgPSB1YS5tYXRjaCgvT1BSXFwvKFxcZCspL2cpO1xuICAgICAgdmFyIGlzT2xkT3BlcmEgPSAoY2hlY2tPcGVyYSAmJiBwYXJzZUludChjaGVja09wZXJhWzBdLnNwbGl0KCcvJylbMV0sIDEwKSA8IDMzKTtcbiAgICAgIHZhciBjaGVja1NhZmFyaSA9IHVhLmluZGV4T2YoJ1NhZmFyaScpICE9PSAtMSAmJiB1YS5pbmRleE9mKCdDaHJvbWUnKSA9PT0gLTE7XG4gICAgICB2YXIgc2FmYXJpVmVyc2lvbiA9IHVhLm1hdGNoKC9WZXJzaW9uXFwvKC4qPykgLyk7XG4gICAgICB2YXIgaXNPbGRTYWZhcmkgPSAoY2hlY2tTYWZhcmkgJiYgc2FmYXJpVmVyc2lvbiAmJiBwYXJzZUludChzYWZhcmlWZXJzaW9uWzFdLCAxMCkgPCAxNSk7XG5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHtcbiAgICAgICAgbXAzOiAhISghaXNPbGRPcGVyYSAmJiAobXBlZ1Rlc3QgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDM7JykucmVwbGFjZSgvXm5vJC8sICcnKSkpLFxuICAgICAgICBtcGVnOiAhIW1wZWdUZXN0LFxuICAgICAgICBvcHVzOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJvcHVzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2c6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dhOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdhdjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXY7IGNvZGVjcz1cIjFcIicpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGFhYzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBjYWY6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWNhZjsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGE6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbXA0OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3ZWJhOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICB3ZWJtOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICBkb2xieTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsgY29kZWNzPVwiZWMtM1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgZmxhYzogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWZsYWM7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9mbGFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpXG4gICAgICB9O1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU29tZSBicm93c2Vycy9kZXZpY2VzIHdpbGwgb25seSBhbGxvdyBhdWRpbyB0byBiZSBwbGF5ZWQgYWZ0ZXIgYSB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIEF0dGVtcHQgdG8gYXV0b21hdGljYWxseSB1bmxvY2sgYXVkaW8gb24gdGhlIGZpcnN0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQ29uY2VwdCBmcm9tOiBodHRwOi8vcGF1bGJha2F1cy5jb20vdHV0b3JpYWxzL2h0bWw1L3dlYi1hdWRpby1vbi1pb3MvXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF91bmxvY2tBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBPbmx5IHJ1biB0aGlzIGlmIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQgYW5kIGl0IGhhc24ndCBhbHJlYWR5IGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoc2VsZi5fYXVkaW9VbmxvY2tlZCB8fCAhc2VsZi5jdHgpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gZmFsc2U7XG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU29tZSBtb2JpbGUgZGV2aWNlcy9wbGF0Zm9ybXMgaGF2ZSBkaXN0b3J0aW9uIGlzc3VlcyB3aGVuIG9wZW5pbmcvY2xvc2luZyB0YWJzIGFuZC9vciB3ZWIgdmlld3MuXG4gICAgICAvLyBCdWdzIGluIHRoZSBicm93c2VyIChlc3BlY2lhbGx5IE1vYmlsZSBTYWZhcmkpIGNhbiBjYXVzZSB0aGUgc2FtcGxlUmF0ZSB0byBjaGFuZ2UgZnJvbSA0NDEwMCB0byA0ODAwMC5cbiAgICAgIC8vIEJ5IGNhbGxpbmcgSG93bGVyLnVubG9hZCgpLCB3ZSBjcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHdpdGggdGhlIGNvcnJlY3Qgc2FtcGxlUmF0ZS5cbiAgICAgIGlmICghc2VsZi5fbW9iaWxlVW5sb2FkZWQgJiYgc2VsZi5jdHguc2FtcGxlUmF0ZSAhPT0gNDQxMDApIHtcbiAgICAgICAgc2VsZi5fbW9iaWxlVW5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTY3JhdGNoIGJ1ZmZlciBmb3IgZW5hYmxpbmcgaU9TIHRvIGRpc3Bvc2Ugb2Ygd2ViIGF1ZGlvIGJ1ZmZlcnMgY29ycmVjdGx5LCBhcyBwZXI6XG4gICAgICAvLyBodHRwOi8vc3RhY2tvdmVyZmxvdy5jb20vcXVlc3Rpb25zLzI0MTE5Njg0XG4gICAgICBzZWxmLl9zY3JhdGNoQnVmZmVyID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyKDEsIDEsIDIyMDUwKTtcblxuICAgICAgLy8gQ2FsbCB0aGlzIG1ldGhvZCBvbiB0b3VjaCBzdGFydCB0byBjcmVhdGUgYW5kIHBsYXkgYSBidWZmZXIsXG4gICAgICAvLyB0aGVuIGNoZWNrIGlmIHRoZSBhdWRpbyBhY3R1YWxseSBwbGF5ZWQgdG8gZGV0ZXJtaW5lIGlmXG4gICAgICAvLyBhdWRpbyBoYXMgbm93IGJlZW4gdW5sb2NrZWQgb24gaU9TLCBBbmRyb2lkLCBldGMuXG4gICAgICB2YXIgdW5sb2NrID0gZnVuY3Rpb24oZSkge1xuICAgICAgICAvLyBDcmVhdGUgYSBwb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMgdGhhdCBjYW5cbiAgICAgICAgLy8gYmUgdXNlZCBmb3IgcGxheWluZyBzb3VuZHMgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLiBIVE1MNVxuICAgICAgICAvLyBBdWRpbyBvYmplY3RzIG11c3QgYmUgaW5kaXZpZHVhbGx5IHVubG9ja2VkLCBhcyBvcHBvc2VkXG4gICAgICAgIC8vIHRvIHRoZSBXZWJBdWRpbyBBUEkgd2hpY2ggb25seSBuZWVkcyBhIHNpbmdsZSBhY3RpdmF0aW9uLlxuICAgICAgICAvLyBUaGlzIG11c3Qgb2NjdXIgYmVmb3JlIFdlYkF1ZGlvIHNldHVwIG9yIHRoZSBzb3VyY2Uub25lbmRlZFxuICAgICAgICAvLyBldmVudCB3aWxsIG5vdCBmaXJlLlxuICAgICAgICB3aGlsZSAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoIDwgc2VsZi5odG1sNVBvb2xTaXplKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBhdWRpb05vZGUgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gTWFyayB0aGlzIEF1ZGlvIG9iamVjdCBhcyB1bmxvY2tlZCB0byBlbnN1cmUgaXQgY2FuIGdldCByZXR1cm5lZFxuICAgICAgICAgICAgLy8gdG8gdGhlIHVubG9ja2VkIHBvb2wgd2hlbiByZWxlYXNlZC5cbiAgICAgICAgICAgIGF1ZGlvTm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgICAvLyBBZGQgdGhlIGF1ZGlvIG5vZGUgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgICBzZWxmLl9yZWxlYXNlSHRtbDVBdWRpbyhhdWRpb05vZGUpO1xuICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW55IGFzc2lnbmVkIGF1ZGlvIG5vZGVzIGFuZCB1bmxvY2sgdGhlbS5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCB1bmxvY2sgdGhlIGF1ZGlvIG5vZGVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5fdW5sb2NrZWQpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmxvYWQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpeCBBbmRyb2lkIGNhbiBub3QgcGxheSBpbiBzdXNwZW5kIHN0YXRlLlxuICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGFuIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgdmFyIHNvdXJjZSA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gc2VsZi5fc2NyYXRjaEJ1ZmZlcjtcbiAgICAgICAgc291cmNlLmNvbm5lY3Qoc2VsZi5jdHguZGVzdGluYXRpb24pO1xuXG4gICAgICAgIC8vIFBsYXkgdGhlIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgaWYgKHR5cGVvZiBzb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc291cmNlLm5vdGVPbigwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzb3VyY2Uuc3RhcnQoMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDYWxsaW5nIHJlc3VtZSgpIG9uIGEgc3RhY2sgaW5pdGlhdGVkIGJ5IHVzZXIgZ2VzdHVyZSBpcyB3aGF0IGFjdHVhbGx5IHVubG9ja3MgdGhlIGF1ZGlvIG9uIEFuZHJvaWQgQ2hyb21lID49IDU1LlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0dXAgYSB0aW1lb3V0IHRvIGNoZWNrIHRoYXQgd2UgYXJlIHVubG9ja2VkIG9uIHRoZSBuZXh0IGV2ZW50IGxvb3AuXG4gICAgICAgIHNvdXJjZS5vbmVuZGVkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc291cmNlLmRpc2Nvbm5lY3QoMCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHVubG9ja2VkIHN0YXRlIGFuZCBwcmV2ZW50IHRoaXMgY2hlY2sgZnJvbSBoYXBwZW5pbmcgYWdhaW4uXG4gICAgICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgdGhlIHRvdWNoIHN0YXJ0IGxpc3RlbmVyLlxuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgICAgICAvLyBMZXQgYWxsIHNvdW5kcyBrbm93IHRoYXQgYXVkaW8gaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgndW5sb2NrJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYSB0b3VjaCBzdGFydCBsaXN0ZW5lciB0byBhdHRlbXB0IGFuIHVubG9jayBpbi5cbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYW4gdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuIElmIG5vbmUgYXJlIGxlZnQsXG4gICAgICogcmV0dXJuIGEgbmV3IEF1ZGlvIG9iamVjdCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAqIEByZXR1cm4ge0F1ZGlvfSBIVE1MNSBBdWRpbyBvYmplY3QuXG4gICAgICovXG4gICAgX29idGFpbkh0bWw1QXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gUmV0dXJuIHRoZSBuZXh0IG9iamVjdCBmcm9tIHRoZSBwb29sIGlmIG9uZSBleGlzdHMuXG4gICAgICBpZiAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wb3AoKTtcbiAgICAgIH1cblxuICAgICAgLy8uQ2hlY2sgaWYgdGhlIGF1ZGlvIGlzIGxvY2tlZCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAgdmFyIHRlc3RQbGF5ID0gbmV3IEF1ZGlvKCkucGxheSgpO1xuICAgICAgaWYgKHRlc3RQbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAodGVzdFBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiB0ZXN0UGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICB0ZXN0UGxheS5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ0hUTUw1IEF1ZGlvIHBvb2wgZXhoYXVzdGVkLCByZXR1cm5pbmcgcG90ZW50aWFsbHkgbG9ja2VkIGF1ZGlvIG9iamVjdC4nKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBuZXcgQXVkaW8oKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGFjdGl2YXRlZCBIVE1MNSBBdWRpbyBvYmplY3QgdG8gdGhlIHBvb2wuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9yZWxlYXNlSHRtbDVBdWRpbzogZnVuY3Rpb24oYXVkaW8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIERvbid0IGFkZCBhdWRpbyB0byB0aGUgcG9vbCBpZiB3ZSBkb24ndCBrbm93IGlmIGl0IGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKGF1ZGlvLl91bmxvY2tlZCkge1xuICAgICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wdXNoKGF1ZGlvKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgc3VzcGVuZCB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCBhZnRlciBubyBzb3VuZCBoYXMgcGxheWVkIGZvciAzMCBzZWNvbmRzLlxuICAgICAqIFRoaXMgc2F2ZXMgcHJvY2Vzc2luZy9lbmVyZ3kgYW5kIGZpeGVzIHZhcmlvdXMgYnJvd3Nlci1zcGVjaWZpYyBidWdzIHdpdGggYXVkaW8gZ2V0dGluZyBzdHVjay5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9TdXNwZW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kIHx8ICFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHguc3VzcGVuZCA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgYW55IHNvdW5kcyBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPHNlbGYuX2hvd2xzW2ldLl9zb3VuZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3NvdW5kc1tqXS5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBzb3VuZCBoYXMgcGxheWVkIGFmdGVyIDMwIHNlY29uZHMsIHN1c3BlbmQgdGhlIGNvbnRleHQuXG4gICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRpbmcnO1xuXG4gICAgICAgIC8vIEhhbmRsZSB1cGRhdGluZyB0aGUgc3RhdGUgb2YgdGhlIGF1ZGlvIGNvbnRleHQgYWZ0ZXIgc3VzcGVuZGluZy5cbiAgICAgICAgdmFyIGhhbmRsZVN1c3BlbnNpb24gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRlZCc7XG5cbiAgICAgICAgICBpZiAoc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kKSB7XG4gICAgICAgICAgICBkZWxldGUgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kO1xuICAgICAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBFaXRoZXIgdGhlIHN0YXRlIGdldHMgc3VzcGVuZGVkIG9yIGl0IGlzIGludGVycnVwdGVkLlxuICAgICAgICAvLyBFaXRoZXIgd2F5LCB3ZSBuZWVkIHRvIHVwZGF0ZSB0aGUgc3RhdGUgdG8gc3VzcGVuZGVkLlxuICAgICAgICBzZWxmLmN0eC5zdXNwZW5kKCkudGhlbihoYW5kbGVTdXNwZW5zaW9uLCBoYW5kbGVTdXNwZW5zaW9uKTtcbiAgICAgIH0sIDMwMDAwKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgcmVzdW1lIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IHdoZW4gYSBuZXcgc291bmQgaXMgcGxheWVkLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1Jlc3VtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJyAmJiBzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8IHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSA9PT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKS50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAncnVubmluZyc7XG5cbiAgICAgICAgICAvLyBFbWl0IHRvIGFsbCBIb3dscyB0aGF0IHRoZSBhdWRpbyBoYXMgcmVzdW1lZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCdyZXN1bWUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kaW5nJykge1xuICAgICAgICBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG4gIH07XG5cbiAgLy8gU2V0dXAgdGhlIGdsb2JhbCBhdWRpbyBjb250cm9sbGVyLlxuICB2YXIgSG93bGVyID0gbmV3IEhvd2xlckdsb2JhbCgpO1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYW4gYXVkaW8gZ3JvdXAgY29udHJvbGxlci5cbiAgICogQHBhcmFtIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAqL1xuICB2YXIgSG93bCA9IGZ1bmN0aW9uKG8pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBUaHJvdyBhbiBlcnJvciBpZiBubyBzb3VyY2UgaXMgcHJvdmlkZWQuXG4gICAgaWYgKCFvLnNyYyB8fCBvLnNyYy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0FuIGFycmF5IG9mIHNvdXJjZSBmaWxlcyBtdXN0IGJlIHBhc3NlZCB3aXRoIGFueSBuZXcgSG93bC4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzZWxmLmluaXQobyk7XG4gIH07XG4gIEhvd2wucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgSG93bCBncm91cCBvYmplY3QuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fYXV0b3BsYXkgPSBvLmF1dG9wbGF5IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fZm9ybWF0ID0gKHR5cGVvZiBvLmZvcm1hdCAhPT0gJ3N0cmluZycpID8gby5mb3JtYXQgOiBbby5mb3JtYXRdO1xuICAgICAgc2VsZi5faHRtbDUgPSBvLmh0bWw1IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBvLm11dGUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9sb29wID0gby5sb29wIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fcG9vbCA9IG8ucG9vbCB8fCA1O1xuICAgICAgc2VsZi5fcHJlbG9hZCA9ICh0eXBlb2Ygby5wcmVsb2FkID09PSAnYm9vbGVhbicgfHwgby5wcmVsb2FkID09PSAnbWV0YWRhdGEnKSA/IG8ucHJlbG9hZCA6IHRydWU7XG4gICAgICBzZWxmLl9yYXRlID0gby5yYXRlIHx8IDE7XG4gICAgICBzZWxmLl9zcHJpdGUgPSBvLnNwcml0ZSB8fCB7fTtcbiAgICAgIHNlbGYuX3NyYyA9ICh0eXBlb2Ygby5zcmMgIT09ICdzdHJpbmcnKSA/IG8uc3JjIDogW28uc3JjXTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IG8udm9sdW1lICE9PSB1bmRlZmluZWQgPyBvLnZvbHVtZSA6IDE7XG4gICAgICBzZWxmLl94aHIgPSB7XG4gICAgICAgIG1ldGhvZDogby54aHIgJiYgby54aHIubWV0aG9kID8gby54aHIubWV0aG9kIDogJ0dFVCcsXG4gICAgICAgIGhlYWRlcnM6IG8ueGhyICYmIG8ueGhyLmhlYWRlcnMgPyBvLnhoci5oZWFkZXJzIDogbnVsbCxcbiAgICAgICAgd2l0aENyZWRlbnRpYWxzOiBvLnhociAmJiBvLnhoci53aXRoQ3JlZGVudGlhbHMgPyBvLnhoci53aXRoQ3JlZGVudGlhbHMgOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGFsbCBvdGhlciBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IDA7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYuX2VuZFRpbWVycyA9IHt9O1xuICAgICAgc2VsZi5fcXVldWUgPSBbXTtcbiAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uZW5kID0gby5vbmVuZCA/IFt7Zm46IG8ub25lbmR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25mYWRlID0gby5vbmZhZGUgPyBbe2ZuOiBvLm9uZmFkZX1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWQgPSBvLm9ubG9hZCA/IFt7Zm46IG8ub25sb2FkfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZGVycm9yID0gby5vbmxvYWRlcnJvciA/IFt7Zm46IG8ub25sb2FkZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ZXJyb3IgPSBvLm9ucGxheWVycm9yID8gW3tmbjogby5vbnBsYXllcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBhdXNlID0gby5vbnBhdXNlID8gW3tmbjogby5vbnBhdXNlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheSA9IG8ub25wbGF5ID8gW3tmbjogby5vbnBsYXl9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zdG9wID0gby5vbnN0b3AgPyBbe2ZuOiBvLm9uc3RvcH1dIDogW107XG4gICAgICBzZWxmLl9vbm11dGUgPSBvLm9ubXV0ZSA/IFt7Zm46IG8ub25tdXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udm9sdW1lID0gby5vbnZvbHVtZSA/IFt7Zm46IG8ub252b2x1bWV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yYXRlID0gby5vbnJhdGUgPyBbe2ZuOiBvLm9ucmF0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnNlZWsgPSBvLm9uc2VlayA/IFt7Zm46IG8ub25zZWVrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udW5sb2NrID0gby5vbnVubG9jayA/IFt7Zm46IG8ub251bmxvY2t9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yZXN1bWUgPSBbXTtcblxuICAgICAgLy8gV2ViIEF1ZGlvIG9yIEhUTUw1IEF1ZGlvP1xuICAgICAgc2VsZi5fd2ViQXVkaW8gPSBIb3dsZXIudXNpbmdXZWJBdWRpbyAmJiAhc2VsZi5faHRtbDU7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgdHJ5IHRvIGVuYWJsZSBhdWRpby5cbiAgICAgIGlmICh0eXBlb2YgSG93bGVyLmN0eCAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eCAmJiBIb3dsZXIuYXV0b1VubG9jaykge1xuICAgICAgICBIb3dsZXIuX3VubG9ja0F1ZGlvKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEtlZXAgdHJhY2sgb2YgdGhpcyBIb3dsIGdyb3VwIGluIHRoZSBnbG9iYWwgY29udHJvbGxlci5cbiAgICAgIEhvd2xlci5faG93bHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gSWYgdGhleSBzZWxlY3RlZCBhdXRvcGxheSwgYWRkIGEgcGxheSBldmVudCB0byB0aGUgbG9hZCBxdWV1ZS5cbiAgICAgIGlmIChzZWxmLl9hdXRvcGxheSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VyY2UgZmlsZSB1bmxlc3Mgb3RoZXJ3aXNlIHNwZWNpZmllZC5cbiAgICAgIGlmIChzZWxmLl9wcmVsb2FkICYmIHNlbGYuX3ByZWxvYWQgIT09ICdub25lJykge1xuICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIGF1ZGlvIGZpbGUuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHVybCA9IG51bGw7XG5cbiAgICAgIC8vIElmIG5vIGF1ZGlvIGlzIGF2YWlsYWJsZSwgcXVpdCBpbW1lZGlhdGVseS5cbiAgICAgIGlmIChIb3dsZXIubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gYXVkaW8gc3VwcG9ydC4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgb3VyIHNvdXJjZSBpcyBpbiBhbiBhcnJheS5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5fc3JjID09PSAnc3RyaW5nJykge1xuICAgICAgICBzZWxmLl9zcmMgPSBbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIHRoZSBzb3VyY2VzIGFuZCBwaWNrIHRoZSBmaXJzdCBvbmUgdGhhdCBpcyBjb21wYXRpYmxlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NyYy5sZW5ndGg7IGkrKykge1xuICAgICAgICB2YXIgZXh0LCBzdHI7XG5cbiAgICAgICAgaWYgKHNlbGYuX2Zvcm1hdCAmJiBzZWxmLl9mb3JtYXRbaV0pIHtcbiAgICAgICAgICAvLyBJZiBhbiBleHRlbnNpb24gd2FzIHNwZWNpZmllZCwgdXNlIHRoYXQgaW5zdGVhZC5cbiAgICAgICAgICBleHQgPSBzZWxmLl9mb3JtYXRbaV07XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VyY2UgaXMgYSBzdHJpbmcuXG4gICAgICAgICAgc3RyID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGlmICh0eXBlb2Ygc3RyICE9PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vbi1zdHJpbmcgZm91bmQgaW4gc2VsZWN0ZWQgYXVkaW8gc291cmNlcyAtIGlnbm9yaW5nLicpO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gRXh0cmFjdCB0aGUgZmlsZSBleHRlbnNpb24gZnJvbSB0aGUgVVJMIG9yIGJhc2U2NCBkYXRhIFVSSS5cbiAgICAgICAgICBleHQgPSAvXmRhdGE6YXVkaW9cXC8oW147LF0rKTsvaS5leGVjKHN0cik7XG4gICAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IC9cXC4oW14uXSspJC8uZXhlYyhzdHIuc3BsaXQoJz8nLCAxKVswXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGV4dCkge1xuICAgICAgICAgICAgZXh0ID0gZXh0WzFdLnRvTG93ZXJDYXNlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9nIGEgd2FybmluZyBpZiBubyBleHRlbnNpb24gd2FzIGZvdW5kLlxuICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignTm8gZmlsZSBleHRlbnNpb24gd2FzIGZvdW5kLiBDb25zaWRlciB1c2luZyB0aGUgXCJmb3JtYXRcIiBwcm9wZXJ0eSBvciBzcGVjaWZ5IGFuIGV4dGVuc2lvbi4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoaXMgZXh0ZW5zaW9uIGlzIGF2YWlsYWJsZS5cbiAgICAgICAgaWYgKGV4dCAmJiBIb3dsZXIuY29kZWNzKGV4dCkpIHtcbiAgICAgICAgICB1cmwgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF1cmwpIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGNvZGVjIHN1cHBvcnQgZm9yIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fc3JjID0gdXJsO1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgIC8vIElmIHRoZSBob3N0aW5nIHBhZ2UgaXMgSFRUUFMgYW5kIHRoZSBzb3VyY2UgaXNuJ3QsXG4gICAgICAvLyBkcm9wIGRvd24gdG8gSFRNTDUgQXVkaW8gdG8gYXZvaWQgTWl4ZWQgQ29udGVudCBlcnJvcnMuXG4gICAgICBpZiAod2luZG93LmxvY2F0aW9uLnByb3RvY29sID09PSAnaHR0cHM6JyAmJiB1cmwuc2xpY2UoMCwgNSkgPT09ICdodHRwOicpIHtcbiAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgc291bmQgb2JqZWN0IGFuZCBhZGQgaXQgdG8gdGhlIHBvb2wuXG4gICAgICBuZXcgU291bmQoc2VsZik7XG5cbiAgICAgIC8vIExvYWQgYW5kIGRlY29kZSB0aGUgYXVkaW8gZGF0YSBmb3IgcGxheWJhY2suXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgbG9hZEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBsYXkgYSBzb3VuZCBvciByZXN1bWUgcHJldmlvdXMgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7U3RyaW5nL051bWJlcn0gc3ByaXRlICAgU3ByaXRlIG5hbWUgZm9yIHNwcml0ZSBwbGF5YmFjayBvciBzb3VuZCBpZCB0byBjb250aW51ZSBwcmV2aW91cy5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gICAgICAgICAgU291bmQgSUQuXG4gICAgICovXG4gICAgcGxheTogZnVuY3Rpb24oc3ByaXRlLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlkID0gbnVsbDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGlmIGEgc3ByaXRlLCBzb3VuZCBpZCBvciBub3RoaW5nIHdhcyBwYXNzZWRcbiAgICAgIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IHNwcml0ZTtcbiAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3N0cmluZycgJiYgc2VsZi5fc3RhdGUgPT09ICdsb2FkZWQnICYmICFzZWxmLl9zcHJpdGVbc3ByaXRlXSkge1xuICAgICAgICAvLyBJZiB0aGUgcGFzc2VkIHNwcml0ZSBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gVXNlIHRoZSBkZWZhdWx0IHNvdW5kIHNwcml0ZSAocGxheXMgdGhlIGZ1bGwgYXVkaW8gbGVuZ3RoKS5cbiAgICAgICAgc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBzaW5nbGUgcGF1c2VkIHNvdW5kIHRoYXQgaXNuJ3QgZW5kZWQuXG4gICAgICAgIC8vIElmIHRoZXJlIGlzLCBwbGF5IHRoYXQgc291bmQuIElmIG5vdCwgY29udGludWUgYXMgdXN1YWwuXG4gICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICB2YXIgbnVtID0gMDtcbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9wYXVzZWQgJiYgIXNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAgICAgbnVtKys7XG4gICAgICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzW2ldLl9pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAobnVtID09PSAxKSB7XG4gICAgICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZCA9IG51bGw7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc2VsZWN0ZWQgbm9kZSwgb3IgZ2V0IG9uZSBmcm9tIHRoZSBwb29sLlxuICAgICAgdmFyIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5faW5hY3RpdmVTb3VuZCgpO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgIGlmICghc291bmQpIHtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdCB0aGUgc3ByaXRlIGRlZmluaXRpb24uXG4gICAgICBpZiAoaWQgJiYgIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlIHx8ICdfX2RlZmF1bHQnO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgd2UgbXVzdCB3YWl0IHRvIGdldCB0aGUgYXVkaW8ncyBkdXJhdGlvbi5cbiAgICAgIC8vIFdlIGFsc28gbmVlZCB0byB3YWl0IHRvIG1ha2Ugc3VyZSB3ZSBkb24ndCBydW4gaW50byByYWNlIGNvbmRpdGlvbnMgd2l0aFxuICAgICAgLy8gdGhlIG9yZGVyIG9mIGZ1bmN0aW9uIGNhbGxzLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICAvLyBTZXQgdGhlIHNwcml0ZSB2YWx1ZSBvbiB0aGlzIHNvdW5kLlxuICAgICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAgIC8vIE1hcmsgdGhpcyBzb3VuZCBhcyBub3QgZW5kZWQgaW4gY2FzZSBhbm90aGVyIHNvdW5kIGlzIHBsYXllZCBiZWZvcmUgdGhpcyBvbmUgbG9hZHMuXG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEFkZCB0aGUgc291bmQgdG8gdGhlIHF1ZXVlIHRvIGJlIHBsYXllZCBvbiBsb2FkLlxuICAgICAgICB2YXIgc291bmRJZCA9IHNvdW5kLl9pZDtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KHNvdW5kSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kSWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIERvbid0IHBsYXkgdGhlIHNvdW5kIGlmIGFuIGlkIHdhcyBwYXNzZWQgYW5kIGl0IGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgIGlmIChpZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAvLyBUcmlnZ2VyIHRoZSBwbGF5IGV2ZW50LCBpbiBvcmRlciB0byBrZWVwIGl0ZXJhdGluZyB0aHJvdWdoIHF1ZXVlLlxuICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCdwbGF5Jyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIEF1ZGlvQ29udGV4dCBpc24ndCBzdXNwZW5kZWQsIGFuZCByZXN1bWUgaXQgaWYgaXQgaXMuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgSG93bGVyLl9hdXRvUmVzdW1lKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERldGVybWluZSBob3cgbG9uZyB0byBwbGF5IGZvciBhbmQgd2hlcmUgdG8gc3RhcnQgcGxheWluZy5cbiAgICAgIHZhciBzZWVrID0gTWF0aC5tYXgoMCwgc291bmQuX3NlZWsgPiAwID8gc291bmQuX3NlZWsgOiBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDApO1xuICAgICAgdmFyIGR1cmF0aW9uID0gTWF0aC5tYXgoMCwgKChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDApIC0gc2Vlayk7XG4gICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgdmFyIHN0YXJ0ID0gc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwO1xuICAgICAgdmFyIHN0b3AgPSAoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwO1xuICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgLy8gTWFyayB0aGUgc291bmQgYXMgZW5kZWQgaW5zdGFudGx5IHNvIHRoYXQgdGhpcyBhc3luYyBwbGF5YmFja1xuICAgICAgLy8gZG9lc24ndCBnZXQgZ3JhYmJlZCBieSBhbm90aGVyIGNhbGwgdG8gcGxheSB3aGlsZSB0aGlzIG9uZSB3YWl0cyB0byBzdGFydC5cbiAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBhcmFtZXRlcnMgb2YgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNldFBhcmFtcyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgc291bmQuX3N0YXJ0ID0gc3RhcnQ7XG4gICAgICAgIHNvdW5kLl9zdG9wID0gc3RvcDtcbiAgICAgICAgc291bmQuX2xvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG4gICAgICB9O1xuXG4gICAgICAvLyBFbmQgdGhlIHNvdW5kIGluc3RhbnRseSBpZiBzZWVrIGlzIGF0IHRoZSBlbmQuXG4gICAgICBpZiAoc2VlayA+PSBzdG9wKSB7XG4gICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBCZWdpbiB0aGUgYWN0dWFsIHBsYXliYWNrLlxuICAgICAgdmFyIG5vZGUgPSBzb3VuZC5fbm9kZTtcbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBXZWIgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5V2ViQXVkaW8gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgIHNlbGYuX3JlZnJlc2hCdWZmZXIoc291bmQpO1xuXG4gICAgICAgICAgLy8gU2V0dXAgdGhlIHBsYXliYWNrIHBhcmFtcy5cbiAgICAgICAgICB2YXIgdm9sID0gKHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCkgPyAwIDogc291bmQuX3ZvbHVtZTtcbiAgICAgICAgICBub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICAgIC8vIFBsYXkgdGhlIHNvdW5kIHVzaW5nIHRoZSBzdXBwb3J0ZWQgbWV0aG9kLlxuICAgICAgICAgIGlmICh0eXBlb2Ygbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3RhcnQgYSBuZXcgdGltZXIgaWYgbm9uZSBpcyBwcmVzZW50LlxuICAgICAgICAgIGlmICh0aW1lb3V0ICE9PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICB9LCAwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgaWYgKEhvd2xlci5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIEhvd2xlci5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgICBwbGF5V2ViQXVkaW8oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgYXVkaW8gY29udGV4dCB0byByZXN1bWUgYmVmb3JlIHBsYXlpbmcuXG4gICAgICAgICAgc2VsZi5vbmNlKCdyZXN1bWUnLCBwbGF5V2ViQXVkaW8pO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBIVE1MNSBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlIdG1sNSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIG5vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIG5vZGUubXV0ZWQgPSBzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgSG93bGVyLl9tdXRlZCB8fCBub2RlLm11dGVkO1xuICAgICAgICAgIG5vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgLy8gU29tZSBicm93c2VycyB3aWxsIHRocm93IGFuIGVycm9yIGlmIHRoaXMgaXMgY2FsbGVkIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHBsYXkgPSBub2RlLnBsYXkoKTtcblxuICAgICAgICAgICAgLy8gU3VwcG9ydCBvbGRlciBicm93c2VycyB0aGF0IGRvbid0IHN1cHBvcnQgcHJvbWlzZXMsIGFuZCB0aHVzIGRvbid0IGhhdmUgdGhpcyBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChwbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAocGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgICAgICAgLy8gSW1wbGVtZW50cyBhIGxvY2sgdG8gcHJldmVudCBET01FeGNlcHRpb246IFRoZSBwbGF5KCkgcmVxdWVzdCB3YXMgaW50ZXJydXB0ZWQgYnkgYSBjYWxsIHRvIHBhdXNlKCkuXG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgICAgICAvLyBTZXQgcGFyYW0gdmFsdWVzIGltbWVkaWF0ZWx5LlxuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcblxuICAgICAgICAgICAgICAvLyBSZWxlYXNlcyB0aGUgbG9jayBhbmQgZXhlY3V0ZXMgcXVldWVkIGFjdGlvbnMuXG4gICAgICAgICAgICAgIHBsYXlcbiAgICAgICAgICAgICAgICAudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG5cbiAgICAgICAgICAgICAgICAgIC8vIFJlc2V0IHRoZSBlbmRlZCBhbmQgcGF1c2VkIHZhbHVlcy5cbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dGluZyByYXRlIGJlZm9yZSBwbGF5aW5nIHdvbid0IHdvcmsgaW4gSUUsIHNvIHdlIHNldCBpdCBhZ2FpbiBoZXJlLlxuICAgICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgICAgLy8gSWYgdGhlIG5vZGUgaXMgc3RpbGwgcGF1c2VkLCB0aGVuIHdlIGNhbiBhc3N1bWUgdGhlcmUgd2FzIGEgcGxheWJhY2sgaXNzdWUuXG4gICAgICAgICAgICBpZiAobm9kZS5wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR1cCB0aGUgZW5kIHRpbWVyIG9uIHNwcml0ZXMgb3IgbGlzdGVuIGZvciB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICAgICAgICBpZiAoc3ByaXRlICE9PSAnX19kZWZhdWx0JyB8fCBzb3VuZC5fbG9vcCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAvLyBGaXJlIGVuZGVkIG9uIHRoaXMgYXVkaW8gbm9kZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gSWYgdGhpcyBpcyBzdHJlYW1pbmcgYXVkaW8sIG1ha2Ugc3VyZSB0aGUgc3JjIGlzIHNldCBhbmQgbG9hZCBhZ2Fpbi5cbiAgICAgICAgaWYgKG5vZGUuc3JjID09PSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnKSB7XG4gICAgICAgICAgbm9kZS5zcmMgPSBzZWxmLl9zcmM7XG4gICAgICAgICAgbm9kZS5sb2FkKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQbGF5IGltbWVkaWF0ZWx5IGlmIHJlYWR5LCBvciB3YWl0IGZvciB0aGUgJ2NhbnBsYXl0aHJvdWdoJ2UgdmVudC5cbiAgICAgICAgdmFyIGxvYWRlZE5vUmVhZHlTdGF0ZSA9ICh3aW5kb3cgJiYgd2luZG93LmVqZWN0YSkgfHwgKCFub2RlLnJlYWR5U3RhdGUgJiYgSG93bGVyLl9uYXZpZ2F0b3IuaXNDb2Nvb25KUyk7XG4gICAgICAgIGlmIChub2RlLnJlYWR5U3RhdGUgPj0gMyB8fCBsb2FkZWROb1JlYWR5U3RhdGUpIHtcbiAgICAgICAgICBwbGF5SHRtbDUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgICAgICB2YXIgbGlzdGVuZXIgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgICAgICBcbiAgICAgICAgICAgIC8vIEJlZ2luIHBsYXliYWNrLlxuICAgICAgICAgICAgcGxheUh0bWw1KCk7XG5cbiAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG4gICAgICAgICAgfTtcbiAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGF1c2UgcGxheWJhY2sgYW5kIHNhdmUgY3VycmVudCBwb3NpdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gcGF1c2UgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHBhdXNlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCBvciBhIHBsYXkoKSBwcm9taXNlIGlzIHBlbmRpbmcsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBwYXVzZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGF1c2UnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBwYXVzZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlbGYuc2VlayhpZHNbaV0pO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmICghc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXJlIHRoZSBwYXVzZSBldmVudCwgdW5sZXNzIGB0cnVlYCBpcyBwYXNzZWQgYXMgdGhlIDJuZCBhcmd1bWVudC5cbiAgICAgICAgaWYgKCFhcmd1bWVudHNbMV0pIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdwYXVzZScsIHNvdW5kID8gc291bmQuX2lkIDogbnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0b3AgcGxheWJhY2sgYW5kIHJlc2V0IHRvIHN0YXJ0LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBzdG9wIGFsbCBpbiBncm91cCkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKGlkLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHN0b3Agd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3N0b3AnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnN0b3AoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHN0b3BwZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQncyBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG5cbiAgICAgICAgICAgICAgLy8gSWYgdGhpcyBpcyBhIGxpdmUgc3RyZWFtLCBzdG9wIGRvd25sb2FkIG9uY2UgdGhlIGF1ZGlvIGlzIHN0b3BwZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0b3AnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTXV0ZS91bm11dGUgYSBzaW5nbGUgc291bmQgb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgU2V0IHRvIHRydWUgdG8gbXV0ZSBhbmQgZmFsc2UgdG8gdW5tdXRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgVGhlIHNvdW5kIElEIHRvIHVwZGF0ZSAob21pdCB0byBtdXRlL3VubXV0ZSBhbGwpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQsIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gbXV0ZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdtdXRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5tdXRlKG11dGVkLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgYXBwbHlpbmcgbXV0ZS91bm11dGUgdG8gYWxsIHNvdW5kcywgdXBkYXRlIHRoZSBncm91cCdzIHZhbHVlLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBtdXRlZCA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fbXV0ZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbXV0ZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIGFjdGl2ZSBmYWRlIGFuZCBzZXQgdGhlIHZvbHVtZSB0byB0aGUgZW5kIHZhbHVlLlxuICAgICAgICAgIGlmIChzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNvdW5kLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gSG93bGVyLl9tdXRlZCA/IHRydWUgOiBtdXRlZDtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdtdXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgdm9sdW1lIG9mIHRoaXMgc291bmQgb3Igb2YgdGhlIEhvd2wgZ3JvdXAuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHZvbHVtZSgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3Mgdm9sdW1lIHZhbHVlLlxuICAgICAqICAgdm9sdW1lKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqICAgdm9sdW1lKHZvbCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgdm9sdW1lKHZvbCwgaWQpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgdm9sLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgdmFsdWUgb2YgdGhlIGdyb3Vwcycgdm9sdW1lLlxuICAgICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSB8fCBhcmdzLmxlbmd0aCA9PT0gMiAmJiB0eXBlb2YgYXJnc1sxXSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHZvbHVtZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPj0gMikge1xuICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZvbHVtZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSB2b2x1bWUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAndm9sdW1lJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYudm9sdW1lLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHZvbHVtZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgICBpZiAoIWFyZ3NbMl0pIHtcbiAgICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRbaV0pO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gdm9sICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCd2b2x1bWUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9zb3VuZHNbMF07XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl92b2x1bWUgOiAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmFkZSBhIGN1cnJlbnRseSBwbGF5aW5nIHNvdW5kIGJldHdlZW4gdHdvIHZvbHVtZXMgKGlmIG5vIGlkIGlzIHBhc3NlZCwgYWxsIHNvdW5kcyB3aWxsIGZhZGUpLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIChvbWl0IHRvIGZhZGUgYWxsIHNvdW5kcykuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBmYWRlOiBmdW5jdGlvbihmcm9tLCB0bywgbGVuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGZhZGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ2ZhZGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLmZhZGUoZnJvbSwgdG8sIGxlbiwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdG8vZnJvbS9sZW4gdmFsdWVzIGFyZSBudW1iZXJzLlxuICAgICAgZnJvbSA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQoZnJvbSkpLCAxKTtcbiAgICAgIHRvID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdCh0bykpLCAxKTtcbiAgICAgIGxlbiA9IHBhcnNlRmxvYXQobGVuKTtcblxuICAgICAgLy8gU2V0IHRoZSB2b2x1bWUgdG8gdGhlIHN0YXJ0IHBvc2l0aW9uLlxuICAgICAgc2VsZi52b2x1bWUoZnJvbSwgaWQpO1xuXG4gICAgICAvLyBGYWRlIHRoZSB2b2x1bWUgb2Ygb25lIG9yIGFsbCBzb3VuZHMuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBsaW5lYXIgZmFkZSBvciBmYWxsIGJhY2sgdG8gdGltZW91dHMgd2l0aCBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gU3RvcCB0aGUgcHJldmlvdXMgZmFkZSBpZiBubyBzcHJpdGUgaXMgYmVpbmcgdXNlZCAob3RoZXJ3aXNlLCB2b2x1bWUgaGFuZGxlcyB0aGlzKS5cbiAgICAgICAgICBpZiAoIWlkKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8sIGxldCB0aGUgbmF0aXZlIG1ldGhvZHMgZG8gdGhlIGFjdHVhbCBmYWRlLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICB2YXIgY3VycmVudFRpbWUgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICAgICAgdmFyIGVuZCA9IGN1cnJlbnRUaW1lICsgKGxlbiAvIDEwMDApO1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IGZyb207XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKGZyb20sIGN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodG8sIGVuZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fc3RhcnRGYWRlSW50ZXJ2YWwoc291bmQsIGZyb20sIHRvLCBsZW4sIGlkc1tpXSwgdHlwZW9mIGlkID09PSAndW5kZWZpbmVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0YXJ0cyB0aGUgaW50ZXJuYWwgaW50ZXJ2YWwgdG8gZmFkZSBhIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gc291bmQgUmVmZXJlbmNlIHRvIHNvdW5kIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpc0dyb3VwICAgSWYgdHJ1ZSwgc2V0IHRoZSB2b2x1bWUgb24gdGhlIGdyb3VwLlxuICAgICAqL1xuICAgIF9zdGFydEZhZGVJbnRlcnZhbDogZnVuY3Rpb24oc291bmQsIGZyb20sIHRvLCBsZW4sIGlkLCBpc0dyb3VwKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdm9sID0gZnJvbTtcbiAgICAgIHZhciBkaWZmID0gdG8gLSBmcm9tO1xuICAgICAgdmFyIHN0ZXBzID0gTWF0aC5hYnMoZGlmZiAvIDAuMDEpO1xuICAgICAgdmFyIHN0ZXBMZW4gPSBNYXRoLm1heCg0LCAoc3RlcHMgPiAwKSA/IGxlbiAvIHN0ZXBzIDogbGVuKTtcbiAgICAgIHZhciBsYXN0VGljayA9IERhdGUubm93KCk7XG5cbiAgICAgIC8vIFN0b3JlIHRoZSB2YWx1ZSBiZWluZyBmYWRlZCB0by5cbiAgICAgIHNvdW5kLl9mYWRlVG8gPSB0bztcblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgdmFsdWUgb24gZWFjaCBpbnRlcnZhbCB0aWNrLlxuICAgICAgc291bmQuX2ludGVydmFsID0gc2V0SW50ZXJ2YWwoZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIGJhc2VkIG9uIHRoZSB0aW1lIHNpbmNlIHRoZSBsYXN0IHRpY2suXG4gICAgICAgIHZhciB0aWNrID0gKERhdGUubm93KCkgLSBsYXN0VGljaykgLyBsZW47XG4gICAgICAgIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcbiAgICAgICAgdm9sICs9IGRpZmYgKiB0aWNrO1xuXG4gICAgICAgIC8vIFJvdW5kIHRvIHdpdGhpbiAyIGRlY2ltYWwgcG9pbnRzLlxuICAgICAgICB2b2wgPSBNYXRoLnJvdW5kKHZvbCAqIDEwMCkgLyAxMDA7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSB2b2x1bWUgaXMgaW4gdGhlIHJpZ2h0IGJvdW5kcy5cbiAgICAgICAgaWYgKGRpZmYgPCAwKSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5tYXgodG8sIHZvbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5taW4odG8sIHZvbCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGFuZ2UgdGhlIHZvbHVtZS5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh2b2wsIHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwJ3Mgdm9sdW1lLlxuICAgICAgICBpZiAoaXNHcm91cCkge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdGhlIGZhZGUgaXMgY29tcGxldGUsIHN0b3AgaXQgYW5kIGZpcmUgZXZlbnQuXG4gICAgICAgIGlmICgodG8gPCBmcm9tICYmIHZvbCA8PSB0bykgfHwgKHRvID4gZnJvbSAmJiB2b2wgPj0gdG8pKSB7XG4gICAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgICAgc2VsZi52b2x1bWUodG8sIHNvdW5kLl9pZCk7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0sIHN0ZXBMZW4pO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBJbnRlcm5hbCBtZXRob2QgdGhhdCBzdG9wcyB0aGUgY3VycmVudGx5IHBsYXlpbmcgZmFkZSB3aGVuXG4gICAgICogYSBuZXcgZmFkZSBzdGFydHMsIHZvbHVtZSBpcyBjaGFuZ2VkIG9yIHRoZSBzb3VuZCBpcyBzdG9wcGVkLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3N0b3BGYWRlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgc2VsZi52b2x1bWUoc291bmQuX2ZhZGVUbywgaWQpO1xuICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIGlkKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGxvb3AgcGFyYW1ldGVyIG9uIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIGxvb3AoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGxvb3ApIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgZm9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgbG9vcChsb29wLCBpZCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9Cb29sZWFufSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBsb29wIHZhbHVlLlxuICAgICAqL1xuICAgIGxvb3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgbG9vcCwgaWQsIHNvdW5kO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBmb3IgbG9vcCBhbmQgaWQuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSBncm91J3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX2xvb3A7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgICAgc2VsZi5fbG9vcCA9IGxvb3A7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBsb29wIHZhbHVlLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX2xvb3AgOiBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIGxvb3BlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX2xvb3AgPSBsb29wO1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gbG9vcDtcbiAgICAgICAgICAgIGlmIChsb29wKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcDtcblxuICAgICAgICAgICAgICAvLyBJZiBwbGF5aW5nLCByZXN0YXJ0IHBsYXliYWNrIHRvIGVuc3VyZSBsb29waW5nIHVwZGF0ZXMuXG4gICAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRzW2ldKSkge1xuICAgICAgICAgICAgICAgIHNlbGYucGF1c2UoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgICBzZWxmLnBsYXkoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICByYXRlKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShyYXRlKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgcmF0ZShyYXRlLCBpZCkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqL1xuICAgIHJhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgcmF0ZSwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcmF0ZSBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgcmF0ZSB2YWx1ZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSBwbGF5YmFjayByYXRlIG9yIHJldHVybiB0aGUgY3VycmVudCB2YWx1ZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2YgcmF0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcGxheWJhY2sgcmF0ZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAncmF0ZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnJhdGUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgcmF0ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl9yYXRlID0gcmF0ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgLy8gS2VlcCB0cmFjayBvZiBvdXIgcG9zaXRpb24gd2hlbiB0aGUgcmF0ZSBjaGFuZ2VkIGFuZCB1cGRhdGUgdGhlIHBsYXliYWNrXG4gICAgICAgICAgICAvLyBzdGFydCBwb3NpdGlvbiBzbyB3ZSBjYW4gcHJvcGVybHkgYWRqdXN0IHRoZSBzZWVrIHBvc2l0aW9uIGZvciB0aW1lIGVsYXBzZWQuXG4gICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkW2ldKSkge1xuICAgICAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gc2VsZi5fd2ViQXVkaW8gPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIDogc291bmQuX3BsYXlTdGFydDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHNvdW5kLl9yYXRlID0gcmF0ZTtcblxuICAgICAgICAgICAgLy8gQ2hhbmdlIHRoZSBwbGF5YmFjayByYXRlLlxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHJhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wbGF5YmFja1JhdGUgPSByYXRlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXNldCB0aGUgdGltZXJzLlxuICAgICAgICAgICAgdmFyIHNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgdmFyIGR1cmF0aW9uID0gKChzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrO1xuICAgICAgICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcblxuICAgICAgICAgICAgLy8gU3RhcnQgYSBuZXcgZW5kIHRpbWVyIGlmIHNvdW5kIGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRbaV1dIHx8ICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRbaV0pO1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbaWRbaV1dID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3JhdGUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcmF0ZSA6IHNlbGYuX3JhdGU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBzZWVrIHBvc2l0aW9uIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHNlZWsoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKHNlZWspIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgdGhlIGZpcnN0IHNvdW5kIG5vZGUuXG4gICAgICogICBzZWVrKHNlZWssIGlkKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICovXG4gICAgc2VlazogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBzZWVrLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHNlZWsgcG9zaXRpb24uXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlcmUgaXMgbm8gSUQsIGJhaWwgb3V0LlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgcmV0dXJuIDA7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc2VlayB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc2VlaycsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc2Vlay5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgc2VlayA+PSAwKSB7XG4gICAgICAgICAgLy8gUGF1c2UgdGhlIHNvdW5kIGFuZCB1cGRhdGUgcG9zaXRpb24gZm9yIHJlc3RhcnRpbmcgcGxheWJhY2suXG4gICAgICAgICAgdmFyIHBsYXlpbmcgPSBzZWxmLnBsYXlpbmcoaWQpO1xuICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkLCB0cnVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBNb3ZlIHRoZSBwb3NpdGlvbiBvZiB0aGUgdHJhY2sgYW5kIGNhbmNlbCB0aW1lci5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHNlZWsgcG9zaXRpb24gZm9yIEhUTUw1IEF1ZGlvLlxuICAgICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFNlZWsgYW5kIGVtaXQgd2hlbiByZWFkeS5cbiAgICAgICAgICB2YXIgc2Vla0FuZEVtaXQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGlmIHRoZSBzb3VuZCB3YXMgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHNlbGYucGxheShpZCwgdHJ1ZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3NlZWsnLCBpZCk7XG4gICAgICAgICAgfTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBwbGF5IGxvY2sgdG8gYmUgdW5zZXQgYmVmb3JlIGVtaXR0aW5nIChIVE1MNSBBdWRpbykuXG4gICAgICAgICAgaWYgKHBsYXlpbmcgJiYgIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgZW1pdFNlZWsgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgcmVhbFRpbWUgPSBzZWxmLnBsYXlpbmcoaWQpID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSAtIHNvdW5kLl9wbGF5U3RhcnQgOiAwO1xuICAgICAgICAgICAgdmFyIHJhdGVTZWVrID0gc291bmQuX3JhdGVTZWVrID8gc291bmQuX3JhdGVTZWVrIC0gc291bmQuX3NlZWsgOiAwO1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9zZWVrICsgKHJhdGVTZWVrICsgcmVhbFRpbWUgKiBNYXRoLmFicyhzb3VuZC5fcmF0ZSkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX25vZGUuY3VycmVudFRpbWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBpZiBhIHNwZWNpZmljIHNvdW5kIGlzIGN1cnJlbnRseSBwbGF5aW5nIG9yIG5vdCAoaWYgaWQgaXMgcHJvdmlkZWQpLCBvciBjaGVjayBpZiBhdCBsZWFzdCBvbmUgb2YgdGhlIHNvdW5kcyBpbiB0aGUgZ3JvdXAgaXMgcGxheWluZyBvciBub3QuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgdGhlIHdob2xlIHNvdW5kIGdyb3VwIGlzIGNoZWNrZWQuXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn0gVHJ1ZSBpZiBwbGF5aW5nIGFuZCBmYWxzZSBpZiBub3QuXG4gICAgICovXG4gICAgcGxheWluZzogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gQ2hlY2sgdGhlIHBhc3NlZCBzb3VuZCBJRCAoaWYgYW55KS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICdudW1iZXInKSB7XG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/ICFzb3VuZC5fcGF1c2VkIDogZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSwgbG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoZWNrIGlmIGFueSBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IHRoZSBkdXJhdGlvbiBvZiB0aGlzIHNvdW5kLiBQYXNzaW5nIGEgc291bmQgaWQgd2lsbCByZXR1cm4gdGhlIHNwcml0ZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHJldHVybiBmdWxsIHNvdXJjZSBkdXJhdGlvbi5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9IEF1ZGlvIGR1cmF0aW9uIGluIHNlY29uZHMuXG4gICAgICovXG4gICAgZHVyYXRpb246IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZHVyYXRpb24gPSBzZWxmLl9kdXJhdGlvbjtcblxuICAgICAgLy8gSWYgd2UgcGFzcyBhbiBJRCwgZ2V0IHRoZSBzb3VuZCBhbmQgcmV0dXJuIHRoZSBzcHJpdGUgbGVuZ3RoLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBkdXJhdGlvbiA9IHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSAvIDEwMDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBkdXJhdGlvbjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJucyB0aGUgY3VycmVudCBsb2FkZWQgc3RhdGUgb2YgdGhpcyBIb3dsLlxuICAgICAqIEByZXR1cm4ge1N0cmluZ30gJ3VubG9hZGVkJywgJ2xvYWRpbmcnLCAnbG9hZGVkJ1xuICAgICAqL1xuICAgIHN0YXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB0aGlzLl9zdGF0ZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IHRoZSBjdXJyZW50IEhvd2wgb2JqZWN0LlxuICAgICAqIFRoaXMgd2lsbCBpbW1lZGlhdGVseSBzdG9wIGFsbCBzb3VuZCBpbnN0YW5jZXMgYXR0YWNoZWQgdG8gdGhpcyBncm91cC5cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTdG9wIHBsYXlpbmcgYW55IGFjdGl2ZSBzb3VuZHMuXG4gICAgICB2YXIgc291bmRzID0gc2VsZi5fc291bmRzO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPHNvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBTdG9wIHRoZSBzb3VuZCBpZiBpdCBpcyBjdXJyZW50bHkgcGxheWluZy5cbiAgICAgICAgaWYgKCFzb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHNlbGYuc3RvcChzb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlbW92ZSB0aGUgc291cmNlIG9yIGRpc2Nvbm5lY3QuXG4gICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBTZXQgdGhlIHNvdXJjZSB0byAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmRzW2ldLl9ub2RlKTtcblxuICAgICAgICAgIC8vIFJlbW92ZSBhbnkgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNvdW5kc1tpXS5fZXJyb3JGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzb3VuZHNbaV0uX2xvYWRGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNvdW5kc1tpXS5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAgIC8vIFJlbGVhc2UgdGhlIEF1ZGlvIG9iamVjdCBiYWNrIHRvIHRoZSBwb29sLlxuICAgICAgICAgIEhvd2xlci5fcmVsZWFzZUh0bWw1QXVkaW8oc291bmRzW2ldLl9ub2RlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEVtcHR5IG91dCBhbGwgb2YgdGhlIG5vZGVzLlxuICAgICAgICBkZWxldGUgc291bmRzW2ldLl9ub2RlO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSBhbGwgdGltZXJzIGFyZSBjbGVhcmVkIG91dC5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZHNbaV0uX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIHRoZSByZWZlcmVuY2VzIGluIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgIHZhciBpbmRleCA9IEhvd2xlci5faG93bHMuaW5kZXhPZihzZWxmKTtcbiAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgIEhvd2xlci5faG93bHMuc3BsaWNlKGluZGV4LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVsZXRlIHRoaXMgc291bmQgZnJvbSB0aGUgY2FjaGUgKGlmIG5vIG90aGVyIEhvd2wgaXMgdXNpbmcgaXQpLlxuICAgICAgdmFyIHJlbUNhY2hlID0gdHJ1ZTtcbiAgICAgIGZvciAoaT0wOyBpPEhvd2xlci5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKEhvd2xlci5faG93bHNbaV0uX3NyYyA9PT0gc2VsZi5fc3JjIHx8IHNlbGYuX3NyYy5pbmRleE9mKEhvd2xlci5faG93bHNbaV0uX3NyYykgPj0gMCkge1xuICAgICAgICAgIHJlbUNhY2hlID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNhY2hlICYmIHJlbUNhY2hlKSB7XG4gICAgICAgIGRlbGV0ZSBjYWNoZVtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciBnbG9iYWwgZXJyb3JzLlxuICAgICAgSG93bGVyLm5vQXVkaW8gPSBmYWxzZTtcblxuICAgICAgLy8gQ2xlYXIgb3V0IGBzZWxmYC5cbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZiA9IG51bGw7XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBvbmNlICAoSU5URVJOQUwpIE1hcmtzIGV2ZW50IHRvIGZpcmUgb25seSBvbmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb246IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQsIG9uY2UpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKG9uY2UgPyB7aWQ6IGlkLCBmbjogZm4sIG9uY2U6IG9uY2V9IDoge2lkOiBpZCwgZm46IGZufSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZW1vdmUgYSBjdXN0b20gZXZlbnQuIENhbGwgd2l0aG91dCBwYXJhbWV0ZXJzIHRvIHJlbW92ZSBhbGwgZXZlbnRzLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byByZW1vdmUuIExlYXZlIGVtcHR5IHRvIHJlbW92ZSBhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSByZW1vdmUgZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb2ZmOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gQWxsb3cgcGFzc2luZyBqdXN0IGFuIGV2ZW50IGFuZCBJRC5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gZm47XG4gICAgICAgIGZuID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKGZuIHx8IGlkKSB7XG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgcmVtb3ZlIHRoZSBwYXNzZWQgZnVuY3Rpb24uXG4gICAgICAgIGZvciAoaT0wOyBpPGV2ZW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIHZhciBpc0lkID0gKGlkID09PSBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIGlmIChmbiA9PT0gZXZlbnRzW2ldLmZuICYmIGlzSWQgfHwgIWZuICYmIGlzSWQpIHtcbiAgICAgICAgICAgIGV2ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXZlbnQpIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgdGhpcyB0eXBlLlxuICAgICAgICBzZWxmWydfb24nICsgZXZlbnRdID0gW107XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiBldmVyeSB0eXBlLlxuICAgICAgICB2YXIga2V5cyA9IE9iamVjdC5rZXlzKHNlbGYpO1xuICAgICAgICBmb3IgKGk9MDsgaTxrZXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKChrZXlzW2ldLmluZGV4T2YoJ19vbicpID09PSAwKSAmJiBBcnJheS5pc0FycmF5KHNlbGZba2V5c1tpXV0pKSB7XG4gICAgICAgICAgICBzZWxmW2tleXNbaV1dID0gW107XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQgYW5kIHJlbW92ZSBpdCBvbmNlIGZpcmVkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uY2U6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5vbihldmVudCwgZm4sIGlkLCAxKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEVtaXQgYWxsIGV2ZW50cyBvZiBhIHNwZWNpZmljIHR5cGUgYW5kIHBhc3MgdGhlIHNvdW5kIGlkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFNvdW5kIElELlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbXNnICAgTWVzc2FnZSB0byBnbyB3aXRoIGV2ZW50LlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VtaXQ6IGZ1bmN0aW9uKGV2ZW50LCBpZCwgbXNnKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCBmaXJlIGFsbCBmdW5jdGlvbnMuXG4gICAgICBmb3IgKHZhciBpPWV2ZW50cy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIC8vIE9ubHkgZmlyZSB0aGUgbGlzdGVuZXIgaWYgdGhlIGNvcnJlY3QgSUQgaXMgdXNlZC5cbiAgICAgICAgaWYgKCFldmVudHNbaV0uaWQgfHwgZXZlbnRzW2ldLmlkID09PSBpZCB8fCBldmVudCA9PT0gJ2xvYWQnKSB7XG4gICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbihmbikge1xuICAgICAgICAgICAgZm4uY2FsbCh0aGlzLCBpZCwgbXNnKTtcbiAgICAgICAgICB9LmJpbmQoc2VsZiwgZXZlbnRzW2ldLmZuKSwgMCk7XG5cbiAgICAgICAgICAvLyBJZiB0aGlzIGV2ZW50IHdhcyBzZXR1cCB3aXRoIGBvbmNlYCwgcmVtb3ZlIGl0LlxuICAgICAgICAgIGlmIChldmVudHNbaV0ub25jZSkge1xuICAgICAgICAgICAgc2VsZi5vZmYoZXZlbnQsIGV2ZW50c1tpXS5mbiwgZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGFzcyB0aGUgZXZlbnQgdHlwZSBpbnRvIGxvYWQgcXVldWUgc28gdGhhdCBpdCBjYW4gY29udGludWUgc3RlcHBpbmcuXG4gICAgICBzZWxmLl9sb2FkUXVldWUoZXZlbnQpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUXVldWUgb2YgYWN0aW9ucyBpbml0aWF0ZWQgYmVmb3JlIHRoZSBzb3VuZCBoYXMgbG9hZGVkLlxuICAgICAqIFRoZXNlIHdpbGwgYmUgY2FsbGVkIGluIHNlcXVlbmNlLCB3aXRoIHRoZSBuZXh0IG9ubHkgZmlyaW5nXG4gICAgICogYWZ0ZXIgdGhlIHByZXZpb3VzIGhhcyBmaW5pc2hlZCBleGVjdXRpbmcgKGV2ZW4gaWYgYXN5bmMgbGlrZSBwbGF5KS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9sb2FkUXVldWU6IGZ1bmN0aW9uKGV2ZW50KSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9xdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgIHZhciB0YXNrID0gc2VsZi5fcXVldWVbMF07XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoaXMgdGFzayBpZiBhIG1hdGNoaW5nIGV2ZW50IHdhcyBwYXNzZWQuXG4gICAgICAgIGlmICh0YXNrLmV2ZW50ID09PSBldmVudCkge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHRhc2sgaWYgbm8gZXZlbnQgdHlwZSBpcyBwYXNzZWQuXG4gICAgICAgIGlmICghZXZlbnQpIHtcbiAgICAgICAgICB0YXNrLmFjdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGaXJlZCB3aGVuIHBsYXliYWNrIGVuZHMgYXQgdGhlIGVuZCBvZiB0aGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VuZGVkOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGU7XG5cbiAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBJRSBhbmQgdGhlcmUgd2FzIG5ldHdvcmsgbGF0ZW5jeSB3ZSBtYXkgYmUgY2xpcHBpbmdcbiAgICAgIC8vIGF1ZGlvIGJlZm9yZSBpdCBjb21wbGV0ZXMgcGxheWluZy4gTGV0cyBjaGVjayB0aGUgbm9kZSB0byBtYWtlIHN1cmUgaXRcbiAgICAgIC8vIGJlbGlldmVzIGl0IGhhcyBjb21wbGV0ZWQsIGJlZm9yZSBlbmRpbmcgdGhlIHBsYXliYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUucGF1c2VkICYmICFzb3VuZC5fbm9kZS5lbmRlZCAmJiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA8IHNvdW5kLl9zdG9wKSB7XG4gICAgICAgIHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIDEwMCk7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBTaG91bGQgdGhpcyBzb3VuZCBsb29wP1xuICAgICAgdmFyIGxvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG5cbiAgICAgIC8vIEZpcmUgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgc2VsZi5fZW1pdCgnZW5kJywgc291bmQuX2lkKTtcblxuICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgZm9yIEhUTUw1IEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXN0YXJ0IHRoaXMgdGltZXIgaWYgb24gYSBXZWIgQXVkaW8gbG9vcC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICB2YXIgdGltZW91dCA9ICgoc291bmQuX3N0b3AgLSBzb3VuZC5fc3RhcnQpICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hcmsgdGhlIG5vZGUgYXMgcGF1c2VkLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG5cbiAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcblxuICAgICAgICAvLyBBdHRlbXB0IHRvIGF1dG8tc3VzcGVuZCBBdWRpb0NvbnRleHQgaWYgbm8gc291bmRzIGFyZSBzdGlsbCBwbGF5aW5nLlxuICAgICAgICBIb3dsZXIuX2F1dG9TdXNwZW5kKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFdoZW4gdXNpbmcgYSBzcHJpdGUsIGVuZCB0aGUgdHJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2xlYXIgdGhlIGVuZCB0aW1lciBmb3IgYSBzb3VuZCBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhclRpbWVyOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkXSkge1xuICAgICAgICAvLyBDbGVhciB0aGUgdGltZW91dCBvciByZW1vdmUgdGhlIGVuZGVkIGxpc3RlbmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuX2VuZFRpbWVyc1tpZF0gIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fZW5kVGltZXJzW2lkXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW2lkXSwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGRlbGV0ZSBzZWxmLl9lbmRUaW1lcnNbaWRdO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIHRoZSBzb3VuZCBpZGVudGlmaWVkIGJ5IHRoaXMgSUQsIG9yIHJldHVybiBudWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgU291bmQgSURcbiAgICAgKiBAcmV0dXJuIHtPYmplY3R9ICAgIFNvdW5kIG9iamVjdCBvciBudWxsLlxuICAgICAqL1xuICAgIF9zb3VuZEJ5SWQ6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBmaW5kIHRoZSBvbmUgd2l0aCB0aGlzIElELlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaWQgPT09IHNlbGYuX3NvdW5kc1tpXS5faWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gaW5hY3RpdmUgc291bmQgZnJvbSB0aGUgcG9vbCBvciBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfSBTb3VuZCBwbGF5YmFjayBvYmplY3QuXG4gICAgICovXG4gICAgX2luYWN0aXZlU291bmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBzZWxmLl9kcmFpbigpO1xuXG4gICAgICAvLyBGaW5kIHRoZSBmaXJzdCBpbmFjdGl2ZSBub2RlIHRvIHJlY3ljbGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXS5yZXNldCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGluYWN0aXZlIG5vZGUgd2FzIGZvdW5kLCBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAgcmV0dXJuIG5ldyBTb3VuZChzZWxmKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRHJhaW4gZXhjZXNzIGluYWN0aXZlIHNvdW5kcyBmcm9tIHRoZSBwb29sLlxuICAgICAqL1xuICAgIF9kcmFpbjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgbGltaXQgPSBzZWxmLl9wb29sO1xuICAgICAgdmFyIGNudCA9IDA7XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIElmIHRoZXJlIGFyZSBsZXNzIHNvdW5kcyB0aGFuIHRoZSBtYXggcG9vbCBzaXplLCB3ZSBhcmUgZG9uZS5cbiAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoIDwgbGltaXQpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDb3VudCB0aGUgbnVtYmVyIG9mIGluYWN0aXZlIHNvdW5kcy5cbiAgICAgIGZvciAoaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIGNudCsrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBleGNlc3MgaW5hY3RpdmUgc291bmRzLCBnb2luZyBpbiByZXZlcnNlIG9yZGVyLlxuICAgICAgZm9yIChpPXNlbGYuX3NvdW5kcy5sZW5ndGggLSAxOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgaWYgKGNudCA8PSBsaW1pdCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgYXVkaW8gc291cmNlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzZWxmLl9zb3VuZHNbaV0uX25vZGUpIHtcbiAgICAgICAgICAgIHNlbGYuX3NvdW5kc1tpXS5fbm9kZS5kaXNjb25uZWN0KDApO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFJlbW92ZSBzb3VuZHMgdW50aWwgd2UgaGF2ZSB0aGUgcG9vbCBzaXplLlxuICAgICAgICAgIHNlbGYuX3NvdW5kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY250LS07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFsbCBJRCdzIGZyb20gdGhlIHNvdW5kcyBwb29sLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgT25seSByZXR1cm4gb25lIElEIGlmIG9uZSBpcyBwYXNzZWQuXG4gICAgICogQHJldHVybiB7QXJyYXl9ICAgIEFycmF5IG9mIElEcy5cbiAgICAgKi9cbiAgICBfZ2V0U291bmRJZHM6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHZhciBpZHMgPSBbXTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlkcy5wdXNoKHNlbGYuX3NvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGlkcztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBbaWRdO1xuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBzb3VuZCBiYWNrIGludG8gdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3JlZnJlc2hCdWZmZXI6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBidWZmZXIgc291cmNlIGZvciBwbGF5YmFjay5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSA9IEhvd2xlci5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gY2FjaGVbc2VsZi5fc3JjXTtcblxuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgY29ycmVjdCBub2RlLlxuICAgICAgaWYgKHNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX3Bhbm5lcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fbm9kZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIGxvb3BpbmcgYW5kIHBsYXliYWNrIHJhdGUuXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IHNvdW5kLl9sb29wO1xuICAgICAgaWYgKHNvdW5kLl9sb29wKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcCB8fCAwO1xuICAgICAgfVxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQcmV2ZW50IG1lbW9yeSBsZWFrcyBieSBjbGVhbmluZyB1cCB0aGUgYnVmZmVyIHNvdXJjZSBhZnRlciBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgU291bmQncyBhdWRpbyBub2RlIGNvbnRhaW5pbmcgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYW5CdWZmZXI6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpc0lPUyA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnZlbmRvci5pbmRleE9mKCdBcHBsZScpID49IDA7XG5cbiAgICAgIGlmICghbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmIChIb3dsZXIuX3NjcmF0Y2hCdWZmZXIgJiYgbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2Uub25lbmRlZCA9IG51bGw7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIGlmIChpc0lPUykge1xuICAgICAgICAgIHRyeSB7IG5vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IEhvd2xlci5fc2NyYXRjaEJ1ZmZlcjsgfSBjYXRjaChlKSB7fVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmJ1ZmZlclNvdXJjZSA9IG51bGw7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXQgdGhlIHNvdXJjZSB0byBhIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIEF1ZGlvIG5vZGUgdG8gY2xlYXIuXG4gICAgICovXG4gICAgX2NsZWFyU291bmQ6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBjaGVja0lFID0gL01TSUUgfFRyaWRlbnRcXC8vLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50KTtcbiAgICAgIGlmICghY2hlY2tJRSkge1xuICAgICAgICBub2RlLnNyYyA9ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQSc7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogU2V0dXAgdGhlIHNvdW5kIG9iamVjdCwgd2hpY2ggZWFjaCBub2RlIGF0dGFjaGVkIHRvIGEgSG93bCBncm91cCBpcyBjb250YWluZWQgaW4uXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBob3dsIFRoZSBIb3dsIHBhcmVudCBncm91cC5cbiAgICovXG4gIHZhciBTb3VuZCA9IGZ1bmN0aW9uKGhvd2wpIHtcbiAgICB0aGlzLl9wYXJlbnQgPSBob3dsO1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBTb3VuZC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBTb3VuZCBvYmplY3QuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZGVmYXVsdCBwYXJhbWV0ZXJzLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIHVuaXF1ZSBJRCBmb3IgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIC8vIEFkZCBpdHNlbGYgdG8gdGhlIHBhcmVudCdzIHBvb2wuXG4gICAgICBwYXJlbnQuX3NvdW5kcy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBDcmVhdGUgdGhlIG5ldyBub2RlLlxuICAgICAgc2VsZi5jcmVhdGUoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENyZWF0ZSBhbmQgc2V0dXAgYSBuZXcgc291bmQgb2JqZWN0LCB3aGV0aGVyIEhUTUw1IEF1ZGlvIG9yIFdlYiBBdWRpby5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBjcmVhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcbiAgICAgIHZhciB2b2x1bWUgPSAoSG93bGVyLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBzZWxmLl9wYXJlbnQuX211dGVkKSA/IDAgOiBzZWxmLl92b2x1bWU7XG5cbiAgICAgIGlmIChwYXJlbnQuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIENyZWF0ZSB0aGUgZ2FpbiBub2RlIGZvciBjb250cm9sbGluZyB2b2x1bWUgKHRoZSBzb3VyY2Ugd2lsbCBjb25uZWN0IHRvIHRoaXMpLlxuICAgICAgICBzZWxmLl9ub2RlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzZWxmLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc2VsZi5fbm9kZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLl9ub2RlLmNvbm5lY3QoSG93bGVyLm1hc3RlckdhaW4pO1xuICAgICAgfSBlbHNlIGlmICghSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgLy8gR2V0IGFuIHVubG9ja2VkIEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLlxuICAgICAgICBzZWxmLl9ub2RlID0gSG93bGVyLl9vYnRhaW5IdG1sNUF1ZGlvKCk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciBlcnJvcnMgKGh0dHA6Ly9kZXYudzMub3JnL2h0bWw1L3NwZWMtYXV0aG9yLXZpZXcvc3BlYy5odG1sI21lZGlhZXJyb3IpLlxuICAgICAgICBzZWxmLl9lcnJvckZuID0gc2VsZi5fZXJyb3JMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgJ2NhbnBsYXl0aHJvdWdoJyBldmVudCB0byBsZXQgdXMga25vdyB0aGUgc291bmQgaXMgcmVhZHkuXG4gICAgICAgIHNlbGYuX2xvYWRGbiA9IHNlbGYuX2xvYWRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgdGhlICdlbmRlZCcgZXZlbnQgb24gdGhlIHNvdW5kIHRvIGFjY291bnQgZm9yIGVkZ2UtY2FzZSB3aGVyZVxuICAgICAgICAvLyBhIGZpbml0ZSBzb3VuZCBoYXMgYSBkdXJhdGlvbiBvZiBJbmZpbml0eS5cbiAgICAgICAgc2VsZi5fZW5kRm4gPSBzZWxmLl9lbmRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBTZXR1cCB0aGUgbmV3IGF1ZGlvIG5vZGUuXG4gICAgICAgIHNlbGYuX25vZGUuc3JjID0gcGFyZW50Ll9zcmM7XG4gICAgICAgIHNlbGYuX25vZGUucHJlbG9hZCA9IHBhcmVudC5fcHJlbG9hZCA9PT0gdHJ1ZSA/ICdhdXRvJyA6IHBhcmVudC5fcHJlbG9hZDtcbiAgICAgICAgc2VsZi5fbm9kZS52b2x1bWUgPSB2b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG5cbiAgICAgICAgLy8gQmVnaW4gbG9hZGluZyB0aGUgc291cmNlLlxuICAgICAgICBzZWxmLl9ub2RlLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlc2V0IHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQgdG8gdGhlIG9yaWdpbmFsIHN0YXRlIChmb3IgcmVjeWNsZSkuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgcmVzZXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIG9mIHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9yYXRlU2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgbmV3IElEIHNvIHRoYXQgaXQgaXNuJ3QgY29uZnVzZWQgd2l0aCB0aGUgcHJldmlvdXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZXJyb3IgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2Vycm9yTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBGaXJlIGFuIGVycm9yIGV2ZW50IGFuZCBwYXNzIGJhY2sgdGhlIGNvZGUuXG4gICAgICBzZWxmLl9wYXJlbnQuX2VtaXQoJ2xvYWRlcnJvcicsIHNlbGYuX2lkLCBzZWxmLl9ub2RlLmVycm9yID8gc2VsZi5fbm9kZS5lcnJvci5jb2RlIDogMCk7XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGNhbnBsYXl0aHJvdWdoIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9sb2FkTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgICAgaWYgKE9iamVjdC5rZXlzKHBhcmVudC5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgICAgcGFyZW50Ll9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBhcmVudC5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIHBhcmVudC5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgcGFyZW50Ll9lbWl0KCdsb2FkJyk7XG4gICAgICAgIHBhcmVudC5fbG9hZFF1ZXVlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVuZGVkIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lbmRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBPbmx5IGhhbmRsZSB0aGUgYGVuZGVkYGAgZXZlbnQgaWYgdGhlIGR1cmF0aW9uIGlzIEluZmluaXR5LlxuICAgICAgaWYgKHBhcmVudC5fZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyZW50IGR1cmF0aW9uIHRvIG1hdGNoIHRoZSByZWFsIGF1ZGlvIGR1cmF0aW9uLlxuICAgICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBzcHJpdGUgdGhhdCBjb3JyZXNwb25kcyB0byB0aGUgcmVhbCBkdXJhdGlvbi5cbiAgICAgICAgaWYgKHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICBwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPSBwYXJlbnQuX2R1cmF0aW9uICogMTAwMDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgcmVndWxhciBlbmRlZCBtZXRob2QuXG4gICAgICAgIHBhcmVudC5fZW5kZWQoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lciBzaW5jZSB0aGUgZHVyYXRpb24gaXMgbm93IGNvcnJlY3QuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIHZhciBjYWNoZSA9IHt9O1xuXG4gIC8qKlxuICAgKiBCdWZmZXIgYSBzb3VuZCBmcm9tIFVSTCwgRGF0YSBVUkkgb3IgY2FjaGUgYW5kIGRlY29kZSB0byBhdWRpbyBzb3VyY2UgKFdlYiBBdWRpbyBBUEkpLlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqL1xuICB2YXIgbG9hZEJ1ZmZlciA9IGZ1bmN0aW9uKHNlbGYpIHtcbiAgICB2YXIgdXJsID0gc2VsZi5fc3JjO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhlIGJ1ZmZlciBoYXMgYWxyZWFkeSBiZWVuIGNhY2hlZCBhbmQgdXNlIGl0IGluc3RlYWQuXG4gICAgaWYgKGNhY2hlW3VybF0pIHtcbiAgICAgIC8vIFNldCB0aGUgZHVyYXRpb24gZnJvbSB0aGUgY2FjaGUuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGNhY2hlW3VybF0uZHVyYXRpb247XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdW5kIGludG8gdGhpcyBIb3dsLlxuICAgICAgbG9hZFNvdW5kKHNlbGYpO1xuXG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKC9eZGF0YTpbXjtdKztiYXNlNjQsLy50ZXN0KHVybCkpIHtcbiAgICAgIC8vIERlY29kZSB0aGUgYmFzZTY0IGRhdGEgVVJJIHdpdGhvdXQgWEhSLCBzaW5jZSBzb21lIGJyb3dzZXJzIGRvbid0IHN1cHBvcnQgaXQuXG4gICAgICB2YXIgZGF0YSA9IGF0b2IodXJsLnNwbGl0KCcsJylbMV0pO1xuICAgICAgdmFyIGRhdGFWaWV3ID0gbmV3IFVpbnQ4QXJyYXkoZGF0YS5sZW5ndGgpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGRhdGEubGVuZ3RoOyArK2kpIHtcbiAgICAgICAgZGF0YVZpZXdbaV0gPSBkYXRhLmNoYXJDb2RlQXQoaSk7XG4gICAgICB9XG5cbiAgICAgIGRlY29kZUF1ZGlvRGF0YShkYXRhVmlldy5idWZmZXIsIHNlbGYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb2FkIHRoZSBidWZmZXIgZnJvbSB0aGUgVVJMLlxuICAgICAgdmFyIHhociA9IG5ldyBYTUxIdHRwUmVxdWVzdCgpO1xuICAgICAgeGhyLm9wZW4oc2VsZi5feGhyLm1ldGhvZCwgdXJsLCB0cnVlKTtcbiAgICAgIHhoci53aXRoQ3JlZGVudGlhbHMgPSBzZWxmLl94aHIud2l0aENyZWRlbnRpYWxzO1xuICAgICAgeGhyLnJlc3BvbnNlVHlwZSA9ICdhcnJheWJ1ZmZlcic7XG5cbiAgICAgIC8vIEFwcGx5IGFueSBjdXN0b20gaGVhZGVycyB0byB0aGUgcmVxdWVzdC5cbiAgICAgIGlmIChzZWxmLl94aHIuaGVhZGVycykge1xuICAgICAgICBPYmplY3Qua2V5cyhzZWxmLl94aHIuaGVhZGVycykuZm9yRWFjaChmdW5jdGlvbihrZXkpIHtcbiAgICAgICAgICB4aHIuc2V0UmVxdWVzdEhlYWRlcihrZXksIHNlbGYuX3hoci5oZWFkZXJzW2tleV0pO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgeGhyLm9ubG9hZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBNYWtlIHN1cmUgd2UgZ2V0IGEgc3VjY2Vzc2Z1bCByZXNwb25zZSBiYWNrLlxuICAgICAgICB2YXIgY29kZSA9ICh4aHIuc3RhdHVzICsgJycpWzBdO1xuICAgICAgICBpZiAoY29kZSAhPT0gJzAnICYmIGNvZGUgIT09ICcyJyAmJiBjb2RlICE9PSAnMycpIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRmFpbGVkIGxvYWRpbmcgYXVkaW8gZmlsZSB3aXRoIHN0YXR1czogJyArIHhoci5zdGF0dXMgKyAnLicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGRlY29kZUF1ZGlvRGF0YSh4aHIucmVzcG9uc2UsIHNlbGYpO1xuICAgICAgfTtcbiAgICAgIHhoci5vbmVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIElmIHRoZXJlIGlzIGFuIGVycm9yLCBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgICAgIGRlbGV0ZSBjYWNoZVt1cmxdO1xuICAgICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc2FmZVhoclNlbmQoeGhyKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNlbmQgdGhlIFhIUiByZXF1ZXN0IHdyYXBwZWQgaW4gYSB0cnkvY2F0Y2guXG4gICAqIEBwYXJhbSAge09iamVjdH0geGhyIFhIUiB0byBzZW5kLlxuICAgKi9cbiAgdmFyIHNhZmVYaHJTZW5kID0gZnVuY3Rpb24oeGhyKSB7XG4gICAgdHJ5IHtcbiAgICAgIHhoci5zZW5kKCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgeGhyLm9uZXJyb3IoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIERlY29kZSBhdWRpbyBkYXRhIGZyb20gYW4gYXJyYXkgYnVmZmVyLlxuICAgKiBAcGFyYW0gIHtBcnJheUJ1ZmZlcn0gYXJyYXlidWZmZXIgVGhlIGF1ZGlvIGRhdGEuXG4gICAqIEBwYXJhbSAge0hvd2x9ICAgICAgICBzZWxmXG4gICAqL1xuICB2YXIgZGVjb2RlQXVkaW9EYXRhID0gZnVuY3Rpb24oYXJyYXlidWZmZXIsIHNlbGYpIHtcbiAgICAvLyBGaXJlIGEgbG9hZCBlcnJvciBpZiBzb21ldGhpbmcgYnJva2UuXG4gICAgdmFyIGVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRGVjb2RpbmcgYXVkaW8gZGF0YSBmYWlsZWQuJyk7XG4gICAgfTtcblxuICAgIC8vIExvYWQgdGhlIHNvdW5kIG9uIHN1Y2Nlc3MuXG4gICAgdmFyIHN1Y2Nlc3MgPSBmdW5jdGlvbihidWZmZXIpIHtcbiAgICAgIGlmIChidWZmZXIgJiYgc2VsZi5fc291bmRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY2FjaGVbc2VsZi5fc3JjXSA9IGJ1ZmZlcjtcbiAgICAgICAgbG9hZFNvdW5kKHNlbGYsIGJ1ZmZlcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlcnJvcigpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBEZWNvZGUgdGhlIGJ1ZmZlciBpbnRvIGFuIGF1ZGlvIHNvdXJjZS5cbiAgICBpZiAodHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhLmxlbmd0aCA9PT0gMSkge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIpLnRoZW4oc3VjY2VzcykuY2F0Y2goZXJyb3IpO1xuICAgIH0gZWxzZSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlciwgc3VjY2VzcywgZXJyb3IpO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBTb3VuZCBpcyBub3cgbG9hZGVkLCBzbyBmaW5pc2ggc2V0dGluZyBldmVyeXRoaW5nIHVwIGFuZCBmaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICogQHBhcmFtICB7T2JqZWN0fSBidWZmZXIgVGhlIGRlY29kZWQgYnVmZmVyIHNvdW5kIHNvdXJjZS5cbiAgICovXG4gIHZhciBsb2FkU291bmQgPSBmdW5jdGlvbihzZWxmLCBidWZmZXIpIHtcbiAgICAvLyBTZXQgdGhlIGR1cmF0aW9uLlxuICAgIGlmIChidWZmZXIgJiYgIXNlbGYuX2R1cmF0aW9uKSB7XG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGJ1ZmZlci5kdXJhdGlvbjtcbiAgICB9XG5cbiAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgaWYgKE9iamVjdC5rZXlzKHNlbGYuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICBzZWxmLl9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgc2VsZi5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgfVxuXG4gICAgLy8gRmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkJyk7XG4gICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBhdWRpbyBjb250ZXh0IHdoZW4gYXZhaWxhYmxlLCBvciBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8gbW9kZS5cbiAgICovXG4gIHZhciBzZXR1cEF1ZGlvQ29udGV4dCA9IGZ1bmN0aW9uKCkge1xuICAgIC8vIElmIHdlIGhhdmUgYWxyZWFkeSBkZXRlY3RlZCB0aGF0IFdlYiBBdWRpbyBpc24ndCBzdXBwb3J0ZWQsIGRvbid0IHJ1biB0aGlzIHN0ZXAgYWdhaW4uXG4gICAgaWYgKCFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8gYW5kIHNldHVwIHRoZSBBdWRpb0NvbnRleHQgaWYgd2UgYXJlLlxuICAgIHRyeSB7XG4gICAgICBpZiAodHlwZW9mIEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHdlYmtpdEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyB3ZWJraXRBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBjYXRjaChlKSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBhdWRpbyBjb250ZXh0IGNyZWF0aW9uIHN0aWxsIGZhaWxlZCwgc2V0IHVzaW5nIHdlYiBhdWRpbyB0byBmYWxzZS5cbiAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYSB3ZWJ2aWV3IGlzIGJlaW5nIHVzZWQgb24gaU9TOCBvciBlYXJsaWVyIChyYXRoZXIgdGhhbiB0aGUgYnJvd3NlcikuXG4gICAgLy8gSWYgaXQgaXMsIGRpc2FibGUgV2ViIEF1ZGlvIGFzIGl0IGNhdXNlcyBjcmFzaGluZy5cbiAgICB2YXIgaU9TID0gKC9pUChob25lfG9kfGFkKS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5wbGF0Zm9ybSkpO1xuICAgIHZhciBhcHBWZXJzaW9uID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IuYXBwVmVyc2lvbi5tYXRjaCgvT1MgKFxcZCspXyhcXGQrKV8/KFxcZCspPy8pO1xuICAgIHZhciB2ZXJzaW9uID0gYXBwVmVyc2lvbiA/IHBhcnNlSW50KGFwcFZlcnNpb25bMV0sIDEwKSA6IG51bGw7XG4gICAgaWYgKGlPUyAmJiB2ZXJzaW9uICYmIHZlcnNpb24gPCA5KSB7XG4gICAgICB2YXIgc2FmYXJpID0gL3NhZmFyaS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQudG9Mb3dlckNhc2UoKSk7XG4gICAgICBpZiAoSG93bGVyLl9uYXZpZ2F0b3IgJiYgIXNhZmFyaSkge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSBhbmQgZXhwb3NlIHRoZSBtYXN0ZXIgR2Fpbk5vZGUgd2hlbiB1c2luZyBXZWIgQXVkaW8gKHVzZWZ1bCBmb3IgcGx1Z2lucyBvciBhZHZhbmNlZCB1c2FnZSkuXG4gICAgaWYgKEhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICBIb3dsZXIubWFzdGVyR2FpbiA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoSG93bGVyLl9tdXRlZCA/IDAgOiBIb3dsZXIuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5jb25uZWN0KEhvd2xlci5jdHguZGVzdGluYXRpb24pO1xuICAgIH1cblxuICAgIC8vIFJlLXJ1biB0aGUgc2V0dXAgb24gSG93bGVyLlxuICAgIEhvd2xlci5fc2V0dXAoKTtcbiAgfTtcblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQU1EIChBc3luY2hyb25vdXMgTW9kdWxlIERlZmluaXRpb24pIGxpYnJhcmllcyBzdWNoIGFzIHJlcXVpcmUuanMuXG4gIGlmICh0eXBlb2YgZGVmaW5lID09PSAnZnVuY3Rpb24nICYmIGRlZmluZS5hbWQpIHtcbiAgICBkZWZpbmUoW10sIGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgSG93bGVyOiBIb3dsZXIsXG4gICAgICAgIEhvd2w6IEhvd2xcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQ29tbW9uSlMgbGlicmFyaWVzIHN1Y2ggYXMgYnJvd3NlcmlmeS5cbiAgaWYgKHR5cGVvZiBleHBvcnRzICE9PSAndW5kZWZpbmVkJykge1xuICAgIGV4cG9ydHMuSG93bGVyID0gSG93bGVyO1xuICAgIGV4cG9ydHMuSG93bCA9IEhvd2w7XG4gIH1cblxuICAvLyBBZGQgdG8gZ2xvYmFsIGluIE5vZGUuanMgKGZvciB0ZXN0aW5nLCBldGMpLlxuICBpZiAodHlwZW9mIGdsb2JhbCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBnbG9iYWwuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIGdsb2JhbC5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZ2xvYmFsLkhvd2wgPSBIb3dsO1xuICAgIGdsb2JhbC5Tb3VuZCA9IFNvdW5kO1xuICB9IGVsc2UgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnKSB7ICAvLyBEZWZpbmUgZ2xvYmFsbHkgaW4gY2FzZSBBTUQgaXMgbm90IGF2YWlsYWJsZSBvciB1bnVzZWQuXG4gICAgd2luZG93Lkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICB3aW5kb3cuSG93bGVyID0gSG93bGVyO1xuICAgIHdpbmRvdy5Ib3dsID0gSG93bDtcbiAgICB3aW5kb3cuU291bmQgPSBTb3VuZDtcbiAgfVxufSkoKTtcblxuXG4vKiFcbiAqICBTcGF0aWFsIFBsdWdpbiAtIEFkZHMgc3VwcG9ydCBmb3Igc3RlcmVvIGFuZCAzRCBhdWRpbyB3aGVyZSBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkLlxuICogIFxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLy8gU2V0dXAgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9wb3MgPSBbMCwgMCwgMF07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX29yaWVudGF0aW9uID0gWzAsIDAsIC0xLCAwLCAxLCAwXTtcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEhlbHBlciBtZXRob2QgdG8gdXBkYXRlIHRoZSBzdGVyZW8gcGFubmluZyBwb3NpdGlvbiBvZiBhbGwgY3VycmVudCBIb3dscy5cbiAgICogRnV0dXJlIEhvd2xzIHdpbGwgbm90IHVzZSB0aGlzIHZhbHVlIHVubGVzcyBleHBsaWNpdGx5IHNldC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHJldHVybiB7SG93bGVyL051bWJlcn0gICAgIFNlbGYgb3IgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHVwZGF0ZSB0aGVpciBzdGVyZW8gcGFubmluZy5cbiAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgIHNlbGYuX2hvd2xzW2ldLnN0ZXJlbyhwYW4pO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIgaW4gM0QgY2FydGVzaWFuIHNwYWNlLiBTb3VuZHMgdXNpbmdcbiAgICogM0QgcG9zaXRpb24gd2lsbCBiZSByZWxhdGl2ZSB0byB0aGUgbGlzdGVuZXIncyBwb3NpdGlvbi5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4IFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5IFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6IFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgIFNlbGYgb3IgY3VycmVudCBsaXN0ZW5lciBwb3NpdGlvbi5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMl0gOiB6O1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWS5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblouc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldFBvc2l0aW9uKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gc3BhY2UuXG4gICAqIEEgZnJvbnQgYW5kIHVwIHZlY3RvciBtdXN0IGJlIHByb3ZpZGVkLiBUaGUgZnJvbnQgaXMgdGhlIGRpcmVjdGlvbiB0aGVcbiAgICogZmFjZSBvZiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcsIGFuZCB1cCBpcyB0aGUgZGlyZWN0aW9uIHRoZSB0b3Agb2YgdGhlXG4gICAqIGxpc3RlbmVyIGlzIHBvaW50aW5nLiBUaHVzLCB0aGVzZSB2YWx1ZXMgYXJlIGV4cGVjdGVkIHRvIGJlIGF0IHJpZ2h0IGFuZ2xlc1xuICAgKiBmcm9tIGVhY2ggb3RoZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geFVwIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHlVcCBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6VXAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBvcmllbnRhdGlvbiB2ZWN0b3JzLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHZhciBvciA9IHNlbGYuX29yaWVudGF0aW9uO1xuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IG9yWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBvclsyXSA6IHo7XG4gICAgeFVwID0gKHR5cGVvZiB4VXAgIT09ICdudW1iZXInKSA/IG9yWzNdIDogeFVwO1xuICAgIHlVcCA9ICh0eXBlb2YgeVVwICE9PSAnbnVtYmVyJykgPyBvcls0XSA6IHlVcDtcbiAgICB6VXAgPSAodHlwZW9mIHpVcCAhPT0gJ251bWJlcicpID8gb3JbNV0gOiB6VXA7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6LCB4VXAsIHlVcCwgelVwXTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFguc2V0VGFyZ2V0QXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRZLnNldFRhcmdldEF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWi5zZXRUYXJnZXRBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBYLnNldFRhcmdldEF0VGltZSh4VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWS5zZXRUYXJnZXRBdFRpbWUoeVVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFouc2V0VGFyZ2V0QXRUaW1lKHpVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gb3I7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge0hvd2x9XG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IG8ub3JpZW50YXRpb24gfHwgWzEsIDAsIDBdO1xuICAgICAgc2VsZi5fc3RlcmVvID0gby5zdGVyZW8gfHwgbnVsbDtcbiAgICAgIHNlbGYuX3BvcyA9IG8ucG9zIHx8IG51bGw7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogMCxcbiAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiAnaW52ZXJzZScsXG4gICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogMTAwMDAsXG4gICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogJ0hSVEYnLFxuICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IDEsXG4gICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogMVxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25zdGVyZW8gPSBvLm9uc3RlcmVvID8gW3tmbjogby5vbnN0ZXJlb31dIDogW107XG4gICAgICBzZWxmLl9vbnBvcyA9IG8ub25wb3MgPyBbe2ZuOiBvLm9ucG9zfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ub3JpZW50YXRpb24gPSBvLm9ub3JpZW50YXRpb24gPyBbe2ZuOiBvLm9ub3JpZW50YXRpb259XSA6IFtdO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMsIG8pO1xuICAgIH07XG4gIH0pKEhvd2wucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBzdGVyZW8gcGFubmluZyBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGFsbCBpbiB0aGUgZ3JvdXAuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuICBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBzdGVyZW8gcGFuIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdzdGVyZW8nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RlcmVvKHBhbiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZm9yIFBhbm5lclN0ZXJlb05vZGUgc3VwcG9ydCBhbmQgZmFsbGJhY2sgdG8gUGFubmVyTm9kZSBpZiBpdCBkb2Vzbid0IGV4aXN0LlxuICAgIHZhciBwYW5uZXJUeXBlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lciA9PT0gJ3VuZGVmaW5lZCcpID8gJ3NwYXRpYWwnIDogJ3N0ZXJlbyc7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fc3RlcmVvID0gcGFuO1xuICAgICAgICBzZWxmLl9wb3MgPSBbcGFuLCAwLCAwXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9zdGVyZW87XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzdHJlbyBwYW5uaW5nIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3BhbiwgMCwgMF07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIElmIHdlIGFyZSBmYWxsaW5nIGJhY2ssIG1ha2Ugc3VyZSB0aGUgcGFubmluZ01vZGVsIGlzIGVxdWFscG93ZXIuXG4gICAgICAgICAgICBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgPSAnZXF1YWxwb3dlcic7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCAhc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsIHBhbm5lclR5cGUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAocGFubmVyVHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHBhbiwgMCwgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnc3RlcmVvJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3N0ZXJlbztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSAzRCBzcGF0aWFsIHBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgZ3JvdXAgcmVsYXRpdmUgdG8gdGhlIGdsb2JhbCBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIHBvc2l0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBvc2l0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdwb3MnLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYucG9zKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyAwIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyAtMC41IDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIHBvc2l0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCBzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgncG9zJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3BvcztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGF1ZGlvIHNvdXJjZSBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIGNvb3JkaW5hdGVcbiAgICogc3BhY2UuIERlcGVuZGluZyBvbiBob3cgZGlyZWN0aW9uIHRoZSBzb3VuZCBpcywgYmFzZWQgb24gdGhlIGBjb25lYCBhdHRyaWJ1dGVzLFxuICAgKiBhIHNvdW5kIHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgbGlzdGVuZXIgY2FuIGJlIHF1aWV0IG9yIHNpbGVudC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIG9yaWVudGF0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugb3JpZW50YXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ29yaWVudGF0aW9uJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLm9yaWVudGF0aW9uKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMl0gOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fb3JpZW50YXRpb247XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIG9yaWVudGF0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnb3JpZW50YXRpb24nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fb3JpZW50YXRpb247XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcGFubmVyIG5vZGUncyBhdHRyaWJ1dGVzIGZvciBhIHNvdW5kIG9yIGdyb3VwIG9mIHNvdW5kcy5cbiAgICogVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbCB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAqICAgcGFubmVyQXR0cigpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIobykgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICogICBwYW5uZXJBdHRyKG8sIGlkKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICpcbiAgICogICBBdHRyaWJ1dGVzOlxuICAgKiAgICAgY29uZUlubmVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBpbnNpZGUgb2Ygd2hpY2ggdGhlcmUgd2lsbCBiZSBubyB2b2x1bWUgcmVkdWN0aW9uLlxuICAgKiAgICAgY29uZU91dGVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBvdXRzaWRlIG9mIHdoaWNoIHRoZSB2b2x1bWUgd2lsbCBiZSByZWR1Y2VkIHRvIGEgY29uc3RhbnQgdmFsdWUgb2YgYGNvbmVPdXRlckdhaW5gLlxuICAgKiAgICAgY29uZU91dGVyR2FpbiAtICgwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIHRoZSBnYWluIG91dHNpZGUgb2YgdGhlXG4gICAqICAgICAgICAgICAgICAgICAgICAgYGNvbmVPdXRlckFuZ2xlYC4gSXQgaXMgYSBsaW5lYXIgdmFsdWUgaW4gdGhlIHJhbmdlIGBbMCwgMV1gLlxuICAgKiAgICAgZGlzdGFuY2VNb2RlbCAtICgnaW52ZXJzZScgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyBhbGdvcml0aG0gdXNlZCB0byByZWR1Y2Ugdm9sdW1lIGFzIGF1ZGlvIG1vdmVzIGF3YXkgZnJvbVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGxpc3RlbmVyLiBDYW4gYmUgYGxpbmVhcmAsIGBpbnZlcnNlYCBvciBgZXhwb25lbnRpYWwuXG4gICAqICAgICBtYXhEaXN0YW5jZSAtICgxMDAwMCBieSBkZWZhdWx0KSBUaGUgbWF4aW11bSBkaXN0YW5jZSBiZXR3ZWVuIHNvdXJjZSBhbmQgbGlzdGVuZXIsIGFmdGVyIHdoaWNoIHRoZSB2b2x1bWVcbiAgICogICAgICAgICAgICAgICAgICAgd2lsbCBub3QgYmUgcmVkdWNlZCBhbnkgZnVydGhlci5cbiAgICogICAgIHJlZkRpc3RhbmNlIC0gKDEgYnkgZGVmYXVsdCkgQSByZWZlcmVuY2UgZGlzdGFuY2UgZm9yIHJlZHVjaW5nIHZvbHVtZSBhcyBzb3VyY2UgbW92ZXMgZnVydGhlciBmcm9tIHRoZSBsaXN0ZW5lci5cbiAgICogICAgICAgICAgICAgICAgICAgVGhpcyBpcyBzaW1wbHkgYSB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGhhcyBhIGRpZmZlcmVudCBlZmZlY3QgZGVwZW5kaW5nIG9uIHdoaWNoIG1vZGVsXG4gICAqICAgICAgICAgICAgICAgICAgIGlzIHVzZWQgYW5kIHRoZSBzY2FsZSBvZiB5b3VyIGNvb3JkaW5hdGVzLiBHZW5lcmFsbHksIHZvbHVtZSB3aWxsIGJlIGVxdWFsIHRvIDEgYXQgdGhpcyBkaXN0YW5jZS5cbiAgICogICAgIHJvbGxvZmZGYWN0b3IgLSAoMSBieSBkZWZhdWx0KSBIb3cgcXVpY2tseSB0aGUgdm9sdW1lIHJlZHVjZXMgYXMgc291cmNlIG1vdmVzIGZyb20gbGlzdGVuZXIuIFRoaXMgaXMgc2ltcGx5IGFcbiAgICogICAgICAgICAgICAgICAgICAgICB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGNhbiBiZSBpbiB0aGUgcmFuZ2Ugb2YgYFswLCAxXWAgd2l0aCBgbGluZWFyYCBhbmQgYFswLCBcdTIyMUVdYFxuICAgKiAgICAgICAgICAgICAgICAgICAgIHdpdGggYGludmVyc2VgIGFuZCBgZXhwb25lbnRpYWxgLlxuICAgKiAgICAgcGFubmluZ01vZGVsIC0gKCdIUlRGJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIHdoaWNoIHNwYXRpYWxpemF0aW9uIGFsZ29yaXRobSBpcyB1c2VkIHRvIHBvc2l0aW9uIGF1ZGlvLlxuICAgKiAgICAgICAgICAgICAgICAgICAgIENhbiBiZSBgSFJURmAgb3IgYGVxdWFscG93ZXJgLlxuICAgKlxuICAgKiBAcmV0dXJuIHtIb3dsL09iamVjdH0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgcGFubmVyIGF0dHJpYnV0ZXMuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wYW5uZXJBdHRyID0gZnVuY3Rpb24oKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgIHZhciBvLCBpZCwgc291bmQ7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICByZXR1cm4gc2VsZi5fcGFubmVyQXR0cjtcbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdvYmplY3QnKSB7XG4gICAgICAgIG8gPSBhcmdzWzBdO1xuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdSdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIGlmICghby5wYW5uZXJBdHRyKSB7XG4gICAgICAgICAgICBvLnBhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiBvLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogby5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyR2Fpbjogby5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiBvLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICAgIG1heERpc3RhbmNlOiBvLm1heERpc3RhbmNlLFxuICAgICAgICAgICAgICByZWZEaXN0YW5jZTogby5yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcm9sbG9mZkZhY3Rvcjogby5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgICBwYW5uaW5nTW9kZWw6IG8ucGFubmluZ01vZGVsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgOiBzZWxmLl9jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSA6IHNlbGYuX2NvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluIDogc2VsZi5fY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCA6IHNlbGYuX2Rpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgOiBzZWxmLl9tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSA6IHNlbGYuX3JlZkRpc3RhbmNlLFxuICAgICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yIDogc2VsZi5fcm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA6IHNlbGYuX3Bhbm5pbmdNb2RlbFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9wYW5uZXJBdHRyIDogc2VsZi5fcGFubmVyQXR0cjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICBvID0gYXJnc1swXTtcbiAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0aGUgdmFsdWVzIG9mIHRoZSBzcGVjaWZpZWQgc291bmRzLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIC8vIE1lcmdlIHRoZSBuZXcgdmFsdWVzIGludG8gdGhlIHNvdW5kLlxuICAgICAgICB2YXIgcGEgPSBzb3VuZC5fcGFubmVyQXR0cjtcbiAgICAgICAgcGEgPSB7XG4gICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiBwYS5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IHBhLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogcGEuY29uZU91dGVyR2FpbixcbiAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6IHBhLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiBwYS5tYXhEaXN0YW5jZSxcbiAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IHBhLnJlZkRpc3RhbmNlLFxuICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogcGEucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6IHBhLnBhbm5pbmdNb2RlbFxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBpZiBvbmUgZG9lc24ndCBhbHJlYWR5IGV4aXN0LlxuICAgICAgICB2YXIgcGFubmVyID0gc291bmQuX3Bhbm5lcjtcbiAgICAgICAgaWYgKCFwYW5uZXIpIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUuXG4gICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgcGFubmVyID0gc291bmQuX3Bhbm5lclxuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYW5uZXIgdmFsdWVzIG9yIGNyZWF0ZSBhIG5ldyBwYW5uZXIgaWYgbm9uZSBleGlzdHMuXG4gICAgICAgIHBhbm5lci5jb25lSW5uZXJBbmdsZSA9IHBhLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyQW5nbGUgPSBwYS5jb25lT3V0ZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckdhaW4gPSBwYS5jb25lT3V0ZXJHYWluO1xuICAgICAgICBwYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHBhLmRpc3RhbmNlTW9kZWw7XG4gICAgICAgIHBhbm5lci5tYXhEaXN0YW5jZSA9IHBhLm1heERpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucmVmRGlzdGFuY2UgPSBwYS5yZWZEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBwYS5yb2xsb2ZmRmFjdG9yO1xuICAgICAgICBwYW5uZXIucGFubmluZ01vZGVsID0gcGEucGFubmluZ01vZGVsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIFNvdW5kIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBTb3VuZCBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSBTb3VuZCdzIGluaXQgZnVuY3Rpb24uXG4gICAgICBfc3VwZXIuY2FsbCh0aGlzKTtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH1cbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIE92ZXJyaWRlIHRoZSBTb3VuZC5yZXNldCBtZXRob2QgdG8gY2xlYW4gdXAgcHJvcGVydGllcyBmcm9tIHRoZSBzcGF0aWFsIHBsdWdpbi5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBTb3VuZCByZXNldCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLnJlc2V0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBzcGF0aWFsIHBsdWdpbiBwcm9wZXJ0aWVzIG9uIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcGFubmVyKSB7XG4gICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIHBhbm5lci5cbiAgICAgICAgc2VsZi5fcGFubmVyLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIHNlbGYuX3Bhbm5lciA9IHVuZGVmaW5lZDtcbiAgICAgICAgcGFyZW50Ll9yZWZyZXNoQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wbGV0ZSByZXNldHRpbmcgb2YgdGhlIHNvdW5kLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMpO1xuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5yZXNldCk7XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgYW5kIHNhdmUgaXQgb24gdGhlIHNvdW5kLlxuICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgU3BlY2lmaWMgc291bmQgdG8gc2V0dXAgcGFubmluZyBvbi5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHR5cGUgVHlwZSBvZiBwYW5uZXIgdG8gY3JlYXRlOiAnc3RlcmVvJyBvciAnc3BhdGlhbCcuXG4gICAqL1xuICB2YXIgc2V0dXBQYW5uZXIgPSBmdW5jdGlvbihzb3VuZCwgdHlwZSkge1xuICAgIHR5cGUgPSB0eXBlIHx8ICdzcGF0aWFsJztcblxuICAgIC8vIENyZWF0ZSB0aGUgbmV3IHBhbm5lciBub2RlLlxuICAgIGlmICh0eXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVBhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lSW5uZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJHYWluID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyR2FpbjtcbiAgICAgIHNvdW5kLl9wYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWw7XG4gICAgICBzb3VuZC5fcGFubmVyLm1heERpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIubWF4RGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJlZkRpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIucmVmRGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBzb3VuZC5fcGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW5uaW5nTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWw7XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHNvdW5kLl9wb3NbMF0sIHNvdW5kLl9wb3NbMV0sIHNvdW5kLl9wb3NbMl0pO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbihzb3VuZC5fb3JpZW50YXRpb25bMF0sIHNvdW5kLl9vcmllbnRhdGlvblsxXSwgc291bmQuX29yaWVudGF0aW9uWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fc3RlcmVvLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICB9XG5cbiAgICBzb3VuZC5fcGFubmVyLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuXG4gICAgLy8gVXBkYXRlIHRoZSBjb25uZWN0aW9ucy5cbiAgICBpZiAoIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgIHNvdW5kLl9wYXJlbnQucGF1c2Uoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgfVxuICB9O1xufSkoKTtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQ2hhbWJlclNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQ2hhbWJlclNjZW5lJztcbmltcG9ydCB7IERlY2tVSSB9IGZyb20gJy4vdWkvRGVja1VJJztcbmltcG9ydCB7IENoYW1iZXJDb250cm9scywgVXBncmFkZUlkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgICBdKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgd2l0aCBmYWxsYmFjayBmb250cyBpZiBmb250IGxvYWRpbmcgdGltZXMgb3V0XG4gICAgfVxuICB9XG5cbiAgY29uc3QgdWlMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1sYXllcicpO1xuICBpZiAodWlMYXllcikge1xuICAgIG5ldyBEZWNrVUkodWlMYXllcik7XG4gIH1cblxuICBjb25zdCBjaGFtYmVyU2NlbmUgPSBuZXcgQ2hhbWJlclNjZW5lKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAncGhhc2VyLW1vdW50JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA3MGExNCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2NoYW1iZXJTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKFBoYXNlci5Db3JlLkV2ZW50cy5SRUFEWSwgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBSZWdpc3RlciBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBkZWJ1Z2dpbmdcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3Qgc25hcCA9IGNoYW1iZXJTY2VuZS5nZXRUZWxlbWV0cnkoKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogc25hcC5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzbmFwLnNjb3JlLFxuICAgICAgICBsaXZlczogc25hcC5zY3JlZW4gPT09ICdnYW1lb3ZlcicgPyAwIDogMSxcbiAgICAgICAgcm91bmQ6IHNuYXAucm91bmQsXG4gICAgICAgIHlpZWxkQ291bnQ6IHNuYXAueWllbGRDb3VudCxcbiAgICAgICAgdGFyZ2V0WWllbGQ6IHNuYXAudGFyZ2V0WWllbGQsXG4gICAgICAgIGhlYXQ6IE1hdGgucm91bmQoc25hcC5oZWF0ICogMTApIC8gMTAsXG4gICAgICAgIHRpbWVMZWZ0OiBNYXRoLnJvdW5kKHNuYXAudGltZUxlZnQgKiAxMCkgLyAxMCxcbiAgICAgICAgY3JlZGl0czogc25hcC5jcmVkaXRzLFxuICAgICAgICBtdWx0aXBsaWVyOiBzbmFwLm11bHRpcGxpZXIsXG4gICAgICAgIGltcHVyaXRpZXNDb3VudDogc25hcC5pbXB1cml0aWVzQ291bnQsXG4gICAgICAgIHNvbGlkQ2h1bmtzQ291bnQ6IHNuYXAuc29saWRDaHVua3NDb3VudCxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgdGVtcGVyYXR1cmU6IE1hdGgucm91bmQoc25hcC5jb250cm9scy50ZW1wZXJhdHVyZSksXG4gICAgICAgICAgY29uY2VudHJhdGlvbjogTWF0aC5yb3VuZChzbmFwLmNvbnRyb2xzLmNvbmNlbnRyYXRpb24pLFxuICAgICAgICAgIGNhdGFseXN0OiBNYXRoLnJvdW5kKHNuYXAuY29udHJvbHMuY2F0YWx5c3QpLFxuICAgICAgICB9LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNoYW1iZXJTY2VuZS5zdGVwRGV0ZXJtaW5pc3RpYyhzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgY2hhbWJlclNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGNoYW1iZXJTY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgY2hhbWJlclNjZW5lLnN0YXJ0TmV3U2hpZnQoKTtcbiAgICB9LFxuICAgIGNydXNoU29saWRzKCkge1xuICAgICAgY2hhbWJlclNjZW5lLmNydXNoU29saWRzKCk7XG4gICAgfSxcbiAgICB6YXBJbXB1cml0eSgpIHtcbiAgICAgIHJldHVybiBjaGFtYmVyU2NlbmUuemFwSW1wdXJpdHkoKTtcbiAgICB9LFxuICAgIHNldENvbnRyb2xzKHBhcnRpYWw6IFBhcnRpYWw8Q2hhbWJlckNvbnRyb2xzPikge1xuICAgICAgY2hhbWJlclNjZW5lLnNldENvbnRyb2xzKHBhcnRpYWwpO1xuICAgIH0sXG4gICAgYnV5VXBncmFkZShpZDogVXBncmFkZUlkKSB7XG4gICAgICByZXR1cm4gY2hhbWJlclNjZW5lLmJ1eVVwZ3JhZGUoaWQpO1xuICAgIH0sXG4gICAgbmV4dFJvdW5kKCkge1xuICAgICAgY2hhbWJlclNjZW5lLm5leHRSb3VuZCgpO1xuICAgIH0sXG4gICAgcmV0cnlSb3VuZCgpIHtcbiAgICAgIGNoYW1iZXJTY2VuZS5yZXRyeVJvdW5kKCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgUk9VTkRTLFxuICBVUEdSQURFUyxcbiAgY3JlYXRlSW5pdGlhbFVwZ3JhZGVzLFxuICBnZXRVcGdyYWRlQ29zdCxcbn0gZnJvbSAnLi4vY29uZmlnJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL3N5c3RlbXMvQXVkaW9NYW5hZ2VyJztcbmltcG9ydCB7IGJ1cyB9IGZyb20gJy4uL3N5c3RlbXMvRXZlbnRCdXMnO1xuaW1wb3J0IHsgbG9hZFNhdmUsIHBlcnNpc3RTYXZlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgQ2hhbWJlckNvbnRyb2xzLFxuICBGYWlsUmVhc29uLFxuICBSb3VuZENvbmZpZyxcbiAgU2NyZWVuU3RhdGUsXG4gIFRlbGVtZXRyeVNuYXBzaG90LFxuICBVcGdyYWRlSWQsXG4gIFVwZ3JhZGVMZXZlbHMsXG59IGZyb20gJy4uL3R5cGVzJztcblxudHlwZSBQYXJ0aWNsZUtpbmQgPSAnQScgfCAnQicgfCAnU09MSUQnIHwgJ0lNUFVSSVRZJztcblxuaW50ZXJmYWNlIFNpbVBhcnRpY2xlIHtcbiAgaWQ6IG51bWJlcjtcbiAga2luZDogUGFydGljbGVLaW5kO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgYW5nbGU6IG51bWJlcjtcbiAgYW5nVmVsOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBzb2xpZFRpZXI6IG51bWJlcjsgLy8gMyA9IGxhcmdlIGNodW5rLCAyID0gbWVkaXVtLCAxID0gZmluZSBwb3dkZXJcbiAgY29vbGRvd246IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHJpbmc/OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xufVxuXG5pbnRlcmZhY2UgU3BhcmtQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBncmF2aXR5OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTaG9ja1Jpbmcge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBtYXhSOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBsaW5lV2lkdGg6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFByb2R1Y3RGbHllciB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ0N1ZSB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIExhc2VyQmVhbSB7XG4gIHgxOiBudW1iZXI7XG4gIHkxOiBudW1iZXI7XG4gIHgyOiBudW1iZXI7XG4gIHkyOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgQ2hhbWJlclNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgZmFpbFJlYXNvbjogRmFpbFJlYXNvbiA9IG51bGw7XG4gIHByaXZhdGUgcm91bmRJbmRleCA9IDA7XG4gIHByaXZhdGUgeWllbGRDb3VudCA9IDA7XG4gIHByaXZhdGUgdGltZUxlZnQgPSA0NTtcbiAgcHJpdmF0ZSBoZWF0ID0gMTU7XG4gIHByaXZhdGUgY3JlZGl0cyA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGJlc3RTY29yZSA9IDA7XG4gIHByaXZhdGUgYmVzdFJvdW5kID0gMTtcbiAgcHJpdmF0ZSBsYXN0Um91bmRCb251cyA9IDA7XG4gIHByaXZhdGUgZWZmZWN0aXZlQ29sbGlzaW9ucyA9IDA7XG4gIHByaXZhdGUgaW5lZmZlY3RpdmVDb2xsaXNpb25zID0gMDtcbiAgcHJpdmF0ZSBpbXB1cml0aWVzWmFwcGVkID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBUYXJnZXQgdnMgc21vb3RoZWQgY29udHJvbHMgKFByZWNpc2lvbiBEaWFscyBtYWtlcyBzbW9vdGhpbmcgc25hcHBpZXIpXG4gIHByaXZhdGUgdGFyZ2V0Q29udHJvbHM6IENoYW1iZXJDb250cm9scyA9IHtcbiAgICB0ZW1wZXJhdHVyZTogNDgsXG4gICAgY29uY2VudHJhdGlvbjogNTUsXG4gICAgY2F0YWx5c3Q6IDMwLFxuICB9O1xuICBwcml2YXRlIGNvbnRyb2xzOiBDaGFtYmVyQ29udHJvbHMgPSB7XG4gICAgdGVtcGVyYXR1cmU6IDQ4LFxuICAgIGNvbmNlbnRyYXRpb246IDU1LFxuICAgIGNhdGFseXN0OiAzMCxcbiAgfTtcblxuICBwcml2YXRlIHVwZ3JhZGVzOiBVcGdyYWRlTGV2ZWxzID0gY3JlYXRlSW5pdGlhbFVwZ3JhZGVzKCk7XG5cbiAgLy8gVGltZXJzICYgYm9vc3RzXG4gIHByaXZhdGUgbXVsdGlwbGllciA9IDEuMDtcbiAgcHJpdmF0ZSBtdWx0aXBsaWVyVGltZUxlZnQgPSAwO1xuICBwcml2YXRlIHNvbGlkU3Bhd25UaW1lciA9IDA7XG4gIHByaXZhdGUgaW1wdXJpdHlTcGF3blRpbWVyID0gNC41O1xuICBwcml2YXRlIGF1dG9DcnVzaFRpbWVyID0gNC41O1xuICBwcml2YXRlIGFsYXJtVGltZXIgPSAwO1xuICBwcml2YXRlIGN5YW5TaG93ZXJUaW1lciA9IDA7XG4gIHByaXZhdGUgY3VlQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHRlbGVtZXRyeVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBuZXh0UGFydGljbGVJZCA9IDE7XG5cbiAgLy8gQ2hhbWJlciBib3VuZHMgaW4gdmlld3BvcnQgcGl4ZWxzXG4gIHByaXZhdGUgY2hhbWJlclJlY3QgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKDQwLCA4MCwgMTIwMCwgNTIwKTtcblxuICAvLyBQaGFzZXIgZGlzcGxheSBsYXllcnNcbiAgcHJpdmF0ZSBiZ0Zsb29yITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGZyYW1lR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRlY2tGeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjYXRhbHlzdFBhZHM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBTaW1QYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBkZWNrU3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSByaW5nczogU2hvY2tSaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBmbHllcnM6IFByb2R1Y3RGbHllcltdID0gW107XG4gIHByaXZhdGUgY3VlczogRmxvYXRpbmdDdWVbXSA9IFtdO1xuICBwcml2YXRlIGxhc2VyczogTGFzZXJCZWFtW10gPSBbXTtcblxuICAvLyBLZXlib2FyZCAmIHJlc2l6ZSByZWZlcmVuY2VzXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBrZXlIYW5kbGVyc0JvdW5kID0gZmFsc2U7XG4gIHByaXZhdGUgc3BhY2VLZXk/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIHpLZXk/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGdhbWVwYWRDb29sZG93biA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdDaGFtYmVyU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaGFtYmVyX2Zsb29yJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jaGFtYmVyX2Zsb29yLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmVhY3RhbnRfYScsICdhc3NldHMvc3ByaXRlcy9yZWFjdGFudF9hLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmVhY3RhbnRfYicsICdhc3NldHMvc3ByaXRlcy9yZWFjdGFudF9iLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc29saWRfY2h1bmsnLCAnYXNzZXRzL3Nwcml0ZXMvc29saWRfY2h1bmsucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpbXB1cml0eScsICdhc3NldHMvc3ByaXRlcy9pbXB1cml0eS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Byb2R1Y3RfY3J5c3RhbCcsICdhc3NldHMvc3ByaXRlcy9wcm9kdWN0X2NyeXN0YWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXRhbHlzdF9wYWQnLCAnYXNzZXRzL3Nwcml0ZXMvY2F0YWx5c3RfcGFkLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYXVkaW8pIHtcbiAgICAgIHRoaXMuYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG4gICAgfVxuXG4gICAgLy8gUmVzZXQgZGlzcGxheSBhcnJheXMgb24gc2NlbmUgcmVzdGFydFxuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLmRlY2tTcGFya3MgPSBbXTtcbiAgICB0aGlzLnJpbmdzID0gW107XG4gICAgdGhpcy5mbHllcnMgPSBbXTtcbiAgICB0aGlzLmN1ZXMgPSBbXTtcbiAgICB0aGlzLmxhc2VycyA9IFtdO1xuICAgIHRoaXMuY2F0YWx5c3RQYWRzID0gW107XG5cbiAgICAvLyBGbG9vciBiYWNrZHJvcFxuICAgIHRoaXMuYmdGbG9vciA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjaGFtYmVyX2Zsb29yJykuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBDYXRhbHlzdCBwYWRzIG9uIGZsb29yICgzIHBhZHMgYWNyb3NzIHRoZSBjaGFtYmVyKVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBwYWQgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ2NhdGFseXN0X3BhZCcpXG4gICAgICAgIC5zZXREZXB0aCgyKVxuICAgICAgICAuc2V0QWxwaGEoMClcbiAgICAgICAgLnNldFNjYWxlKDAuNDIpO1xuICAgICAgdGhpcy5jYXRhbHlzdFBhZHMucHVzaChwYWQpO1xuICAgIH1cblxuICAgIC8vIENoYW1iZXIgZnJhbWUgJiBpbi1jaGFtYmVyIFZGWCBncmFwaGljc1xuICAgIHRoaXMuZnJhbWVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI1KTtcbiAgICB0aGlzLmRlY2tGeEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNDApO1xuXG4gICAgdGhpcy5jb21wdXRlTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5jb21wdXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIC8vIERpcmVjdCB0YXAvY2xpY2sgaW5zaWRlIHRoZSBjaGFtYmVyIHRvIHphcCBpbXB1cml0aWVzIG9yIGNydXNoIHNvbGlkIGNodW5rc1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMuaGFuZGxlQ2hhbWJlclRhcChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCAmJiAhdGhpcy5rZXlIYW5kbGVyc0JvdW5kKSB7XG4gICAgICB0aGlzLnNwYWNlS2V5ID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKTtcbiAgICAgIHRoaXMuektleSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5aKTtcbiAgICAgIHRoaXMua2V5SGFuZGxlcnNCb3VuZCA9IHRydWU7XG4gICAgfVxuXG4gICAgLy8gTG9hZCBzYXZlZCBiZXN0cyBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICB2b2lkIGxvYWRTYXZlKCkudGhlbigoc2F2ZSkgPT4ge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSBzYXZlLmJlc3RTY29yZTtcbiAgICAgIHRoaXMuYmVzdFJvdW5kID0gc2F2ZS5iZXN0Um91bmQ7XG4gICAgfSk7XG5cbiAgICAvLyBXaXJlIFVJIEV2ZW50QnVzXG4gICAgdGhpcy5iaW5kQnVzRXZlbnRzKCk7XG5cbiAgICAvLyBDbGVhbnVwIG9uIHNodXRkb3duXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgdGhpcy51bmJpbmRCdXNFdmVudHMoKTtcbiAgICAgIHRoaXMua2V5SGFuZGxlcnNCb3VuZCA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgLy8gU2VlZCBsaXZlIGF0dHJhY3QtbW9kZSBjaGFtYmVyIGJlaGluZCBUaXRsZSBzY3JlZW5cbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5zZWVkQXR0cmFjdENoYW1iZXIoKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHByaXZhdGUgb25TdGFydCA9ICgpOiB2b2lkID0+IHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuc3RhcnROZXdTaGlmdCgpO1xuICB9O1xuXG4gIHByaXZhdGUgb25Db250cm9scyA9IChwYXJ0aWFsOiBQYXJ0aWFsPENoYW1iZXJDb250cm9scz4pOiB2b2lkID0+IHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuc2V0Q29udHJvbHMocGFydGlhbCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBvbkNydXNoID0gKCk6IHZvaWQgPT4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5jcnVzaFNvbGlkcygpO1xuICB9O1xuXG4gIHByaXZhdGUgb25aYXAgPSAoKTogdm9pZCA9PiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLnphcEltcHVyaXR5KCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBvbkJ1eSA9IChpZDogVXBncmFkZUlkKTogdm9pZCA9PiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmJ1eVVwZ3JhZGUoaWQpO1xuICB9O1xuXG4gIHByaXZhdGUgb25OZXh0Um91bmQgPSAoKTogdm9pZCA9PiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLm5leHRSb3VuZCgpO1xuICB9O1xuXG4gIHByaXZhdGUgb25SZXRyeSA9ICgpOiB2b2lkID0+IHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMucmV0cnlSb3VuZCgpO1xuICB9O1xuXG4gIHByaXZhdGUgb25OZXdTaGlmdCA9ICgpOiB2b2lkID0+IHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuc3RhcnROZXdTaGlmdCgpO1xuICB9O1xuXG4gIHByaXZhdGUgb25Ub2dnbGVNdXRlID0gKCk6IHZvaWQgPT4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBvblRvZ2dsZVBhdXNlID0gKCk6IHZvaWQgPT4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnBhdXNlZCA9ICF0aGlzLnBhdXNlZDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBiaW5kQnVzRXZlbnRzKCk6IHZvaWQge1xuICAgIGJ1cy5vbigndWk6c3RhcnQnLCB0aGlzLm9uU3RhcnQpO1xuICAgIGJ1cy5vbigndWk6Y29udHJvbHMnLCB0aGlzLm9uQ29udHJvbHMpO1xuICAgIGJ1cy5vbigndWk6Y3J1c2gnLCB0aGlzLm9uQ3J1c2gpO1xuICAgIGJ1cy5vbigndWk6emFwJywgdGhpcy5vblphcCk7XG4gICAgYnVzLm9uKCd1aTpidXknLCB0aGlzLm9uQnV5KTtcbiAgICBidXMub24oJ3VpOm5leHRSb3VuZCcsIHRoaXMub25OZXh0Um91bmQpO1xuICAgIGJ1cy5vbigndWk6cmV0cnknLCB0aGlzLm9uUmV0cnkpO1xuICAgIGJ1cy5vbigndWk6bmV3U2hpZnQnLCB0aGlzLm9uTmV3U2hpZnQpO1xuICAgIGJ1cy5vbigndWk6dG9nZ2xlTXV0ZScsIHRoaXMub25Ub2dnbGVNdXRlKTtcbiAgICBidXMub24oJ3VpOnRvZ2dsZVBhdXNlJywgdGhpcy5vblRvZ2dsZVBhdXNlKTtcbiAgfVxuXG4gIHByaXZhdGUgdW5iaW5kQnVzRXZlbnRzKCk6IHZvaWQge1xuICAgIGJ1cy5vZmYoJ3VpOnN0YXJ0JywgdGhpcy5vblN0YXJ0KTtcbiAgICBidXMub2ZmKCd1aTpjb250cm9scycsIHRoaXMub25Db250cm9scyk7XG4gICAgYnVzLm9mZigndWk6Y3J1c2gnLCB0aGlzLm9uQ3J1c2gpO1xuICAgIGJ1cy5vZmYoJ3VpOnphcCcsIHRoaXMub25aYXApO1xuICAgIGJ1cy5vZmYoJ3VpOmJ1eScsIHRoaXMub25CdXkpO1xuICAgIGJ1cy5vZmYoJ3VpOm5leHRSb3VuZCcsIHRoaXMub25OZXh0Um91bmQpO1xuICAgIGJ1cy5vZmYoJ3VpOnJldHJ5JywgdGhpcy5vblJldHJ5KTtcbiAgICBidXMub2ZmKCd1aTpuZXdTaGlmdCcsIHRoaXMub25OZXdTaGlmdCk7XG4gICAgYnVzLm9mZigndWk6dG9nZ2xlTXV0ZScsIHRoaXMub25Ub2dnbGVNdXRlKTtcbiAgICBidXMub2ZmKCd1aTp0b2dnbGVQYXVzZScsIHRoaXMub25Ub2dnbGVQYXVzZSk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVMYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gdyA8PSA5MjAgfHwgaCA8PSA0NjA7XG4gICAgY29uc3QgdG9wTWFyZ2luID0gY29tcGFjdCA/IDU4IDogNzQ7XG4gICAgY29uc3QgYm90dG9tTWFyZ2luID0gY29tcGFjdCA/IDc0IDogOTY7XG4gICAgY29uc3Qgc2lkZU1hcmdpbiA9IGNvbXBhY3QgPyAxNCA6IDI2O1xuXG4gICAgY29uc3QgY3cgPSBNYXRoLm1heCgyNjAsIHcgLSBzaWRlTWFyZ2luICogMik7XG4gICAgY29uc3QgY2ggPSBNYXRoLm1heCgxNjAsIGggLSB0b3BNYXJnaW4gLSBib3R0b21NYXJnaW4pO1xuICAgIHRoaXMuY2hhbWJlclJlY3Quc2V0VG8oc2lkZU1hcmdpbiwgdG9wTWFyZ2luLCBjdywgY2gpO1xuXG4gICAgaWYgKHRoaXMuYmdGbG9vcikge1xuICAgICAgdGhpcy5iZ0Zsb29yLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpO1xuICAgICAgY29uc3Qgc2NhbGVYID0gdyAvIHRoaXMuYmdGbG9vci53aWR0aDtcbiAgICAgIGNvbnN0IHNjYWxlWSA9IGggLyB0aGlzLmJnRmxvb3IuaGVpZ2h0O1xuICAgICAgdGhpcy5iZ0Zsb29yLnNldFNjYWxlKE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSk7XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gY2F0YWx5c3QgcGFkcyBldmVubHkgYWNyb3NzIGNoYW1iZXIgaW50ZXJpb3JcbiAgICBjb25zdCBwYWRTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKGN3LCBjaCkgLyA3NjAsIDAuMjQsIDAuNTApO1xuICAgIHRoaXMuY2F0YWx5c3RQYWRzLmZvckVhY2goKHBhZCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBmcmFjID0gKGlkeCArIDEpIC8gKHRoaXMuY2F0YWx5c3RQYWRzLmxlbmd0aCArIDEpO1xuICAgICAgcGFkLnNldFBvc2l0aW9uKFxuICAgICAgICB0aGlzLmNoYW1iZXJSZWN0LnggKyB0aGlzLmNoYW1iZXJSZWN0LndpZHRoICogZnJhYyxcbiAgICAgICAgdGhpcy5jaGFtYmVyUmVjdC5jZW50ZXJZXG4gICAgICApO1xuICAgICAgcGFkLnNldFNjYWxlKHBhZFNjYWxlKTtcbiAgICB9KTtcblxuICAgIC8vIEtlZXAgZXhpc3RpbmcgcGFydGljbGVzIGluc2lkZSByZXNpemVkIGNoYW1iZXIgYm91bmRzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBwLnggPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgICAgcC54LFxuICAgICAgICB0aGlzLmNoYW1iZXJSZWN0LmxlZnQgKyBwLnJhZGl1cyArIDQsXG4gICAgICAgIHRoaXMuY2hhbWJlclJlY3QucmlnaHQgLSBwLnJhZGl1cyAtIDRcbiAgICAgICk7XG4gICAgICBwLnkgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgICAgcC55LFxuICAgICAgICB0aGlzLmNoYW1iZXJSZWN0LnRvcCArIHAucmFkaXVzICsgNCxcbiAgICAgICAgdGhpcy5jaGFtYmVyUmVjdC5ib3R0b20gLSBwLnJhZGl1cyAtIDRcbiAgICAgICk7XG4gICAgICBwLnNwcml0ZS5zZXRQb3NpdGlvbihwLngsIHAueSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRSb3VuZCgpOiBSb3VuZENvbmZpZyB7XG4gICAgcmV0dXJuIFJPVU5EU1tNYXRoLm1pbih0aGlzLnJvdW5kSW5kZXgsIFJPVU5EUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdTaGlmdCgpOiB2b2lkIHtcbiAgICB0aGlzLnJvdW5kSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuY3JlZGl0cyA9IDA7XG4gICAgdGhpcy51cGdyYWRlcyA9IGNyZWF0ZUluaXRpYWxVcGdyYWRlcygpO1xuICAgIHRoaXMuc3RhcnRSb3VuZCgwKTtcbiAgfVxuXG4gIHB1YmxpYyByZXRyeVJvdW5kKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRSb3VuZCh0aGlzLnJvdW5kSW5kZXgpO1xuICB9XG5cbiAgcHVibGljIG5leHRSb3VuZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5yb3VuZEluZGV4ICsgMSA+PSBST1VORFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnJvdW5kSW5kZXggKz0gMTtcbiAgICB0aGlzLnN0YXJ0Um91bmQodGhpcy5yb3VuZEluZGV4KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRSb3VuZChpZHg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucm91bmRJbmRleCA9IGlkeDtcbiAgICBjb25zdCBjZmcgPSB0aGlzLmdldEN1cnJlbnRSb3VuZCgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZmFpbFJlYXNvbiA9IG51bGw7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnlpZWxkQ291bnQgPSAwO1xuICAgIHRoaXMudGltZUxlZnQgPSBjZmcuZHVyYXRpb25TZWM7XG4gICAgdGhpcy5oZWF0ID0gMTQ7XG4gICAgdGhpcy5tdWx0aXBsaWVyID0gMS4wO1xuICAgIHRoaXMubXVsdGlwbGllclRpbWVMZWZ0ID0gMDtcbiAgICB0aGlzLmVmZmVjdGl2ZUNvbGxpc2lvbnMgPSAwO1xuICAgIHRoaXMuaW5lZmZlY3RpdmVDb2xsaXNpb25zID0gMDtcbiAgICB0aGlzLmltcHVyaXRpZXNaYXBwZWQgPSAwO1xuICAgIHRoaXMubGFzdFJvdW5kQm9udXMgPSAwO1xuXG4gICAgdGhpcy50YXJnZXRDb250cm9scyA9IHtcbiAgICAgIHRlbXBlcmF0dXJlOiA0NixcbiAgICAgIGNvbmNlbnRyYXRpb246IDU1LFxuICAgICAgY2F0YWx5c3Q6IDMwLFxuICAgIH07XG4gICAgdGhpcy5jb250cm9scyA9IHsgLi4udGhpcy50YXJnZXRDb250cm9scyB9O1xuXG4gICAgdGhpcy5zb2xpZFNwYXduVGltZXIgPSBjZmcuc29saWRSZXNwYXduU2VjO1xuICAgIHRoaXMuaW1wdXJpdHlTcGF3blRpbWVyID0gTWF0aC5tYXgoNC41LCBjZmcuaW1wdXJpdHlJbnRlcnZhbFNlYyAqIDAuNik7XG4gICAgdGhpcy5hdXRvQ3J1c2hUaW1lciA9IE1hdGgubWF4KDIuMiwgNi4wIC0gdGhpcy51cGdyYWRlcy5hdXRvQ3J1c2hlciAqIDEuNCk7XG5cbiAgICB0aGlzLmNsZWFyRW50aXRpZXMoKTtcblxuICAgIC8vIFNlZWQgaW5pdGlhbCByZWFjdGFudHMgKyBzb2xpZCBjaHVua3NcbiAgICBjb25zdCB0YXJnZXRSZWFjdGFudHMgPSB0aGlzLmdldERlc2lyZWRSZWFjdGFudENvdW50KCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0YXJnZXRSZWFjdGFudHM7IGkrKykge1xuICAgICAgdGhpcy5zcGF3blBhcnRpY2xlKGkgJSAyID09PSAwID8gJ0EnIDogJ0InKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjZmcuaW5pdGlhbFNvbGlkczsgaSsrKSB7XG4gICAgICB0aGlzLnNwYXduU29saWRDaHVuaygzKTtcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwcml2YXRlIHNlZWRBdHRyYWN0Q2hhbWJlcigpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyRW50aXRpZXMoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZShpICUgMiA9PT0gMCA/ICdBJyA6ICdCJyk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICB0aGlzLnNwYXduU29saWRDaHVuaygzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFyRW50aXRpZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBwLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICBwLnJpbmc/LmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mbHllcnMpIHtcbiAgICAgIGYuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5mbHllcnMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jdWVzKSB7XG4gICAgICBjLnRleHQuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmN1ZXMgPSBbXTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMuZGVja1NwYXJrcyA9IFtdO1xuICAgIHRoaXMucmluZ3MgPSBbXTtcbiAgICB0aGlzLmxhc2VycyA9IFtdO1xuICB9XG5cbiAgcHVibGljIHNldENvbnRyb2xzKHBhcnRpYWw6IFBhcnRpYWw8Q2hhbWJlckNvbnRyb2xzPik6IHZvaWQge1xuICAgIGlmICh0eXBlb2YgcGFydGlhbC50ZW1wZXJhdHVyZSA9PT0gJ251bWJlcicpIHtcbiAgICAgIHRoaXMudGFyZ2V0Q29udHJvbHMudGVtcGVyYXR1cmUgPSBQaGFzZXIuTWF0aC5DbGFtcChwYXJ0aWFsLnRlbXBlcmF0dXJlLCAwLCAxMDApO1xuICAgIH1cbiAgICBpZiAodHlwZW9mIHBhcnRpYWwuY29uY2VudHJhdGlvbiA9PT0gJ251bWJlcicpIHtcbiAgICAgIHRoaXMudGFyZ2V0Q29udHJvbHMuY29uY2VudHJhdGlvbiA9IFBoYXNlci5NYXRoLkNsYW1wKHBhcnRpYWwuY29uY2VudHJhdGlvbiwgMTUsIDEwMCk7XG4gICAgfVxuICAgIGlmICh0eXBlb2YgcGFydGlhbC5jYXRhbHlzdCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHRoaXMudGFyZ2V0Q29udHJvbHMuY2F0YWx5c3QgPSBQaGFzZXIuTWF0aC5DbGFtcChwYXJ0aWFsLmNhdGFseXN0LCAwLCAxMDApO1xuICAgIH1cbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgOTApO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHVibGljIGJ1eVVwZ3JhZGUoaWQ6IFVwZ3JhZGVJZCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGRlZiA9IFVQR1JBREVTLmZpbmQoKHUpID0+IHUuaWQgPT09IGlkKTtcbiAgICBpZiAoIWRlZikgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGN1ciA9IHRoaXMudXBncmFkZXNbaWRdO1xuICAgIGlmIChjdXIgPj0gZGVmLm1heExldmVsKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY29zdCA9IGdldFVwZ3JhZGVDb3N0KGRlZiwgY3VyKTtcbiAgICBpZiAodGhpcy5jcmVkaXRzIDwgY29zdCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuY3JlZGl0cyAtPSBjb3N0O1xuICAgIHRoaXMudXBncmFkZXNbaWRdID0gY3VyICsgMTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VwZ3JhZGUnKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0RGVzaXJlZFJlYWN0YW50Q291bnQoKTogbnVtYmVyIHtcbiAgICAvLyAxNSUuLjEwMCUgLT4gMTAuLjM0IHJlYWN0YW50IG1vbGVjdWxlc1xuICAgIHJldHVybiBNYXRoLnJvdW5kKDYgKyAodGhpcy5jb250cm9scy5jb25jZW50cmF0aW9uIC8gMTAwKSAqIDI4KTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0VGFyZ2V0U3BlZWQoKTogbnVtYmVyIHtcbiAgICAvLyBUZW1wZXJhdHVyZSAwLi4xMDAgLT4gYmFzZSBzcGVlZCA5NS4uMzUwIHB4L3NcbiAgICByZXR1cm4gOTUgKyAodGhpcy5jb250cm9scy50ZW1wZXJhdHVyZSAvIDEwMCkgKiAyNTU7XG4gIH1cblxuICBwcml2YXRlIGdldEVmZmVjdGl2ZUVhKCk6IG51bWJlciB7XG4gICAgY29uc3QgY2ZnID0gdGhpcy5nZXRDdXJyZW50Um91bmQoKTtcbiAgICBjb25zdCBjYXRGYWN0b3IgPSB0aGlzLmNvbnRyb2xzLmNhdGFseXN0IC8gMTAwO1xuICAgIGNvbnN0IG1hdHJpeEJvbnVzID0gMSArIHRoaXMudXBncmFkZXMuY2F0YWx5c3RNYXRyaXggKiAwLjE0O1xuICAgIC8vIENhdGFseXN0IGxvd2VycyBhY3RpdmF0aW9uIGVuZXJneSBiYXJyaWVyIHNpZ25pZmljYW50bHkgKHVwIHRvIH40NiUgcmVkdWN0aW9uKVxuICAgIGNvbnN0IHJlZHVjdGlvbiA9IE1hdGgubWluKDAuNTYsIGNhdEZhY3RvciAqIDAuMzYgKiBtYXRyaXhCb251cyk7XG4gICAgcmV0dXJuIE1hdGgubWF4KDE4LCBjZmcuYmFzZUVhICogKDEgLSByZWR1Y3Rpb24pKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QXZnS0VOb3JtYWxpemVkKCk6IG51bWJlciB7XG4gICAgLy8gTWFwcyB0ZW1wZXJhdHVyZSAwLi4xMDAgcGx1cyBib29zdCB0byAxNC4uOTggc2NhbGUgbWF0Y2hpbmcgRWEgbWV0ZXJcbiAgICBjb25zdCBib29zdEFkZCA9IHRoaXMubXVsdGlwbGllciA+IDEgPyAxMCA6IDA7XG4gICAgcmV0dXJuIFBoYXNlci5NYXRoLkNsYW1wKDE2ICsgdGhpcy5jb250cm9scy50ZW1wZXJhdHVyZSAqIDAuOCArIGJvb3N0QWRkLCAwLCAxMDApO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRQYXJ0aWNsZVNjYWxlKGtpbmQ6IFBhcnRpY2xlS2luZCwgc29saWRUaWVyID0gMyk6IG51bWJlciB7XG4gICAgY29uc3QgYmFzZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHRoaXMuY2hhbWJlclJlY3Qud2lkdGgsIHRoaXMuY2hhbWJlclJlY3QuaGVpZ2h0KSAvIDU2MCwgMC43MiwgMS4wOCk7XG4gICAgaWYgKGtpbmQgPT09ICdTT0xJRCcpIHtcbiAgICAgIGlmIChzb2xpZFRpZXIgPT09IDMpIHJldHVybiAwLjIxICogYmFzZTtcbiAgICAgIGlmIChzb2xpZFRpZXIgPT09IDIpIHJldHVybiAwLjE1ICogYmFzZTtcbiAgICAgIHJldHVybiAwLjEwNSAqIGJhc2U7XG4gICAgfVxuICAgIGlmIChraW5kID09PSAnSU1QVVJJVFknKSByZXR1cm4gMC4xOCAqIGJhc2U7XG4gICAgcmV0dXJuIDAuMTQ1ICogYmFzZTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25QYXJ0aWNsZShraW5kOiAnQScgfCAnQicpOiB2b2lkIHtcbiAgICBjb25zdCBzY2FsZSA9IHRoaXMuZ2V0UGFydGljbGVTY2FsZShraW5kKTtcbiAgICBjb25zdCByYWRpdXMgPSAxMTIgKiBzY2FsZTtcbiAgICBjb25zdCBtYXJnaW4gPSByYWRpdXMgKyAxMDtcbiAgICBjb25zdCB4ID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKFxuICAgICAgdGhpcy5jaGFtYmVyUmVjdC5sZWZ0ICsgbWFyZ2luLFxuICAgICAgdGhpcy5jaGFtYmVyUmVjdC5yaWdodCAtIG1hcmdpblxuICAgICk7XG4gICAgY29uc3QgeSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbihcbiAgICAgIHRoaXMuY2hhbWJlclJlY3QudG9wICsgbWFyZ2luLFxuICAgICAgdGhpcy5jaGFtYmVyUmVjdC5ib3R0b20gLSBtYXJnaW5cbiAgICApO1xuICAgIGNvbnN0IHNwZCA9IHRoaXMuZ2V0VGFyZ2V0U3BlZWQoKSAqIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjgyLCAxLjE4KTtcbiAgICBjb25zdCBkaXIgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpO1xuXG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh4LCB5LCBraW5kID09PSAnQScgPyAncmVhY3RhbnRfYScgOiAncmVhY3RhbnRfYicpXG4gICAgICAuc2V0U2NhbGUoc2NhbGUpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0UGFydGljbGVJZCsrLFxuICAgICAga2luZCxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdng6IE1hdGguY29zKGRpcikgKiBzcGQsXG4gICAgICB2eTogTWF0aC5zaW4oZGlyKSAqIHNwZCxcbiAgICAgIGFuZ2xlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpLFxuICAgICAgYW5nVmVsOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTIuNiwgMi42KSxcbiAgICAgIHJhZGl1cyxcbiAgICAgIHNvbGlkVGllcjogMCxcbiAgICAgIGNvb2xkb3duOiAwLjI1LFxuICAgICAgc3ByaXRlLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNvbGlkQ2h1bmsodGllcjogbnVtYmVyLCB4PzogbnVtYmVyLCB5PzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2NhbGUgPSB0aGlzLmdldFBhcnRpY2xlU2NhbGUoJ1NPTElEJywgdGllcik7XG4gICAgY29uc3QgcmFkaXVzID0gMTE1ICogc2NhbGU7XG4gICAgY29uc3QgbWFyZ2luID0gcmFkaXVzICsgMTQ7XG4gICAgY29uc3QgcHggPVxuICAgICAgeCA/P1xuICAgICAgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKFxuICAgICAgICB0aGlzLmNoYW1iZXJSZWN0LmxlZnQgKyBtYXJnaW4sXG4gICAgICAgIHRoaXMuY2hhbWJlclJlY3QucmlnaHQgLSBtYXJnaW5cbiAgICAgICk7XG4gICAgY29uc3QgcHkgPVxuICAgICAgeSA/P1xuICAgICAgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKFxuICAgICAgICB0aGlzLmNoYW1iZXJSZWN0LnRvcCArIG1hcmdpbixcbiAgICAgICAgdGhpcy5jaGFtYmVyUmVjdC5ib3R0b20gLSBtYXJnaW5cbiAgICAgICk7XG4gICAgY29uc3QgYmFzZVNwZCA9IHRpZXIgPT09IDMgPyAzNiA6IHRpZXIgPT09IDIgPyA3OCA6IDE0NTtcbiAgICBjb25zdCBkaXIgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpO1xuXG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShweCwgcHksICdzb2xpZF9jaHVuaycpXG4gICAgICAuc2V0U2NhbGUoc2NhbGUpXG4gICAgICAuc2V0RGVwdGgoOSk7XG5cbiAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRQYXJ0aWNsZUlkKyssXG4gICAgICBraW5kOiAnU09MSUQnLFxuICAgICAgeDogcHgsXG4gICAgICB5OiBweSxcbiAgICAgIHZ4OiBNYXRoLmNvcyhkaXIpICogYmFzZVNwZCxcbiAgICAgIHZ5OiBNYXRoLnNpbihkaXIpICogYmFzZVNwZCxcbiAgICAgIGFuZ2xlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpLFxuICAgICAgYW5nVmVsOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTEuMiwgMS4yKSxcbiAgICAgIHJhZGl1cyxcbiAgICAgIHNvbGlkVGllcjogdGllcixcbiAgICAgIGNvb2xkb3duOiAwLjIsXG4gICAgICBzcHJpdGUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduSW1wdXJpdHkoKTogdm9pZCB7XG4gICAgY29uc3Qgc2NhbGUgPSB0aGlzLmdldFBhcnRpY2xlU2NhbGUoJ0lNUFVSSVRZJyk7XG4gICAgY29uc3QgcmFkaXVzID0gMTA0ICogc2NhbGU7XG4gICAgLy8gRW50ZXIgZnJvbSBvbmUgb2YgdGhlIDQgZWRnZXNcbiAgICBjb25zdCBlZGdlID0gUGhhc2VyLk1hdGguQmV0d2VlbigwLCAzKTtcbiAgICBsZXQgeCA9IHRoaXMuY2hhbWJlclJlY3QuY2VudGVyWDtcbiAgICBsZXQgeSA9IHRoaXMuY2hhbWJlclJlY3QuY2VudGVyWTtcbiAgICBpZiAoZWRnZSA9PT0gMCkge1xuICAgICAgeCA9IHRoaXMuY2hhbWJlclJlY3QubGVmdCArIHJhZGl1cyArIDg7XG4gICAgICB5ID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKHRoaXMuY2hhbWJlclJlY3QudG9wICsgMzAsIHRoaXMuY2hhbWJlclJlY3QuYm90dG9tIC0gMzApO1xuICAgIH0gZWxzZSBpZiAoZWRnZSA9PT0gMSkge1xuICAgICAgeCA9IHRoaXMuY2hhbWJlclJlY3QucmlnaHQgLSByYWRpdXMgLSA4O1xuICAgICAgeSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbih0aGlzLmNoYW1iZXJSZWN0LnRvcCArIDMwLCB0aGlzLmNoYW1iZXJSZWN0LmJvdHRvbSAtIDMwKTtcbiAgICB9IGVsc2UgaWYgKGVkZ2UgPT09IDIpIHtcbiAgICAgIHggPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4odGhpcy5jaGFtYmVyUmVjdC5sZWZ0ICsgMzAsIHRoaXMuY2hhbWJlclJlY3QucmlnaHQgLSAzMCk7XG4gICAgICB5ID0gdGhpcy5jaGFtYmVyUmVjdC50b3AgKyByYWRpdXMgKyA4O1xuICAgIH0gZWxzZSB7XG4gICAgICB4ID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKHRoaXMuY2hhbWJlclJlY3QubGVmdCArIDMwLCB0aGlzLmNoYW1iZXJSZWN0LnJpZ2h0IC0gMzApO1xuICAgICAgeSA9IHRoaXMuY2hhbWJlclJlY3QuYm90dG9tIC0gcmFkaXVzIC0gODtcbiAgICB9XG5cbiAgICBjb25zdCB0b0NlbnRlciA9IE1hdGguYXRhbjIodGhpcy5jaGFtYmVyUmVjdC5jZW50ZXJZIC0geSwgdGhpcy5jaGFtYmVyUmVjdC5jZW50ZXJYIC0geCk7XG4gICAgY29uc3Qgc3BkID0gNzIgKyB0aGlzLnJvdW5kSW5kZXggKiAxMDtcblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHgsIHksICdpbXB1cml0eScpLnNldFNjYWxlKHNjYWxlKS5zZXREZXB0aCgxNCk7XG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKHgsIHksIHJhZGl1cyArIDEwKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4OGNmZjJlLCAwLjcpXG4gICAgICAuc2V0RGVwdGgoMTMpO1xuXG4gICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0UGFydGljbGVJZCsrLFxuICAgICAga2luZDogJ0lNUFVSSVRZJyxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdng6IE1hdGguY29zKHRvQ2VudGVyKSAqIHNwZCxcbiAgICAgIHZ5OiBNYXRoLnNpbih0b0NlbnRlcikgKiBzcGQsXG4gICAgICBhbmdsZTogMCxcbiAgICAgIGFuZ1ZlbDogMi4yLFxuICAgICAgcmFkaXVzLFxuICAgICAgc29saWRUaWVyOiAwLFxuICAgICAgY29vbGRvd246IDAsXG4gICAgICBzcHJpdGUsXG4gICAgICByaW5nLFxuICAgIH0pO1xuXG4gICAgdGhpcy5yaW5ncy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgcjogcmFkaXVzLFxuICAgICAgbWF4UjogcmFkaXVzICsgNDYsXG4gICAgICBsaWZlOiAwLjQ1LFxuICAgICAgbWF4TGlmZTogMC40NSxcbiAgICAgIGNvbG9yOiAweDhjZmYyZSxcbiAgICAgIGxpbmVXaWR0aDogMi41LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNydXNoU29saWRzKHRhcmdldD86IFNpbVBhcnRpY2xlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBjYW5kaWRhdGVzID0gdGFyZ2V0XG4gICAgICA/IFt0YXJnZXRdXG4gICAgICA6IHRoaXMucGFydGljbGVzLmZpbHRlcigocCkgPT4gcC5raW5kID09PSAnU09MSUQnICYmIHAuc29saWRUaWVyID4gMSk7XG5cbiAgICBpZiAoY2FuZGlkYXRlcy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIC8vIENydXNoIHVwIHRvIDIgY2h1bmtzIHBlciBwcmVzcyAob3IgdGhlIHRhcHBlZCBjaHVuaylcbiAgICBjb25zdCB0b0NydXNoID0gdGFyZ2V0ID8gY2FuZGlkYXRlcyA6IGNhbmRpZGF0ZXMuc2xpY2UoMCwgMiArIE1hdGguZmxvb3IodGhpcy51cGdyYWRlcy5hdXRvQ3J1c2hlciAvIDIpKTtcbiAgICBsZXQgY3J1c2hlZEFueSA9IGZhbHNlO1xuXG4gICAgZm9yIChjb25zdCBjaHVuayBvZiB0b0NydXNoKSB7XG4gICAgICBjb25zdCBpZHggPSB0aGlzLnBhcnRpY2xlcy5pbmRleE9mKGNodW5rKTtcbiAgICAgIGlmIChpZHggPT09IC0xKSBjb250aW51ZTtcbiAgICAgIGNydXNoZWRBbnkgPSB0cnVlO1xuICAgICAgY29uc3QgY3ggPSBjaHVuay54O1xuICAgICAgY29uc3QgY3kgPSBjaHVuay55O1xuICAgICAgY29uc3QgbmV4dFRpZXIgPSBNYXRoLm1heCgxLCBjaHVuay5zb2xpZFRpZXIgLSAxKTtcbiAgICAgIGNvbnN0IGNvdW50ID0gbmV4dFRpZXIgPT09IDIgPyAyIDogMyArICh0aGlzLnVwZ3JhZGVzLmF1dG9DcnVzaGVyID4gMCA/IDEgOiAwKTtcblxuICAgICAgY2h1bmsuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGNodW5rLnJpbmc/LmRlc3Ryb3koKTtcbiAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpZHgsIDEpO1xuXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMC4zLCAwLjMpO1xuICAgICAgICBjb25zdCBvZmZzZXQgPSAxNDtcbiAgICAgICAgdGhpcy5zcGF3blNvbGlkQ2h1bmsoXG4gICAgICAgICAgbmV4dFRpZXIsXG4gICAgICAgICAgUGhhc2VyLk1hdGguQ2xhbXAoY3ggKyBNYXRoLmNvcyhhbmcpICogb2Zmc2V0LCB0aGlzLmNoYW1iZXJSZWN0LmxlZnQgKyAxNiwgdGhpcy5jaGFtYmVyUmVjdC5yaWdodCAtIDE2KSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5DbGFtcChjeSArIE1hdGguc2luKGFuZykgKiBvZmZzZXQsIHRoaXMuY2hhbWJlclJlY3QudG9wICsgMTYsIHRoaXMuY2hhbWJlclJlY3QuYm90dG9tIC0gMTYpXG4gICAgICAgICk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZW1pdFNwYXJrcyhjeCwgY3ksIDEyLCAweGZmYWEyYik7XG4gICAgICB0aGlzLnJpbmdzLnB1c2goe1xuICAgICAgICB4OiBjeCxcbiAgICAgICAgeTogY3ksXG4gICAgICAgIHI6IDEwLFxuICAgICAgICBtYXhSOiA1NCxcbiAgICAgICAgbGlmZTogMC4zLFxuICAgICAgICBtYXhMaWZlOiAwLjMsXG4gICAgICAgIGNvbG9yOiAweGZmYWEyYixcbiAgICAgICAgbGluZVdpZHRoOiAyLjUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAoY3J1c2hlZEFueSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjcnVzaCcsIDgwKTtcbiAgICAgIHRoaXMuc3Bhd25DdWUoXG4gICAgICAgIHRvQ3J1c2hbMF0ueCxcbiAgICAgICAgdG9DcnVzaFswXS55IC0gMTIsXG4gICAgICAgICcrU1VSRkFDRSBBUkVBJyxcbiAgICAgICAgJyNmZmNhNTcnXG4gICAgICApO1xuICAgICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHphcEltcHVyaXR5KHRhcmdldD86IFNpbVBhcnRpY2xlKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBpbXAgPSB0YXJnZXQgPz8gdGhpcy5wYXJ0aWNsZXMuZmluZCgocCkgPT4gcC5raW5kID09PSAnSU1QVVJJVFknKTtcbiAgICBpZiAoIWltcCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgaWR4ID0gdGhpcy5wYXJ0aWNsZXMuaW5kZXhPZihpbXApO1xuICAgIGlmIChpZHggPT09IC0xKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBpeCA9IGltcC54O1xuICAgIGNvbnN0IGl5ID0gaW1wLnk7XG4gICAgaW1wLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgaW1wLnJpbmc/LmRlc3Ryb3koKTtcbiAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaWR4LCAxKTtcblxuICAgIC8vIE5lb24gY3lhbiB6YXAgbGFzZXIgZnJvbSBib3R0b20gb2JzZXJ2YXRpb24gZGVjayBjZW50ZXIgdG8gaW1wdXJpdHlcbiAgICB0aGlzLmxhc2Vycy5wdXNoKHtcbiAgICAgIHgxOiB0aGlzLmNoYW1iZXJSZWN0LmNlbnRlclgsXG4gICAgICB5MTogdGhpcy5jaGFtYmVyUmVjdC5ib3R0b20gKyA4LFxuICAgICAgeDI6IGl4LFxuICAgICAgeTI6IGl5LFxuICAgICAgbGlmZTogMC4yNCxcbiAgICAgIG1heExpZmU6IDAuMjQsXG4gICAgfSk7XG5cbiAgICAvLyBUcmlnZ2VyIDIuMHggQ3lhbiBFZmZpY2llbmN5IFNwZWVkIE11bHRpcGxpZXIgKyBjeWFuIHNwYXJrIHNob3dlciBhY3Jvc3MgZGVjayFcbiAgICB0aGlzLmltcHVyaXRpZXNaYXBwZWQgKz0gMTtcbiAgICBjb25zdCBib251c0R1cmF0aW9uID0gNy4wICsgdGhpcy51cGdyYWRlcy5pbXB1cml0eVNjYW5uZXIgKiAyLjU7XG4gICAgdGhpcy5tdWx0aXBsaWVyID0gMi4wO1xuICAgIHRoaXMubXVsdGlwbGllclRpbWVMZWZ0ID0gTWF0aC5tYXgodGhpcy5tdWx0aXBsaWVyVGltZUxlZnQsIGJvbnVzRHVyYXRpb24pO1xuXG4gICAgY29uc3QgY3JlZGl0UmV3YXJkID0gMjUgKyB0aGlzLnVwZ3JhZGVzLmltcHVyaXR5U2Nhbm5lciAqIDE1O1xuICAgIHRoaXMuY3JlZGl0cyArPSBjcmVkaXRSZXdhcmQ7XG4gICAgdGhpcy5zY29yZSArPSAxMjA7XG5cbiAgICB0aGlzLmVtaXRTcGFya3MoaXgsIGl5LCAyNiwgMHgwMGYwZmYpO1xuICAgIHRoaXMuZW1pdFNwYXJrcyhpeCwgaXksIDEyLCAweDhjZmYyZSk7XG4gICAgdGhpcy5yaW5ncy5wdXNoKHtcbiAgICAgIHg6IGl4LFxuICAgICAgeTogaXksXG4gICAgICByOiA4LFxuICAgICAgbWF4UjogODgsXG4gICAgICBsaWZlOiAwLjQyLFxuICAgICAgbWF4TGlmZTogMC40MixcbiAgICAgIGNvbG9yOiAweDAwZjBmZixcbiAgICAgIGxpbmVXaWR0aDogMy41LFxuICAgIH0pO1xuICAgIHRoaXMudHJpZ2dlckRlY2tDeWFuU2hvd2VyKDQ4KTtcbiAgICB0aGlzLnNwYXduQ3VlKGl4LCBpeSAtIDE2LCBgMi4weCBCT09TVCEgKyR7Y3JlZGl0UmV3YXJkfSBDUmAsICcjMDBmMGZmJyk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCd6YXAnLCAxMjApO1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoMTgpO1xuICAgIH1cbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ2hhbWJlclRhcCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5jaGFtYmVyUmVjdC5jb250YWlucyh4LCB5KSkgcmV0dXJuO1xuXG4gICAgLy8gMS4gUHJpb3JpdGl6ZSByb2d1ZSBpbXB1cml0aWVzIHdpdGggZ2VuZXJvdXMgdG91Y2ggdGFyZ2V0ICg+PSA0NHB4IHJhZGl1cylcbiAgICBsZXQgYmVzdEltcDogU2ltUGFydGljbGUgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdEltcERpc3QgPSA1MjtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGlmIChwLmtpbmQgIT09ICdJTVBVUklUWScpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oeCwgeSwgcC54LCBwLnkpO1xuICAgICAgaWYgKGQgPCBiZXN0SW1wRGlzdCkge1xuICAgICAgICBiZXN0SW1wRGlzdCA9IGQ7XG4gICAgICAgIGJlc3RJbXAgPSBwO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYmVzdEltcCkge1xuICAgICAgdGhpcy56YXBJbXB1cml0eShiZXN0SW1wKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAyLiBPdGhlcndpc2UgY2hlY2sgaWYgcGxheWVyIHRhcHBlZCBhIGNydXNoYWJsZSBzb2xpZCBjaHVua1xuICAgIGxldCBiZXN0U29saWQ6IFNpbVBhcnRpY2xlIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3RTb2xpZERpc3QgPSA0ODtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGlmIChwLmtpbmQgIT09ICdTT0xJRCcgfHwgcC5zb2xpZFRpZXIgPD0gMSkgY29udGludWU7XG4gICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih4LCB5LCBwLngsIHAueSk7XG4gICAgICBpZiAoZCA8IGJlc3RTb2xpZERpc3QpIHtcbiAgICAgICAgYmVzdFNvbGlkRGlzdCA9IGQ7XG4gICAgICAgIGJlc3RTb2xpZCA9IHA7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChiZXN0U29saWQpIHtcbiAgICAgIHRoaXMuY3J1c2hTb2xpZHMoYmVzdFNvbGlkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVtaXRTcGFya3MoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIsIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGlmICh0aGlzLnNwYXJrcy5sZW5ndGggPiAyNjApIHRoaXMuc3BhcmtzLnNoaWZ0KCk7XG4gICAgICBjb25zdCBhbmcgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY29uc3Qgc3BkID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDYwLCAyNjApO1xuICAgICAgY29uc3QgbWF4TGlmZSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjIyLCAwLjU1KTtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIGxpZmU6IG1heExpZmUsXG4gICAgICAgIG1heExpZmUsXG4gICAgICAgIHNpemU6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyLCA0LjUpLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgZ3Jhdml0eTogMCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckRlY2tDeWFuU2hvd2VyKGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5kZWNrU3BhcmtzLmxlbmd0aCA+IDIyMCkgdGhpcy5kZWNrU3BhcmtzLnNoaWZ0KCk7XG4gICAgICBjb25zdCBtYXhMaWZlID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuNywgMS40NSk7XG4gICAgICB0aGlzLmRlY2tTcGFya3MucHVzaCh7XG4gICAgICAgIHg6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyMCwgdyAtIDIwKSxcbiAgICAgICAgeTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEwLCBoICogMC4yNSksXG4gICAgICAgIHZ4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTU1LCA1NSksXG4gICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMTIwLCAzMDApLFxuICAgICAgICBsaWZlOiBtYXhMaWZlLFxuICAgICAgICBtYXhMaWZlLFxuICAgICAgICBzaXplOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMi41LCA1LjUpLFxuICAgICAgICBjb2xvcjogaSAlIDMgPT09IDAgPyAweGZmZmZmZiA6IDB4MDBmMGZmLFxuICAgICAgICBncmF2aXR5OiAxOTAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ3VlKHg6IG51bWJlciwgeTogbnVtYmVyLCBtc2c6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLmN1ZXMubGVuZ3RoID4gMTQpIHtcbiAgICAgIGNvbnN0IG9sZCA9IHRoaXMuY3Vlcy5zaGlmdCgpO1xuICAgICAgb2xkPy50ZXh0LmRlc3Ryb3koKTtcbiAgICB9XG4gICAgY29uc3QgdGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBtc2csIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDUwODEyJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDMwKTtcblxuICAgIHRoaXMuY3Vlcy5wdXNoKHtcbiAgICAgIHRleHQsXG4gICAgICB2eTogLTM2LFxuICAgICAgbGlmZTogMC44NSxcbiAgICAgIG1heExpZmU6IDAuODUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUHJvZHVjdEZseWVyKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh4LCB5LCAncHJvZHVjdF9jcnlzdGFsJylcbiAgICAgIC5zZXRTY2FsZSgwLjE0KVxuICAgICAgLnNldERlcHRoKDE4KTtcbiAgICB0aGlzLmZseWVycy5wdXNoKHtcbiAgICAgIHNwcml0ZSxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdng6ICh0aGlzLmNoYW1iZXJSZWN0LmNlbnRlclggLSB4KSAqIDEuMSxcbiAgICAgIHZ5OiAtMTcwLFxuICAgICAgbGlmZTogMC41NSxcbiAgICAgIG1heExpZmU6IDAuNTUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGFNcyAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMucG9sbEdhbWVwYWQoZHQpO1xuICAgIHRoaXMuaGFuZGxlS2V5Ym9hcmQoKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB0aGlzLnJlbmRlck92ZXJsYXlHcmFwaGljcygpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBEZXRlcm1pbmlzdGljKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSAxIC8gNjA7XG4gICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgIHdoaWxlIChyZW1haW5pbmcgPiAwLjAwMDEpIHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtYWluaW5nKTtcbiAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgIH1cbiAgICB0aGlzLnJlbmRlck92ZXJsYXlHcmFwaGljcygpO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlib2FyZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNwYWNlS2V5ICYmIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLnNwYWNlS2V5KSkge1xuICAgICAgdGhpcy5jcnVzaFNvbGlkcygpO1xuICAgIH1cbiAgICBpZiAodGhpcy56S2V5ICYmIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLnpLZXkpKSB7XG4gICAgICB0aGlzLnphcEltcHVyaXR5KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciA9PT0gJ3VuZGVmaW5lZCcgfHwgIW5hdmlnYXRvci5nZXRHYW1lcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgICBjb25zdCBncCA9IHBhZHM/LlswXTtcbiAgICBpZiAoIWdwKSByZXR1cm47XG5cbiAgICBjb25zdCBkZWFkem9uZSA9IDAuMjI7XG4gICAgY29uc3QgbHggPSBNYXRoLmFicyhncC5heGVzWzBdID8/IDApID4gZGVhZHpvbmUgPyBncC5heGVzWzBdIDogMDtcbiAgICBjb25zdCBseSA9IE1hdGguYWJzKGdwLmF4ZXNbMV0gPz8gMCkgPiBkZWFkem9uZSA/IGdwLmF4ZXNbMV0gOiAwO1xuICAgIGlmIChseSAhPT0gMCkge1xuICAgICAgdGhpcy50YXJnZXRDb250cm9scy50ZW1wZXJhdHVyZSA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgICB0aGlzLnRhcmdldENvbnRyb2xzLnRlbXBlcmF0dXJlIC0gbHkgKiA1NSAqIGR0LFxuICAgICAgICAwLFxuICAgICAgICAxMDBcbiAgICAgICk7XG4gICAgfVxuICAgIGlmIChseCAhPT0gMCkge1xuICAgICAgdGhpcy50YXJnZXRDb250cm9scy5jb25jZW50cmF0aW9uID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICAgIHRoaXMudGFyZ2V0Q29udHJvbHMuY29uY2VudHJhdGlvbiArIGx4ICogNTUgKiBkdCxcbiAgICAgICAgMTUsXG4gICAgICAgIDEwMFxuICAgICAgKTtcbiAgICB9XG4gICAgaWYgKGdwLmJ1dHRvbnNbNF0/LnByZXNzZWQpIHtcbiAgICAgIHRoaXMudGFyZ2V0Q29udHJvbHMuY2F0YWx5c3QgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnRhcmdldENvbnRyb2xzLmNhdGFseXN0IC0gNjAgKiBkdCwgMCwgMTAwKTtcbiAgICB9XG4gICAgaWYgKGdwLmJ1dHRvbnNbNV0/LnByZXNzZWQpIHtcbiAgICAgIHRoaXMudGFyZ2V0Q29udHJvbHMuY2F0YWx5c3QgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnRhcmdldENvbnRyb2xzLmNhdGFseXN0ICsgNjAgKiBkdCwgMCwgMTAwKTtcbiAgICB9XG5cbiAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuZ2FtZXBhZENvb2xkb3duIC0gZHQpO1xuICAgIGlmICh0aGlzLmdhbWVwYWRDb29sZG93biA8PSAwKSB7XG4gICAgICBpZiAoZ3AuYnV0dG9uc1swXT8ucHJlc3NlZCkge1xuICAgICAgICB0aGlzLmNydXNoU29saWRzKCk7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4yODtcbiAgICAgIH0gZWxzZSBpZiAoZ3AuYnV0dG9uc1sxXT8ucHJlc3NlZCB8fCBncC5idXR0b25zWzJdPy5wcmVzc2VkKSB7XG4gICAgICAgIHRoaXMuemFwSW1wdXJpdHkoKTtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjI4O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIEFsd2F5cyBhbmltYXRlIHZpc3VhbCBwYXJ0aWNsZXMgKGV2ZW4gb24gdGl0bGUgc2NyZWVuIGZvciBsaXZlIGJhY2tkcm9wKVxuICAgIHRoaXMudXBkYXRlVmZ4KGR0KTtcblxuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnN0ZXBBdHRyYWN0UGFydGljbGVzKGR0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGNmZyA9IHRoaXMuZ2V0Q3VycmVudFJvdW5kKCk7XG5cbiAgICAvLyBTbW9vdGggZGlhbCBpbnRlcnBvbGF0aW9uIChQcmVjaXNpb24gRGlhbHMgdXBncmFkZSBhY2NlbGVyYXRlcyByZXNwb25zZSlcbiAgICBjb25zdCBkaWFsU3BlZWQgPSA1LjUgKyB0aGlzLnVwZ3JhZGVzLnByZWNpc2lvbkRpYWxzICogMy41O1xuICAgIGNvbnN0IGFscGhhID0gTWF0aC5taW4oMSwgZGlhbFNwZWVkICogZHQpO1xuICAgIHRoaXMuY29udHJvbHMudGVtcGVyYXR1cmUgPSBQaGFzZXIuTWF0aC5MaW5lYXIoXG4gICAgICB0aGlzLmNvbnRyb2xzLnRlbXBlcmF0dXJlLFxuICAgICAgdGhpcy50YXJnZXRDb250cm9scy50ZW1wZXJhdHVyZSxcbiAgICAgIGFscGhhXG4gICAgKTtcbiAgICB0aGlzLmNvbnRyb2xzLmNvbmNlbnRyYXRpb24gPSBQaGFzZXIuTWF0aC5MaW5lYXIoXG4gICAgICB0aGlzLmNvbnRyb2xzLmNvbmNlbnRyYXRpb24sXG4gICAgICB0aGlzLnRhcmdldENvbnRyb2xzLmNvbmNlbnRyYXRpb24sXG4gICAgICBhbHBoYVxuICAgICk7XG4gICAgdGhpcy5jb250cm9scy5jYXRhbHlzdCA9IFBoYXNlci5NYXRoLkxpbmVhcihcbiAgICAgIHRoaXMuY29udHJvbHMuY2F0YWx5c3QsXG4gICAgICB0aGlzLnRhcmdldENvbnRyb2xzLmNhdGFseXN0LFxuICAgICAgYWxwaGFcbiAgICApO1xuXG4gICAgLy8gVXBkYXRlIGNhdGFseXN0IHBhZCB2aXNpYmlsaXR5ICYgZ2VudGxlIHJvdGF0aW9uXG4gICAgY29uc3QgY2F0QWxwaGEgPSAodGhpcy5jb250cm9scy5jYXRhbHlzdCAvIDEwMCkgKiAwLjg1O1xuICAgIHRoaXMuY2F0YWx5c3RQYWRzLmZvckVhY2goKHBhZCwgaWR4KSA9PiB7XG4gICAgICBwYWQuc2V0QWxwaGEoY2F0QWxwaGEpO1xuICAgICAgcGFkLnJvdGF0aW9uICs9IChpZHggJSAyID09PSAwID8gMC4xNCA6IC0wLjE0KSAqIGR0ICogKDAuMyArIHRoaXMuY29udHJvbHMuY2F0YWx5c3QgLyAxMDApO1xuICAgIH0pO1xuXG4gICAgLy8gQ291bnRkb3duIGRlYWRsaW5lIHRpbWVyXG4gICAgdGhpcy50aW1lTGVmdCA9IE1hdGgubWF4KDAsIHRoaXMudGltZUxlZnQgLSBkdCk7XG4gICAgaWYgKHRoaXMudGltZUxlZnQgPD0gMCAmJiB0aGlzLnlpZWxkQ291bnQgPCBjZmcudGFyZ2V0WWllbGQpIHtcbiAgICAgIHRoaXMudHJpZ2dlckZhaWwoJ2RlYWRsaW5lJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRWZmaWNpZW5jeSBtdWx0aXBsaWVyIGNvdW50ZG93biAmIGNvbnRpbnVvdXMgY3lhbiBzcGFyayBkcml6emxlIHdoaWxlIGFjdGl2ZVxuICAgIGlmICh0aGlzLm11bHRpcGxpZXJUaW1lTGVmdCA+IDApIHtcbiAgICAgIHRoaXMubXVsdGlwbGllclRpbWVMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy5tdWx0aXBsaWVyVGltZUxlZnQgLSBkdCk7XG4gICAgICB0aGlzLmN5YW5TaG93ZXJUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmN5YW5TaG93ZXJUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuY3lhblNob3dlclRpbWVyID0gMC4yMjtcbiAgICAgICAgdGhpcy50cmlnZ2VyRGVja0N5YW5TaG93ZXIoNik7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5tdWx0aXBsaWVyVGltZUxlZnQgPD0gMCkge1xuICAgICAgICB0aGlzLm11bHRpcGxpZXIgPSAxLjA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSGVhdCAvIFByZXNzdXJlIGR5bmFtaWNzXG4gICAgY29uc3QgcmVpbmZvcmNlZEZhY3RvciA9IE1hdGgubWF4KDAuNDIsIDEgLSB0aGlzLnVwZ3JhZGVzLnJlaW5mb3JjZWRDaGFtYmVyICogMC4xOCk7XG4gICAgY29uc3QgY29vbEJvbnVzID0gMSArIHRoaXMudXBncmFkZXMucmVpbmZvcmNlZENoYW1iZXIgKiAwLjI1O1xuICAgIGNvbnN0IHRlbXBPdmVyID0gTWF0aC5tYXgoMCwgdGhpcy5jb250cm9scy50ZW1wZXJhdHVyZSAtIDU4KTtcbiAgICBjb25zdCBjb25jTG9hZCA9IDAuNjUgKyAodGhpcy5jb250cm9scy5jb25jZW50cmF0aW9uIC8gMTAwKSAqIDAuNjU7XG4gICAgY29uc3QgaGVhdEdhaW4gPSBNYXRoLnBvdyh0ZW1wT3ZlciAvIDQyLCAxLjQ1KSAqIDE4LjUgKiBjb25jTG9hZCAqIGNmZy5oZWF0UmF0ZVNjYWxlICogcmVpbmZvcmNlZEZhY3RvcjtcbiAgICBjb25zdCBwYXNzaXZlQ29vbCA9ICh0aGlzLmNvbnRyb2xzLnRlbXBlcmF0dXJlIDwgNTQgPyA5LjUgOiAzLjIpICogY29vbEJvbnVzO1xuICAgIHRoaXMuaGVhdCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuaGVhdCArIChoZWF0R2FpbiAtIHBhc3NpdmVDb29sKSAqIGR0LCAwLCAxMDApO1xuXG4gICAgaWYgKHRoaXMuaGVhdCA+PSA3NSkge1xuICAgICAgdGhpcy5hbGFybVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuYWxhcm1UaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYWxhcm1UaW1lciA9IHRoaXMuaGVhdCA+PSA5MCA/IDAuNDUgOiAwLjk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnYWxhcm0nLCAzNTApO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmhlYXQgPj0gMTAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJFeHBsb3Npb24oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBNYWludGFpbiByZWFjdGFudCBwb3B1bGF0aW9uIG1hdGNoaW5nIENvbmNlbnRyYXRpb24gc2xpZGVyXG4gICAgY29uc3QgZGVzaXJlZFJlYWN0YW50cyA9IHRoaXMuZ2V0RGVzaXJlZFJlYWN0YW50Q291bnQoKTtcbiAgICBjb25zdCBjdXJyZW50UmVhY3RhbnRzID0gdGhpcy5wYXJ0aWNsZXMuZmlsdGVyKChwKSA9PiBwLmtpbmQgPT09ICdBJyB8fCBwLmtpbmQgPT09ICdCJyk7XG4gICAgaWYgKGN1cnJlbnRSZWFjdGFudHMubGVuZ3RoIDwgZGVzaXJlZFJlYWN0YW50cykge1xuICAgICAgY29uc3QgYUNvdW50ID0gY3VycmVudFJlYWN0YW50cy5maWx0ZXIoKHApID0+IHAua2luZCA9PT0gJ0EnKS5sZW5ndGg7XG4gICAgICBjb25zdCBiQ291bnQgPSBjdXJyZW50UmVhY3RhbnRzLmxlbmd0aCAtIGFDb3VudDtcbiAgICAgIHRoaXMuc3Bhd25QYXJ0aWNsZShhQ291bnQgPD0gYkNvdW50ID8gJ0EnIDogJ0InKTtcbiAgICB9IGVsc2UgaWYgKGN1cnJlbnRSZWFjdGFudHMubGVuZ3RoID4gZGVzaXJlZFJlYWN0YW50cyArIDIpIHtcbiAgICAgIGNvbnN0IHJlbSA9IGN1cnJlbnRSZWFjdGFudHNbY3VycmVudFJlYWN0YW50cy5sZW5ndGggLSAxXTtcbiAgICAgIGNvbnN0IGlkeCA9IHRoaXMucGFydGljbGVzLmluZGV4T2YocmVtKTtcbiAgICAgIGlmIChpZHggIT09IC0xKSB7XG4gICAgICAgIHJlbS5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaWR4LCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTb2xpZCBjaHVuayByZXBsZW5pc2htZW50XG4gICAgdGhpcy5zb2xpZFNwYXduVGltZXIgLT0gZHQ7XG4gICAgY29uc3Qgc29saWRzID0gdGhpcy5wYXJ0aWNsZXMuZmlsdGVyKChwKSA9PiBwLmtpbmQgPT09ICdTT0xJRCcpO1xuICAgIGlmICh0aGlzLnNvbGlkU3Bhd25UaW1lciA8PSAwICYmIHNvbGlkcy5sZW5ndGggPCAxMCkge1xuICAgICAgdGhpcy5zb2xpZFNwYXduVGltZXIgPSBjZmcuc29saWRSZXNwYXduU2VjO1xuICAgICAgdGhpcy5zcGF3blNvbGlkQ2h1bmsoMyk7XG4gICAgfVxuXG4gICAgLy8gQXV0by1DcnVzaGVyIHVwZ3JhZGVcbiAgICBpZiAodGhpcy51cGdyYWRlcy5hdXRvQ3J1c2hlciA+IDApIHtcbiAgICAgIHRoaXMuYXV0b0NydXNoVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5hdXRvQ3J1c2hUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYXV0b0NydXNoVGltZXIgPSBNYXRoLm1heCgxLjgsIDUuNiAtIHRoaXMudXBncmFkZXMuYXV0b0NydXNoZXIgKiAxLjMpO1xuICAgICAgICBjb25zdCBiaWdDaHVuayA9IHRoaXMucGFydGljbGVzLmZpbmQoKHApID0+IHAua2luZCA9PT0gJ1NPTElEJyAmJiBwLnNvbGlkVGllciA+IDEpO1xuICAgICAgICBpZiAoYmlnQ2h1bmspIHtcbiAgICAgICAgICB0aGlzLmNydXNoU29saWRzKGJpZ0NodW5rKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJvZ3VlIGltcHVyaXR5IHNwYXduaW5nXG4gICAgdGhpcy5pbXB1cml0eVNwYXduVGltZXIgLT0gZHQ7XG4gICAgY29uc3QgaW1wdXJpdGllcyA9IHRoaXMucGFydGljbGVzLmZpbHRlcigocCkgPT4gcC5raW5kID09PSAnSU1QVVJJVFknKTtcbiAgICBpZiAodGhpcy5pbXB1cml0eVNwYXduVGltZXIgPD0gMCAmJiBpbXB1cml0aWVzLmxlbmd0aCA8IGNmZy5tYXhJbXB1cml0aWVzKSB7XG4gICAgICB0aGlzLmltcHVyaXR5U3Bhd25UaW1lciA9IGNmZy5pbXB1cml0eUludGVydmFsU2VjO1xuICAgICAgdGhpcy5zcGF3bkltcHVyaXR5KCk7XG4gICAgfVxuXG4gICAgLy8gTW92ZSAmIGludGVncmF0ZSBhbGwgcGFydGljbGVzXG4gICAgY29uc3Qgc3BlZWRNdWx0ID0gdGhpcy5tdWx0aXBsaWVyID4gMSA/IDEuMjQgOiAxLjA7XG4gICAgY29uc3QgdGFyZ2V0U3BkID0gdGhpcy5nZXRUYXJnZXRTcGVlZCgpICogc3BlZWRNdWx0O1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLmNoYW1iZXJSZWN0LmxlZnQ7XG4gICAgY29uc3QgcmlnaHQgPSB0aGlzLmNoYW1iZXJSZWN0LnJpZ2h0O1xuICAgIGNvbnN0IHRvcCA9IHRoaXMuY2hhbWJlclJlY3QudG9wO1xuICAgIGNvbnN0IGJvdHRvbSA9IHRoaXMuY2hhbWJlclJlY3QuYm90dG9tO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBwLmNvb2xkb3duID0gTWF0aC5tYXgoMCwgcC5jb29sZG93biAtIGR0KTtcblxuICAgICAgaWYgKHAua2luZCA9PT0gJ0EnIHx8IHAua2luZCA9PT0gJ0InKSB7XG4gICAgICAgIC8vIEdlbnRseSBzdGVlciBzcGVlZCB0b3dhcmQgdGVtcGVyYXR1cmUtZGVmaW5lZCBraW5ldGljIGVuZXJneVxuICAgICAgICBjb25zdCBjdXJTcGQgPSBNYXRoLmh5cG90KHAudngsIHAudnkpIHx8IDE7XG4gICAgICAgIC8vIEltcHVyaXRpZXMgZGFtcGVuIG5lYXJieSByZWFjdGFudHNcbiAgICAgICAgbGV0IGRhbXAgPSAxLjA7XG4gICAgICAgIGZvciAoY29uc3QgaW1wIG9mIGltcHVyaXRpZXMpIHtcbiAgICAgICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihwLngsIHAueSwgaW1wLngsIGltcC55KSA8IDExMCkge1xuICAgICAgICAgICAgZGFtcCA9IDAuNTg7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgZGVzaXJlZCA9IHRhcmdldFNwZCAqIGRhbXA7XG4gICAgICAgIGNvbnN0IG5ld1NwZCA9IFBoYXNlci5NYXRoLkxpbmVhcihjdXJTcGQsIGRlc2lyZWQsIE1hdGgubWluKDEsIDMuMiAqIGR0KSk7XG4gICAgICAgIHAudnggPSAocC52eCAvIGN1clNwZCkgKiBuZXdTcGQ7XG4gICAgICAgIHAudnkgPSAocC52eSAvIGN1clNwZCkgKiBuZXdTcGQ7XG4gICAgICB9IGVsc2UgaWYgKHAua2luZCA9PT0gJ1NPTElEJykge1xuICAgICAgICBjb25zdCB0aWVyU3BkID0gKHAuc29saWRUaWVyID09PSAzID8gMzQgOiBwLnNvbGlkVGllciA9PT0gMiA/IDc1IDogMTU1KSAqICgwLjY1ICsgKHRoaXMuY29udHJvbHMudGVtcGVyYXR1cmUgLyAxMDApICogMC43KTtcbiAgICAgICAgY29uc3QgY3VyU3BkID0gTWF0aC5oeXBvdChwLnZ4LCBwLnZ5KSB8fCAxO1xuICAgICAgICBjb25zdCBuZXdTcGQgPSBQaGFzZXIuTWF0aC5MaW5lYXIoY3VyU3BkLCB0aWVyU3BkLCBNYXRoLm1pbigxLCAyLjUgKiBkdCkpO1xuICAgICAgICBwLnZ4ID0gKHAudnggLyBjdXJTcGQpICogbmV3U3BkO1xuICAgICAgICBwLnZ5ID0gKHAudnkgLyBjdXJTcGQpICogbmV3U3BkO1xuICAgICAgfVxuXG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAuYW5nbGUgKz0gcC5hbmdWZWwgKiBkdDtcblxuICAgICAgLy8gV2FsbCByZWZsZWN0aW9uc1xuICAgICAgaWYgKHAueCAtIHAucmFkaXVzIDwgbGVmdCkge1xuICAgICAgICBwLnggPSBsZWZ0ICsgcC5yYWRpdXM7XG4gICAgICAgIHAudnggPSBNYXRoLmFicyhwLnZ4KTtcbiAgICAgIH0gZWxzZSBpZiAocC54ICsgcC5yYWRpdXMgPiByaWdodCkge1xuICAgICAgICBwLnggPSByaWdodCAtIHAucmFkaXVzO1xuICAgICAgICBwLnZ4ID0gLU1hdGguYWJzKHAudngpO1xuICAgICAgfVxuICAgICAgaWYgKHAueSAtIHAucmFkaXVzIDwgdG9wKSB7XG4gICAgICAgIHAueSA9IHRvcCArIHAucmFkaXVzO1xuICAgICAgICBwLnZ5ID0gTWF0aC5hYnMocC52eSk7XG4gICAgICB9IGVsc2UgaWYgKHAueSArIHAucmFkaXVzID4gYm90dG9tKSB7XG4gICAgICAgIHAueSA9IGJvdHRvbSAtIHAucmFkaXVzO1xuICAgICAgICBwLnZ5ID0gLU1hdGguYWJzKHAudnkpO1xuICAgICAgfVxuXG4gICAgICBwLnNwcml0ZS5zZXRQb3NpdGlvbihwLngsIHAueSk7XG4gICAgICBwLnNwcml0ZS5zZXRSb3RhdGlvbihwLmFuZ2xlKTtcbiAgICAgIGlmIChwLnJpbmcpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDEpICogMC4xNDtcbiAgICAgICAgcC5yaW5nLnNldFBvc2l0aW9uKHAueCwgcC55KS5zZXRTY2FsZShwdWxzZSk7XG4gICAgICAgIHAucmluZy5zZXRTdHJva2VTdHlsZShcbiAgICAgICAgICB0aGlzLnVwZ3JhZGVzLmltcHVyaXR5U2Nhbm5lciA+IDAgPyAzIDogMixcbiAgICAgICAgICB0aGlzLnVwZ3JhZGVzLmltcHVyaXR5U2Nhbm5lciA+IDAgPyAweDAwZjBmZiA6IDB4OGNmZjJlLFxuICAgICAgICAgIDAuODJcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQYWlyd2lzZSBDb2xsaXNpb24gVGhlb3J5IHJlc29sdXRpb25cbiAgICB0aGlzLmN1ZUNvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5jdWVDb29sZG93biAtIGR0KTtcbiAgICB0aGlzLnJlc29sdmVDb2xsaXNpb25zKCk7XG5cbiAgICAvLyBDaGVjayByb3VuZCB2aWN0b3J5XG4gICAgaWYgKHRoaXMueWllbGRDb3VudCA+PSBjZmcudGFyZ2V0WWllbGQpIHtcbiAgICAgIHRoaXMuY29tcGxldGVSb3VuZCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFBlcmlvZGljIFVJIHRlbGVtZXRyeSBicm9hZGNhc3QgKH4xNSBIeilcbiAgICB0aGlzLnRlbGVtZXRyeVRpbWVyICs9IGR0O1xuICAgIGlmICh0aGlzLnRlbGVtZXRyeVRpbWVyID49IDAuMDY1KSB7XG4gICAgICB0aGlzLnRlbGVtZXRyeVRpbWVyID0gMDtcbiAgICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZUNvbGxpc2lvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgbiA9IHRoaXMucGFydGljbGVzLmxlbmd0aDtcbiAgICBjb25zdCBlYU5vcm0gPSB0aGlzLmdldEVmZmVjdGl2ZUVhKCk7IC8vIH4xOC4uODBcbiAgICAvLyBNYXAgbm9ybWFsaXplZCBFYSB0byByZWxhdGl2ZSBjb2xsaXNpb24gc3BlZWQgdGhyZXNob2xkIChweC9zKVxuICAgIGNvbnN0IHNwZWVkVGhyZXNob2xkID0gNzUgKyBlYU5vcm0gKiAzLjE7XG4gICAgY29uc3QgYWxpZ25Bc3Npc3QgPSB0aGlzLnVwZ3JhZGVzLnByZWNpc2lvbkRpYWxzICogMC4wOCArICh0aGlzLmNvbnRyb2xzLmNhdGFseXN0IC8gMTAwKSAqIDAuMTQ7XG5cbiAgICBjb25zdCB0b0NvbnN1bWUgPSBuZXcgU2V0PFNpbVBhcnRpY2xlPigpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIGlmICh0b0NvbnN1bWUuaGFzKGEpKSBjb250aW51ZTtcblxuICAgICAgZm9yIChsZXQgaiA9IGkgKyAxOyBqIDwgbjsgaisrKSB7XG4gICAgICAgIGNvbnN0IGIgPSB0aGlzLnBhcnRpY2xlc1tqXTtcbiAgICAgICAgaWYgKHRvQ29uc3VtZS5oYXMoYikpIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IGR4ID0gYi54IC0gYS54O1xuICAgICAgICBjb25zdCBkeSA9IGIueSAtIGEueTtcbiAgICAgICAgY29uc3QgbWluRGlzdCA9IGEucmFkaXVzICsgYi5yYWRpdXM7XG4gICAgICAgIGNvbnN0IGRpc3RTcSA9IGR4ICogZHggKyBkeSAqIGR5O1xuICAgICAgICBpZiAoZGlzdFNxID49IG1pbkRpc3QgKiBtaW5EaXN0IHx8IGRpc3RTcSA8IDAuMDAwMSkgY29udGludWU7XG5cbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguc3FydChkaXN0U3EpO1xuICAgICAgICBjb25zdCBueCA9IGR4IC8gZGlzdDtcbiAgICAgICAgY29uc3QgbnkgPSBkeSAvIGRpc3Q7XG5cbiAgICAgICAgLy8gU2VwYXJhdGUgb3ZlcmxhcFxuICAgICAgICBjb25zdCBvdmVybGFwID0gKG1pbkRpc3QgLSBkaXN0KSAqIDAuNTI7XG4gICAgICAgIGEueCAtPSBueCAqIG92ZXJsYXA7XG4gICAgICAgIGEueSAtPSBueSAqIG92ZXJsYXA7XG4gICAgICAgIGIueCArPSBueCAqIG92ZXJsYXA7XG4gICAgICAgIGIueSArPSBueSAqIG92ZXJsYXA7XG5cbiAgICAgICAgLy8gUmVsYXRpdmUgdmVsb2NpdHkgYWxvbmcgbm9ybWFsXG4gICAgICAgIGNvbnN0IHJ2eCA9IGIudnggLSBhLnZ4O1xuICAgICAgICBjb25zdCBydnkgPSBiLnZ5IC0gYS52eTtcbiAgICAgICAgY29uc3QgcmVsTm9ybWFsID0gcnZ4ICogbnggKyBydnkgKiBueTtcbiAgICAgICAgaWYgKHJlbE5vcm1hbCA+IDApIGNvbnRpbnVlO1xuXG4gICAgICAgIC8vIEVsYXN0aWMgaW1wdWxzZVxuICAgICAgICBjb25zdCBpbXB1bHNlID0gLXJlbE5vcm1hbDtcbiAgICAgICAgYS52eCAtPSBpbXB1bHNlICogbng7XG4gICAgICAgIGEudnkgLT0gaW1wdWxzZSAqIG55O1xuICAgICAgICBiLnZ4ICs9IGltcHVsc2UgKiBueDtcbiAgICAgICAgYi52eSArPSBpbXB1bHNlICogbnk7XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgcGFpciBpcyBjaGVtaWNhbGx5IGNvbXBhdGlibGVcbiAgICAgICAgY29uc3QgaXNBQiA9IChhLmtpbmQgPT09ICdBJyAmJiBiLmtpbmQgPT09ICdCJykgfHwgKGEua2luZCA9PT0gJ0InICYmIGIua2luZCA9PT0gJ0EnKTtcbiAgICAgICAgY29uc3QgaXNTb2xpZFBhaXIgPVxuICAgICAgICAgIChhLmtpbmQgPT09ICdTT0xJRCcgJiYgKGIua2luZCA9PT0gJ0EnIHx8IGIua2luZCA9PT0gJ0InKSkgfHxcbiAgICAgICAgICAoYi5raW5kID09PSAnU09MSUQnICYmIChhLmtpbmQgPT09ICdBJyB8fCBhLmtpbmQgPT09ICdCJykpO1xuXG4gICAgICAgIGlmICgoIWlzQUIgJiYgIWlzU29saWRQYWlyKSB8fCBhLmNvb2xkb3duID4gMCB8fCBiLmNvb2xkb3duID4gMCkge1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgaW1wYWN0U3BlZWQgPSBNYXRoLmh5cG90KHJ2eCwgcnZ5KTtcbiAgICAgICAgY29uc3QgbWlkWCA9IChhLnggKyBiLngpICogMC41O1xuICAgICAgICBjb25zdCBtaWRZID0gKGEueSArIGIueSkgKiAwLjU7XG5cbiAgICAgICAgLy8gQ2F0YWx5c3QgcGFkIHByb3hpbWl0eSBib251c1xuICAgICAgICBsZXQgb25DYXRhbHlzdFBhZCA9IGZhbHNlO1xuICAgICAgICBpZiAodGhpcy5jb250cm9scy5jYXRhbHlzdCA+PSAxNSkge1xuICAgICAgICAgIGZvciAoY29uc3QgcGFkIG9mIHRoaXMuY2F0YWx5c3RQYWRzKSB7XG4gICAgICAgICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihtaWRYLCBtaWRZLCBwYWQueCwgcGFkLnkpIDwgNjIgKyB0aGlzLnVwZ3JhZGVzLmNhdGFseXN0TWF0cml4ICogMTQpIHtcbiAgICAgICAgICAgICAgb25DYXRhbHlzdFBhZCA9IHRydWU7XG4gICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IGxvY2FsU3BlZWRSZXEgPSBvbkNhdGFseXN0UGFkID8gc3BlZWRUaHJlc2hvbGQgKiAwLjgyIDogc3BlZWRUaHJlc2hvbGQ7XG4gICAgICAgIGNvbnN0IGhhc0VuZXJneSA9IGltcGFjdFNwZWVkID49IGxvY2FsU3BlZWRSZXE7XG5cbiAgICAgICAgLy8gT3JpZW50YXRpb24gY2hlY2s6IHJlYWN0aXZlIGZhY2VzIHBvaW50aW5nIHRvd2FyZCBjb2xsaXNpb24gYXhpc1xuICAgICAgICBsZXQgaGFzT3JpZW50YXRpb24gPSBmYWxzZTtcbiAgICAgICAgaWYgKGlzQUIpIHtcbiAgICAgICAgICBjb25zdCBkb3RBID0gTWF0aC5jb3MoYS5hbmdsZSkgKiBueCArIE1hdGguc2luKGEuYW5nbGUpICogbnk7XG4gICAgICAgICAgY29uc3QgZG90QiA9IE1hdGguY29zKGIuYW5nbGUpICogLW54ICsgTWF0aC5zaW4oYi5hbmdsZSkgKiAtbnk7XG4gICAgICAgICAgY29uc3QgbWluRG90ID0gTWF0aC5tYXgoLTAuMTUsIDAuMTYgLSBhbGlnbkFzc2lzdCAtIChvbkNhdGFseXN0UGFkID8gMC4xNiA6IDApKTtcbiAgICAgICAgICBoYXNPcmllbnRhdGlvbiA9IGRvdEEgPj0gbWluRG90ICYmIGRvdEIgPj0gbWluRG90O1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFNvbGlkIHJlYWN0YW50OiBjcnVzaGVkIHBvd2RlciAodGllciAxKSBleHBvc2VzIGh1Z2Ugc3VyZmFjZSBhcmVhIC0+IHZlcnkgZm9yZ2l2aW5nIG9yaWVudGF0aW9uIVxuICAgICAgICAgIGNvbnN0IHNvbGlkID0gYS5raW5kID09PSAnU09MSUQnID8gYSA6IGI7XG4gICAgICAgICAgY29uc3QgZmx1aWQgPSBhLmtpbmQgPT09ICdTT0xJRCcgPyBiIDogYTtcbiAgICAgICAgICBjb25zdCBmbnggPSBzb2xpZCA9PT0gYSA/IC1ueCA6IG54O1xuICAgICAgICAgIGNvbnN0IGZueSA9IHNvbGlkID09PSBhID8gLW55IDogbnk7XG4gICAgICAgICAgY29uc3QgZG90Rmx1aWQgPSBNYXRoLmNvcyhmbHVpZC5hbmdsZSkgKiBmbnggKyBNYXRoLnNpbihmbHVpZC5hbmdsZSkgKiBmbnk7XG4gICAgICAgICAgY29uc3QgdGllclRvbCA9IHNvbGlkLnNvbGlkVGllciA9PT0gMSA/IC0wLjY1IDogc29saWQuc29saWRUaWVyID09PSAyID8gLTAuMSA6IDAuMzU7XG4gICAgICAgICAgaGFzT3JpZW50YXRpb24gPSBkb3RGbHVpZCA+PSB0aWVyVG9sIC0gYWxpZ25Bc3Npc3Q7XG4gICAgICAgIH1cblxuICAgICAgICBhLmNvb2xkb3duID0gMC40MjtcbiAgICAgICAgYi5jb29sZG93biA9IDAuNDI7XG5cbiAgICAgICAgaWYgKGhhc0VuZXJneSAmJiBoYXNPcmllbnRhdGlvbikge1xuICAgICAgICAgIC8vIEVGRkVDVElWRSBDT0xMSVNJT04hXG4gICAgICAgICAgdGhpcy5lZmZlY3RpdmVDb2xsaXNpb25zICs9IDE7XG4gICAgICAgICAgY29uc3QgeWllbGRHYWluID0gdGhpcy5tdWx0aXBsaWVyID49IDIgPyAyIDogMTtcbiAgICAgICAgICB0aGlzLnlpZWxkQ291bnQgKz0geWllbGRHYWluO1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gNTAgKiB5aWVsZEdhaW47XG4gICAgICAgICAgdGhpcy5jcmVkaXRzICs9IDQgKiB5aWVsZEdhaW47XG5cbiAgICAgICAgICAvLyBFeG90aGVybWljIHJlYWN0aW9uIGFkZHMgc2xpZ2h0IGNoYW1iZXIgaGVhdFxuICAgICAgICAgIGNvbnN0IHJlaW5mb3JjZWRGYWN0b3IgPSBNYXRoLm1heCgwLjQyLCAxIC0gdGhpcy51cGdyYWRlcy5yZWluZm9yY2VkQ2hhbWJlciAqIDAuMTgpO1xuICAgICAgICAgIHRoaXMuaGVhdCA9IE1hdGgubWluKDEwMCwgdGhpcy5oZWF0ICsgMC43NSAqIHJlaW5mb3JjZWRGYWN0b3IpO1xuXG4gICAgICAgICAgLy8gQ29uc3VtZSBmaW5lIHBvd2RlciB1cG9uIHJlYWN0aW9uIHNvIHBsYXllciBrZWVwcyBjcnVzaGluZyBmcmVzaCBjaHVua3NcbiAgICAgICAgICBpZiAoaXNTb2xpZFBhaXIpIHtcbiAgICAgICAgICAgIGNvbnN0IHNvbGlkID0gYS5raW5kID09PSAnU09MSUQnID8gYSA6IGI7XG4gICAgICAgICAgICBpZiAoc29saWQuc29saWRUaWVyID09PSAxKSB7XG4gICAgICAgICAgICAgIHRvQ29uc3VtZS5hZGQoc29saWQpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHRoaXMuZW1pdFNwYXJrcyhtaWRYLCBtaWRZLCAxOCwgaXNTb2xpZFBhaXIgPyAweGZmY2E1NyA6IDB4MDBmMGZmKTtcbiAgICAgICAgICB0aGlzLmVtaXRTcGFya3MobWlkWCwgbWlkWSwgOCwgMHhmZjJlYjYpO1xuICAgICAgICAgIHRoaXMucmluZ3MucHVzaCh7XG4gICAgICAgICAgICB4OiBtaWRYLFxuICAgICAgICAgICAgeTogbWlkWSxcbiAgICAgICAgICAgIHI6IDYsXG4gICAgICAgICAgICBtYXhSOiA0OCxcbiAgICAgICAgICAgIGxpZmU6IDAuMjgsXG4gICAgICAgICAgICBtYXhMaWZlOiAwLjI4LFxuICAgICAgICAgICAgY29sb3I6IHRoaXMubXVsdGlwbGllciA+PSAyID8gMHgwMGYwZmYgOiAweGZmZmZmZixcbiAgICAgICAgICAgIGxpbmVXaWR0aDogMi44LFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHRoaXMuc3Bhd25Qcm9kdWN0Rmx5ZXIobWlkWCwgbWlkWSk7XG4gICAgICAgICAgdGhpcy5zcGF3bkN1ZShcbiAgICAgICAgICAgIG1pZFgsXG4gICAgICAgICAgICBtaWRZIC0gMTIsXG4gICAgICAgICAgICBgKyR7eWllbGRHYWlufWAsXG4gICAgICAgICAgICB0aGlzLm11bHRpcGxpZXIgPj0gMiA/ICcjMDBmMGZmJyA6ICcjMzlmZjljJ1xuICAgICAgICAgICk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzcGFyaycsIDcwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBJTkVGRkVDVElWRSBDT0xMSVNJT04gKGR1bGwgYm91bmNlKVxuICAgICAgICAgIHRoaXMuaW5lZmZlY3RpdmVDb2xsaXNpb25zICs9IDE7XG4gICAgICAgICAgdGhpcy5yaW5ncy5wdXNoKHtcbiAgICAgICAgICAgIHg6IG1pZFgsXG4gICAgICAgICAgICB5OiBtaWRZLFxuICAgICAgICAgICAgcjogNCxcbiAgICAgICAgICAgIG1heFI6IDIyLFxuICAgICAgICAgICAgbGlmZTogMC4yLFxuICAgICAgICAgICAgbWF4TGlmZTogMC4yLFxuICAgICAgICAgICAgY29sb3I6IDB4NGI1ZjgyLFxuICAgICAgICAgICAgbGluZVdpZHRoOiAxLjUsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdib3VuY2UnLCAxNTApO1xuICAgICAgICAgIGlmICh0aGlzLmN1ZUNvb2xkb3duIDw9IDApIHtcbiAgICAgICAgICAgIHRoaXMuY3VlQ29vbGRvd24gPSAxLjY7XG4gICAgICAgICAgICB0aGlzLnNwYXduQ3VlKFxuICAgICAgICAgICAgICBtaWRYLFxuICAgICAgICAgICAgICBtaWRZIC0gOCxcbiAgICAgICAgICAgICAgIWhhc0VuZXJneSA/ICdMT1cgRScgOiAnQU5HTEUnLFxuICAgICAgICAgICAgICAnIzdmOTZiOCdcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRvQ29uc3VtZS5zaXplID4gMCkge1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRvQ29uc3VtZSkge1xuICAgICAgICBjb25zdCBpZHggPSB0aGlzLnBhcnRpY2xlcy5pbmRleE9mKHApO1xuICAgICAgICBpZiAoaWR4ICE9PSAtMSkge1xuICAgICAgICAgIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgICBwLnJpbmc/LmRlc3Ryb3koKTtcbiAgICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaWR4LCAxKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcEF0dHJhY3RQYXJ0aWNsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLmNoYW1iZXJSZWN0LmxlZnQ7XG4gICAgY29uc3QgcmlnaHQgPSB0aGlzLmNoYW1iZXJSZWN0LnJpZ2h0O1xuICAgIGNvbnN0IHRvcCA9IHRoaXMuY2hhbWJlclJlY3QudG9wO1xuICAgIGNvbnN0IGJvdHRvbSA9IHRoaXMuY2hhbWJlclJlY3QuYm90dG9tO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAuYW5nbGUgKz0gcC5hbmdWZWwgKiBkdDtcbiAgICAgIGlmIChwLnggLSBwLnJhZGl1cyA8IGxlZnQpIHsgcC54ID0gbGVmdCArIHAucmFkaXVzOyBwLnZ4ID0gTWF0aC5hYnMocC52eCk7IH1cbiAgICAgIGlmIChwLnggKyBwLnJhZGl1cyA+IHJpZ2h0KSB7IHAueCA9IHJpZ2h0IC0gcC5yYWRpdXM7IHAudnggPSAtTWF0aC5hYnMocC52eCk7IH1cbiAgICAgIGlmIChwLnkgLSBwLnJhZGl1cyA8IHRvcCkgeyBwLnkgPSB0b3AgKyBwLnJhZGl1czsgcC52eSA9IE1hdGguYWJzKHAudnkpOyB9XG4gICAgICBpZiAocC55ICsgcC5yYWRpdXMgPiBib3R0b20pIHsgcC55ID0gYm90dG9tIC0gcC5yYWRpdXM7IHAudnkgPSAtTWF0aC5hYnMocC52eSk7IH1cbiAgICAgIHAuc3ByaXRlLnNldFBvc2l0aW9uKHAueCwgcC55KS5zZXRSb3RhdGlvbihwLmFuZ2xlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVZmeChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocy5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy52eCAqPSAwLjk0O1xuICAgICAgcy52eSAqPSAwLjk0O1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmRlY2tTcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLmRlY2tTcGFya3NbaV07XG4gICAgICBzLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocy5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5kZWNrU3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBzLnZ5ICs9IHMuZ3Jhdml0eSAqIGR0O1xuICAgICAgcy54ICs9IHMudnggKiBkdDtcbiAgICAgIHMueSArPSBzLnZ5ICogZHQ7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmluZ3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJpbmdzW2ldO1xuICAgICAgci5saWZlIC09IGR0O1xuICAgICAgaWYgKHIubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMucmluZ3Muc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHByb2cgPSAxIC0gci5saWZlIC8gci5tYXhMaWZlO1xuICAgICAgci5yID0gUGhhc2VyLk1hdGguTGluZWFyKDYsIHIubWF4UiwgcHJvZyk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmx5ZXJzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBmID0gdGhpcy5mbHllcnNbaV07XG4gICAgICBmLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAoZi5saWZlIDw9IDApIHtcbiAgICAgICAgZi5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmZseWVycy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgZi54ICs9IGYudnggKiBkdDtcbiAgICAgIGYueSArPSBmLnZ5ICogZHQ7XG4gICAgICBjb25zdCB0ID0gZi5saWZlIC8gZi5tYXhMaWZlO1xuICAgICAgZi5zcHJpdGUuc2V0UG9zaXRpb24oZi54LCBmLnkpLnNldEFscGhhKHQpLnNldFNjYWxlKDAuMTQgKiAoMC42ICsgdCAqIDAuNikpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmN1ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmN1ZXNbaV07XG4gICAgICBjLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAoYy5saWZlIDw9IDApIHtcbiAgICAgICAgYy50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jdWVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjLnRleHQueSArPSBjLnZ5ICogZHQ7XG4gICAgICBjLnRleHQuc2V0QWxwaGEoTWF0aC5taW4oMSwgKGMubGlmZSAvIGMubWF4TGlmZSkgKiAxLjQpKTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5sYXNlcnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGwgPSB0aGlzLmxhc2Vyc1tpXTtcbiAgICAgIGwubGlmZSAtPSBkdDtcbiAgICAgIGlmIChsLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLmxhc2Vycy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJPdmVybGF5R3JhcGhpY3MoKTogdm9pZCB7XG4gICAgLy8gMS4gR2xvd2luZyBjaGFtYmVyIHBlcmltZXRlciBmcmFtZSAoc2hpZnRzIGN5YW4gLT4gYW1iZXIgLT4gcHVsc2luZyByZWQgd2l0aCBoZWF0KVxuICAgIHRoaXMuZnJhbWVHZnguY2xlYXIoKTtcbiAgICBjb25zdCByID0gdGhpcy5jaGFtYmVyUmVjdDtcbiAgICBsZXQgYm9yZGVyQ29sb3IgPSAweDAwZjBmZjtcbiAgICBsZXQgZ2xvd0FscGhhID0gMC4yMjtcbiAgICBpZiAodGhpcy5oZWF0ID49IDc1KSB7XG4gICAgICBib3JkZXJDb2xvciA9IDB4ZmYzMzU1O1xuICAgICAgZ2xvd0FscGhhID0gMC4zNSArIE1hdGguc2luKHRoaXMudGltZS5ub3cgKiAwLjAxOCkgKiAwLjE4O1xuICAgIH0gZWxzZSBpZiAodGhpcy5oZWF0ID49IDUyKSB7XG4gICAgICBib3JkZXJDb2xvciA9IDB4ZmZhYTJiO1xuICAgICAgZ2xvd0FscGhhID0gMC4yODtcbiAgICB9IGVsc2UgaWYgKHRoaXMubXVsdGlwbGllciA+IDEpIHtcbiAgICAgIGJvcmRlckNvbG9yID0gMHgwMGZmZmY7XG4gICAgICBnbG93QWxwaGEgPSAwLjQyO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBkYXJrIGNoYW1iZXIgaW50ZXJpb3IgYmFja2luZyBzbyBwYXJ0aWNsZXMgcG9wIGNsZWFubHlcbiAgICB0aGlzLmZyYW1lR2Z4LmZpbGxTdHlsZSgweDA1MDkxNCwgMC41Mik7XG4gICAgdGhpcy5mcmFtZUdmeC5maWxsUm91bmRlZFJlY3Qoci54LCByLnksIHIud2lkdGgsIHIuaGVpZ2h0LCAxNCk7XG5cbiAgICAvLyBPdXRlciBnbG93IHN0cm9rZVxuICAgIHRoaXMuZnJhbWVHZngubGluZVN0eWxlKDYsIGJvcmRlckNvbG9yLCBnbG93QWxwaGEpO1xuICAgIHRoaXMuZnJhbWVHZnguc3Ryb2tlUm91bmRlZFJlY3Qoci54LCByLnksIHIud2lkdGgsIHIuaGVpZ2h0LCAxNCk7XG4gICAgdGhpcy5mcmFtZUdmeC5saW5lU3R5bGUoMiwgYm9yZGVyQ29sb3IsIDAuOSk7XG4gICAgdGhpcy5mcmFtZUdmeC5zdHJva2VSb3VuZGVkUmVjdChyLngsIHIueSwgci53aWR0aCwgci5oZWlnaHQsIDE0KTtcblxuICAgIC8vIDIuIEluLWNoYW1iZXIgc3BhcmtzLCByaW5ncywgYW5kIHphcCBsYXNlcnNcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCByaW5nIG9mIHRoaXMucmluZ3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgcmluZy5saWZlIC8gcmluZy5tYXhMaWZlKTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKHJpbmcubGluZVdpZHRoLCByaW5nLmNvbG9yLCBhbHBoYSk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShyaW5nLngsIHJpbmcueSwgcmluZy5yKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgcy5saWZlIC8gcy5tYXhMaWZlKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKHMuY29sb3IsIGFscGhhKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShzLngsIHMueSwgcy5zaXplICogKDAuNSArIGFscGhhICogMC41KSk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBsIG9mIHRoaXMubGFzZXJzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIGwubGlmZSAvIGwubWF4TGlmZSk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSg4LCAweDAwZjBmZiwgYWxwaGEgKiAwLjQpO1xuICAgICAgdGhpcy5meEdmeC5saW5lQmV0d2VlbihsLngxLCBsLnkxLCBsLngyLCBsLnkyKTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDMsIDB4ZmZmZmZmLCBhbHBoYSk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVCZXR3ZWVuKGwueDEsIGwueTEsIGwueDIsIGwueTIpO1xuICAgIH1cblxuICAgIC8vIDMuIE9ic2VydmF0aW9uIGRlY2sgY3lhbiBzcGFyayBzaG93ZXJcbiAgICB0aGlzLmRlY2tGeEdmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLmRlY2tTcGFya3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgcy5saWZlIC8gcy5tYXhMaWZlKTtcbiAgICAgIHRoaXMuZGVja0Z4R2Z4LmZpbGxTdHlsZShzLmNvbG9yLCBhbHBoYSk7XG4gICAgICB0aGlzLmRlY2tGeEdmeC5maWxsQ2lyY2xlKHMueCwgcy55LCBzLnNpemUpO1xuICAgICAgdGhpcy5kZWNrRnhHZngubGluZVN0eWxlKDEuNSwgMHgwMGYwZmYsIGFscGhhICogMC43KTtcbiAgICAgIHRoaXMuZGVja0Z4R2Z4LmxpbmVCZXR3ZWVuKHMueCwgcy55LCBzLnggLSBzLnZ4ICogMC4wNCwgcy55IC0gcy52eSAqIDAuMDQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckV4cGxvc2lvbigpOiB2b2lkIHtcbiAgICB0aGlzLmhlYXQgPSAxMDA7XG4gICAgY29uc3QgY3ggPSB0aGlzLmNoYW1iZXJSZWN0LmNlbnRlclg7XG4gICAgY29uc3QgY3kgPSB0aGlzLmNoYW1iZXJSZWN0LmNlbnRlclk7XG4gICAgdGhpcy5lbWl0U3BhcmtzKGN4LCBjeSwgODUsIDB4ZmY0NTAwKTtcbiAgICB0aGlzLmVtaXRTcGFya3MoY3gsIGN5LCA1NSwgMHhmZjJlYjYpO1xuICAgIHRoaXMuZW1pdFNwYXJrcyhjeCwgY3ksIDQwLCAweGZmZmZmZik7XG4gICAgdGhpcy5yaW5ncy5wdXNoKHtcbiAgICAgIHg6IGN4LFxuICAgICAgeTogY3ksXG4gICAgICByOiAxNCxcbiAgICAgIG1heFI6IE1hdGgubWF4KHRoaXMuY2hhbWJlclJlY3Qud2lkdGgsIHRoaXMuY2hhbWJlclJlY3QuaGVpZ2h0KSAqIDAuNjUsXG4gICAgICBsaWZlOiAwLjY1LFxuICAgICAgbWF4TGlmZTogMC42NSxcbiAgICAgIGNvbG9yOiAweGZmMzM1NSxcbiAgICAgIGxpbmVXaWR0aDogOCxcbiAgICB9KTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSg0MjAsIDAuMDE4KTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2V4cGxvc2lvbicpO1xuICAgIHRoaXMudHJpZ2dlckZhaWwoJ2V4cGxvc2lvbicpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyRmFpbChyZWFzb246IEZhaWxSZWFzb24pOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5mYWlsUmVhc29uID0gcmVhc29uO1xuICAgIHRoaXMuc2F2ZVByb2dyZXNzKCk7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlUm91bmQoKTogdm9pZCB7XG4gICAgY29uc3QgdGltZUJvbnVzID0gTWF0aC5yb3VuZCh0aGlzLnRpbWVMZWZ0ICogMyk7XG4gICAgY29uc3QgYmFzZVJld2FyZCA9IDU1ICsgdGhpcy5yb3VuZEluZGV4ICogMTg7XG4gICAgdGhpcy5sYXN0Um91bmRCb251cyA9IGJhc2VSZXdhcmQgKyB0aW1lQm9udXM7XG4gICAgdGhpcy5jcmVkaXRzICs9IHRoaXMubGFzdFJvdW5kQm9udXM7XG4gICAgdGhpcy5zY29yZSArPSAzMDAgKyB0aW1lQm9udXMgKiAxMDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3dpbicpO1xuICAgIHRoaXMudHJpZ2dlckRlY2tDeWFuU2hvd2VyKDYwKTtcblxuICAgIGlmICh0aGlzLnJvdW5kSW5kZXggKyAxID49IFJPVU5EUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICd1cGdyYWRlJztcbiAgICB9XG4gICAgdGhpcy5zYXZlUHJvZ3Jlc3MoKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2F2ZVByb2dyZXNzKCk6IHZvaWQge1xuICAgIGxldCBjaGFuZ2VkID0gZmFsc2U7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgfVxuICAgIGlmICh0aGlzLnJvdW5kSW5kZXggKyAxID4gdGhpcy5iZXN0Um91bmQpIHtcbiAgICAgIHRoaXMuYmVzdFJvdW5kID0gdGhpcy5yb3VuZEluZGV4ICsgMTtcbiAgICAgIGNoYW5nZWQgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAoY2hhbmdlZCkge1xuICAgICAgdm9pZCBwZXJzaXN0U2F2ZSh7IGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsIGJlc3RSb3VuZDogdGhpcy5iZXN0Um91bmQgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFRlbGVtZXRyeSgpOiBUZWxlbWV0cnlTbmFwc2hvdCB7XG4gICAgY29uc3QgY2ZnID0gdGhpcy5nZXRDdXJyZW50Um91bmQoKTtcbiAgICBjb25zdCBzb2xpZENodW5rc0NvdW50ID0gdGhpcy5wYXJ0aWNsZXMuZmlsdGVyKChwKSA9PiBwLmtpbmQgPT09ICdTT0xJRCcgJiYgcC5zb2xpZFRpZXIgPiAxKS5sZW5ndGg7XG4gICAgY29uc3QgaW1wdXJpdGllc0NvdW50ID0gdGhpcy5wYXJ0aWNsZXMuZmlsdGVyKChwKSA9PiBwLmtpbmQgPT09ICdJTVBVUklUWScpLmxlbmd0aDtcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcm91bmQ6IGNmZy5yb3VuZCxcbiAgICAgIHRvdGFsUm91bmRzOiBST1VORFMubGVuZ3RoLFxuICAgICAgcm91bmROYW1lOiBjZmcubmFtZSxcbiAgICAgIHlpZWxkQ291bnQ6IHRoaXMueWllbGRDb3VudCxcbiAgICAgIHRhcmdldFlpZWxkOiBjZmcudGFyZ2V0WWllbGQsXG4gICAgICB0aW1lTGVmdDogdGhpcy50aW1lTGVmdCxcbiAgICAgIGR1cmF0aW9uU2VjOiBjZmcuZHVyYXRpb25TZWMsXG4gICAgICBoZWF0OiB0aGlzLmhlYXQsXG4gICAgICBhdmdLRTogdGhpcy5nZXRBdmdLRU5vcm1hbGl6ZWQoKSxcbiAgICAgIGVhVGhyZXNob2xkOiB0aGlzLmdldEVmZmVjdGl2ZUVhKCksXG4gICAgICBtdWx0aXBsaWVyOiB0aGlzLm11bHRpcGxpZXIsXG4gICAgICBtdWx0aXBsaWVyVGltZUxlZnQ6IHRoaXMubXVsdGlwbGllclRpbWVMZWZ0LFxuICAgICAgc29saWRDaHVua3NDb3VudCxcbiAgICAgIGltcHVyaXRpZXNDb3VudCxcbiAgICAgIGNyZWRpdHM6IHRoaXMuY3JlZGl0cyxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgZWZmZWN0aXZlQ29sbGlzaW9uczogdGhpcy5lZmZlY3RpdmVDb2xsaXNpb25zLFxuICAgICAgaW5lZmZlY3RpdmVDb2xsaXNpb25zOiB0aGlzLmluZWZmZWN0aXZlQ29sbGlzaW9ucyxcbiAgICAgIGltcHVyaXRpZXNaYXBwZWQ6IHRoaXMuaW1wdXJpdGllc1phcHBlZCxcbiAgICAgIGZhaWxSZWFzb246IHRoaXMuZmFpbFJlYXNvbixcbiAgICAgIGNvbnRyb2xzOiB7IC4uLnRoaXMuY29udHJvbHMgfSxcbiAgICAgIHVwZ3JhZGVzOiB7IC4uLnRoaXMudXBncmFkZXMgfSxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvID8gdGhpcy5hdWRpby5pc011dGVkKCkgOiBmYWxzZSxcbiAgICAgIHBhdXNlZDogdGhpcy5wYXVzZWQsXG4gICAgICBsYXN0Um91bmRCb251czogdGhpcy5sYXN0Um91bmRCb251cyxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0VGVsZW1ldHJ5KCk6IHZvaWQge1xuICAgIGJ1cy5lbWl0KCd0ZWxlbWV0cnknLCB0aGlzLmdldFRlbGVtZXRyeSgpKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFJvdW5kQ29uZmlnLCBVcGdyYWRlRGVmLCBVcGdyYWRlTGV2ZWxzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBST1VORFM6IFJvdW5kQ29uZmlnW10gPSBbXG4gIHtcbiAgICByb3VuZDogMSxcbiAgICBuYW1lOiAnQ2F0YWx5dGljIElnbml0aW9uJyxcbiAgICB0YXJnZXRZaWVsZDogMTgsXG4gICAgZHVyYXRpb25TZWM6IDQ1LFxuICAgIGJhc2VFYTogNTYsXG4gICAgaW5pdGlhbFNvbGlkczogMyxcbiAgICBzb2xpZFJlc3Bhd25TZWM6IDEyLFxuICAgIGltcHVyaXR5SW50ZXJ2YWxTZWM6IDExLFxuICAgIG1heEltcHVyaXRpZXM6IDIsXG4gICAgaGVhdFJhdGVTY2FsZTogMC45LFxuICAgIGJyaWVmOiAnUmFpc2UgVGVtcGVyYXR1cmUgJiBDYXRhbHlzdCBCZWQgc28gbW9sZWN1bGVzIGV4Y2VlZCB0aGUgRWEgYmFycmllci4nLFxuICB9LFxuICB7XG4gICAgcm91bmQ6IDIsXG4gICAgbmFtZTogJ1N1cmZhY2UgQXJlYSBCbGl0eicsXG4gICAgdGFyZ2V0WWllbGQ6IDI4LFxuICAgIGR1cmF0aW9uU2VjOiA1MCxcbiAgICBiYXNlRWE6IDYyLFxuICAgIGluaXRpYWxTb2xpZHM6IDUsXG4gICAgc29saWRSZXNwYXduU2VjOiA5LFxuICAgIGltcHVyaXR5SW50ZXJ2YWxTZWM6IDkuNSxcbiAgICBtYXhJbXB1cml0aWVzOiAzLFxuICAgIGhlYXRSYXRlU2NhbGU6IDEuMCxcbiAgICBicmllZjogJ0NydXNoIGxhcmdlIGFtYmVyIGNodW5rcyBpbnRvIHBvd2RlciB0byBleHBvc2UgcmVhY3RpdmUgc3VyZmFjZSBhcmVhLicsXG4gIH0sXG4gIHtcbiAgICByb3VuZDogMyxcbiAgICBuYW1lOiAnQWN0aXZhdGlvbiBTcHJpbnQnLFxuICAgIHRhcmdldFlpZWxkOiA0MCxcbiAgICBkdXJhdGlvblNlYzogNTIsXG4gICAgYmFzZUVhOiA3MixcbiAgICBpbml0aWFsU29saWRzOiA0LFxuICAgIHNvbGlkUmVzcGF3blNlYzogOSxcbiAgICBpbXB1cml0eUludGVydmFsU2VjOiA4LjUsXG4gICAgbWF4SW1wdXJpdGllczogMyxcbiAgICBoZWF0UmF0ZVNjYWxlOiAxLjEyLFxuICAgIGJyaWVmOiAnSGlnaCBFYSBiYXJyaWVyISBSZWx5IG9uIHlvdXIgQ2F0YWx5c3QgQmVkIHRvIGF2b2lkIHRoZXJtYWwgcnVuYXdheS4nLFxuICB9LFxuICB7XG4gICAgcm91bmQ6IDQsXG4gICAgbmFtZTogJ0NvbnRhbWluYW50IFN1cmdlJyxcbiAgICB0YXJnZXRZaWVsZDogNTQsXG4gICAgZHVyYXRpb25TZWM6IDU1LFxuICAgIGJhc2VFYTogNzQsXG4gICAgaW5pdGlhbFNvbGlkczogNSxcbiAgICBzb2xpZFJlc3Bhd25TZWM6IDguNSxcbiAgICBpbXB1cml0eUludGVydmFsU2VjOiA2LjgsXG4gICAgbWF4SW1wdXJpdGllczogNCxcbiAgICBoZWF0UmF0ZVNjYWxlOiAxLjE4LFxuICAgIGJyaWVmOiAnWmFwIHJvZ3VlIGltcHVyaXRpZXMgZmFzdCB0byB0cmlnZ2VyIDJ4IEN5YW4gU3BhcmsgU2hvd2VyIGJvb3N0cyEnLFxuICB9LFxuICB7XG4gICAgcm91bmQ6IDUsXG4gICAgbmFtZTogJ1N1cGVyY3JpdGljYWwgRGVhZGxpbmUnLFxuICAgIHRhcmdldFlpZWxkOiA3MCxcbiAgICBkdXJhdGlvblNlYzogNTgsXG4gICAgYmFzZUVhOiA4MCxcbiAgICBpbml0aWFsU29saWRzOiA2LFxuICAgIHNvbGlkUmVzcGF3blNlYzogOCxcbiAgICBpbXB1cml0eUludGVydmFsU2VjOiA2LjAsXG4gICAgbWF4SW1wdXJpdGllczogNCxcbiAgICBoZWF0UmF0ZVNjYWxlOiAxLjI4LFxuICAgIGJyaWVmOiAnTWFzdGVyIGFsbCBmb3VyIGtpbmV0aWNzIGRpYWxzIGJlZm9yZSB0aGUgcmVhY3RvciBoaXRzIGNyaXRpY2FsIGhlYXQuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBVUEdSQURFUzogVXBncmFkZURlZltdID0gW1xuICB7XG4gICAgaWQ6ICdwcmVjaXNpb25EaWFscycsXG4gICAgbmFtZTogJ1ByZWNpc2lvbiBEaWFscycsXG4gICAgZGVzYzogJ0Zhc3RlciBkaWFsIHJlc3BvbnNlICYgKzEyJSBhbGlnbm1lbnQgYXNzaXN0IHBlciBsZXZlbC4nLFxuICAgIG1heExldmVsOiAzLFxuICAgIGJhc2VDb3N0OiA1MCxcbiAgICBjb3N0U3RlcDogNDUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JlaW5mb3JjZWRDaGFtYmVyJyxcbiAgICBuYW1lOiAnUmVpbmZvcmNlZCBDaGFtYmVyJyxcbiAgICBkZXNjOiAnLTE4JSBoZWF0IGJ1aWxkdXAgJiArMjUlIGZhc3RlciB0aGVybWFsIGNvb2xpbmcgcGVyIGxldmVsLicsXG4gICAgbWF4TGV2ZWw6IDMsXG4gICAgYmFzZUNvc3Q6IDU1LFxuICAgIGNvc3RTdGVwOiA1MCxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXV0b0NydXNoZXInLFxuICAgIG5hbWU6ICdBdXRvLUNydXNoZXInLFxuICAgIGRlc2M6ICdBdXRvLWZyYWN0dXJlcyBzb2xpZCBjaHVua3MgcGVyaW9kaWNhbGx5ICYgYm9vc3RzIENydXNoIHlpZWxkLicsXG4gICAgbWF4TGV2ZWw6IDMsXG4gICAgYmFzZUNvc3Q6IDYwLFxuICAgIGNvc3RTdGVwOiA1MCxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2F0YWx5c3RNYXRyaXgnLFxuICAgIG5hbWU6ICdDYXRhbHlzdCBNYXRyaXgnLFxuICAgIGRlc2M6ICdMb3dlcnMgYWN0aXZhdGlvbiBlbmVyZ3kgRWEgZnVydGhlciAmIGJvb3N0cyBjYXRhbHlzdCBwYWQgYXVyYS4nLFxuICAgIG1heExldmVsOiAzLFxuICAgIGJhc2VDb3N0OiA2NSxcbiAgICBjb3N0U3RlcDogNTUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ltcHVyaXR5U2Nhbm5lcicsXG4gICAgbmFtZTogJ0ltcHVyaXR5IFNjYW5uZXInLFxuICAgIGRlc2M6ICdOZW9uIGxvY2sgcmluZ3MsICsyLjVzIGN5YW4gYm9vc3QgZHVyYXRpb24gJiArMTUgYm9udXMgY3JlZGl0cy96YXAuJyxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBiYXNlQ29zdDogNTAsXG4gICAgY29zdFN0ZXA6IDQ1LFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxVcGdyYWRlcygpOiBVcGdyYWRlTGV2ZWxzIHtcbiAgcmV0dXJuIHtcbiAgICBwcmVjaXNpb25EaWFsczogMCxcbiAgICByZWluZm9yY2VkQ2hhbWJlcjogMCxcbiAgICBhdXRvQ3J1c2hlcjogMCxcbiAgICBjYXRhbHlzdE1hdHJpeDogMCxcbiAgICBpbXB1cml0eVNjYW5uZXI6IDAsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRVcGdyYWRlQ29zdChkZWY6IFVwZ3JhZGVEZWYsIGN1cnJlbnRMZXZlbDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIGRlZi5iYXNlQ29zdCArIGN1cnJlbnRMZXZlbCAqIGRlZi5jb3N0U3RlcDtcbn1cbiIsICJpbXBvcnQgeyBIb3dsLCBIb3dsZXIgfSBmcm9tICdob3dsZXInO1xuXG5leHBvcnQgdHlwZSBTZnhOYW1lID1cbiAgfCAnc3BhcmsnXG4gIHwgJ2JvdW5jZSdcbiAgfCAnY3J1c2gnXG4gIHwgJ2NsaWNrJ1xuICB8ICd6YXAnXG4gIHwgJ2FsYXJtJ1xuICB8ICdleHBsb3Npb24nXG4gIHwgJ3dpbidcbiAgfCAndXBncmFkZSc7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGJnbTogSG93bCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNmeCA9IG5ldyBNYXA8U2Z4TmFtZSwgSG93bD4oKTtcbiAgcHJpdmF0ZSBsYXN0UGxheWVkID0gbmV3IE1hcDxTZnhOYW1lLCBudW1iZXI+KCk7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9iZ21fbGFiLm1wMyddLFxuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogMC4zNCxcbiAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgfSk7XG5cbiAgICBjb25zdCBtYW5pZmVzdDogUmVjb3JkPFNmeE5hbWUsIHsgcGF0aDogc3RyaW5nOyB2b2w6IG51bWJlciB9PiA9IHtcbiAgICAgIHNwYXJrOiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vc2Z4X3NwYXJrLndhdicsIHZvbDogMC40MiB9LFxuICAgICAgYm91bmNlOiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vc2Z4X2JvdW5jZS53YXYnLCB2b2w6IDAuMTYgfSxcbiAgICAgIGNydXNoOiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vc2Z4X2NydXNoLndhdicsIHZvbDogMC41NSB9LFxuICAgICAgY2xpY2s6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2Jywgdm9sOiAwLjMyIH0sXG4gICAgICB6YXA6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9zZnhfemFwLndhdicsIHZvbDogMC42MiB9LFxuICAgICAgYWxhcm06IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9zZnhfYWxhcm0ud2F2Jywgdm9sOiAwLjM4IH0sXG4gICAgICBleHBsb3Npb246IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9zZnhfZXhwbG9zaW9uLndhdicsIHZvbDogMC43OCB9LFxuICAgICAgd2luOiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vc2Z4X3dpbi53YXYnLCB2b2w6IDAuNjUgfSxcbiAgICAgIHVwZ3JhZGU6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9zZnhfdXBncmFkZS53YXYnLCB2b2w6IDAuNTUgfSxcbiAgICB9O1xuXG4gICAgKE9iamVjdC5rZXlzKG1hbmlmZXN0KSBhcyBTZnhOYW1lW10pLmZvckVhY2goKG5hbWUpID0+IHtcbiAgICAgIGNvbnN0IGNmZyA9IG1hbmlmZXN0W25hbWVdO1xuICAgICAgdGhpcy5zZnguc2V0KFxuICAgICAgICBuYW1lLFxuICAgICAgICBuZXcgSG93bCh7XG4gICAgICAgICAgc3JjOiBbY2ZnLnBhdGhdLFxuICAgICAgICAgIHZvbHVtZTogY2ZnLnZvbCxcbiAgICAgICAgICBwcmVsb2FkOiB0cnVlLFxuICAgICAgICB9KVxuICAgICAgKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgaWYgKEhvd2xlci5jdHggJiYgSG93bGVyLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdm9pZCBIb3dsZXIuY3R4LnJlc3VtZSgpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkgJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1dG9wbGF5IGVycm9ycyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICBIb3dsZXIubXV0ZSh0aGlzLm11dGVkKTtcbiAgICBpZiAoIXRoaXMubXV0ZWQgJiYgdGhpcy51bmxvY2tlZCAmJiB0aGlzLmJnbSAmJiAhdGhpcy5iZ20ucGxheWluZygpKSB7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHBsYXkobmFtZTogU2Z4TmFtZSwgbWluSW50ZXJ2YWxNcyA9IDApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGNvbnN0IHByZXYgPSB0aGlzLmxhc3RQbGF5ZWQuZ2V0KG5hbWUpID8/IDA7XG4gICAgaWYgKG1pbkludGVydmFsTXMgPiAwICYmIG5vdyAtIHByZXYgPCBtaW5JbnRlcnZhbE1zKSByZXR1cm47XG4gICAgdGhpcy5sYXN0UGxheWVkLnNldChuYW1lLCBub3cpO1xuICAgIGNvbnN0IHNvdW5kID0gdGhpcy5zZnguZ2V0KG5hbWUpO1xuICAgIGlmIChzb3VuZCkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgc291bmQucGxheSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIElnbm9yZSBwbGF5YmFjayBlcnJvcnNcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgQ2hhbWJlckNvbnRyb2xzLCBUZWxlbWV0cnlTbmFwc2hvdCwgVXBncmFkZUlkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVFdmVudHMge1xuICB0ZWxlbWV0cnk6IChzbmFwOiBUZWxlbWV0cnlTbmFwc2hvdCkgPT4gdm9pZDtcbiAgJ3VpOnN0YXJ0JzogKCkgPT4gdm9pZDtcbiAgJ3VpOmNvbnRyb2xzJzogKHBhcnRpYWw6IFBhcnRpYWw8Q2hhbWJlckNvbnRyb2xzPikgPT4gdm9pZDtcbiAgJ3VpOmNydXNoJzogKCkgPT4gdm9pZDtcbiAgJ3VpOnphcCc6ICgpID0+IHZvaWQ7XG4gICd1aTpidXknOiAoaWQ6IFVwZ3JhZGVJZCkgPT4gdm9pZDtcbiAgJ3VpOm5leHRSb3VuZCc6ICgpID0+IHZvaWQ7XG4gICd1aTpyZXRyeSc6ICgpID0+IHZvaWQ7XG4gICd1aTpuZXdTaGlmdCc6ICgpID0+IHZvaWQ7XG4gICd1aTp0b2dnbGVNdXRlJzogKCkgPT4gdm9pZDtcbiAgJ3VpOnRvZ2dsZVBhdXNlJzogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNvbnN0IGJ1cyA9IG5ldyBFdmVudEVtaXR0ZXI8R2FtZUV2ZW50cz4oKTtcbiIsICJjb25zdCBtZW1TdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5jb25zdCBTVE9SQUdFX0tFWSA9ICdraW5ldGljc19sYWJfcnVzaF9zYXZlX3YxJztcblxuZXhwb3J0IGludGVyZmFjZSBTYXZlRGF0YSB7XG4gIGJlc3RTY29yZTogbnVtYmVyO1xuICBiZXN0Um91bmQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3QgZmFsbGJhY2s6IFNhdmVEYXRhID0geyBiZXN0U2NvcmU6IDAsIGJlc3RSb3VuZDogMSB9O1xuICB0cnkge1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZSkge1xuICAgICAgY29uc3Qgc3RvcmVkID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5nZXQ8UGFydGlhbDxTYXZlRGF0YT4+KFNUT1JBR0VfS0VZLCBmYWxsYmFjayksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICBpZiAoIXN0b3JlZCkgcmV0dXJuIGZhbGxiYWNrO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgYmVzdFNjb3JlOiB0eXBlb2Ygc3RvcmVkLmJlc3RTY29yZSA9PT0gJ251bWJlcicgPyBzdG9yZWQuYmVzdFNjb3JlIDogMCxcbiAgICAgICAgYmVzdFJvdW5kOiB0eXBlb2Ygc3RvcmVkLmJlc3RSb3VuZCA9PT0gJ251bWJlcicgPyBzdG9yZWQuYmVzdFJvdW5kIDogMSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgbGV0IHJhdzogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByYXcgPSBtZW1TdG9yZS5nZXQoU1RPUkFHRV9LRVkpID8/IG51bGw7XG4gICAgfVxuICAgIGlmICghcmF3KSByZXR1cm4gZmFsbGJhY2s7XG4gICAgY29uc3QgcGFyc2VkID0gSlNPTi5wYXJzZShyYXcpIGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICAgIHJldHVybiB7XG4gICAgICBiZXN0U2NvcmU6IHR5cGVvZiBwYXJzZWQuYmVzdFNjb3JlID09PSAnbnVtYmVyJyA/IHBhcnNlZC5iZXN0U2NvcmUgOiAwLFxuICAgICAgYmVzdFJvdW5kOiB0eXBlb2YgcGFyc2VkLmJlc3RSb3VuZCA9PT0gJ251bWJlcicgPyBwYXJzZWQuYmVzdFJvdW5kIDogMSxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZmFsbGJhY2s7XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RTYXZlKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeShkYXRhKTtcbiAgbWVtU3RvcmUuc2V0KFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgdHJ5IHtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2UpIHtcbiAgICAgIGF3YWl0IHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBkYXRhKTtcbiAgICB9IGVsc2Uge1xuICAgICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBzYW5kYm94ZWQgbG9jYWxTdG9yYWdlIFNlY3VyaXR5RXJyb3JcbiAgfVxufVxuIiwgImltcG9ydCB7IFVQR1JBREVTLCBnZXRVcGdyYWRlQ29zdCB9IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQgeyBidXMgfSBmcm9tICcuLi9zeXN0ZW1zL0V2ZW50QnVzJztcbmltcG9ydCB7IFNjcmVlblN0YXRlLCBUZWxlbWV0cnlTbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIERlY2tVSSB7XG4gIHByaXZhdGUgcm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9wQmFyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGVja0JhciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG92ZXJsYXkhOiBIVE1MRWxlbWVudDtcblxuICAvLyBUb3AgYmFyIGVsZW1lbnRzXG4gIHByaXZhdGUgcm91bmRCYWRnZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHlpZWxkVGV4dCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHlpZWxkRmlsbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpbWVyVmFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaGVhdFRleHQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoZWF0RmlsbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJvb3N0QmFkZ2UhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjcmVkaXRzVmFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHBhdXNlQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gRGVjayBjb250cm9sc1xuICBwcml2YXRlIHRlbXBTbGlkZXIhOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHRlbXBSZWFkb3V0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY1NsaWRlciE6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY1JlYWRvdXQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYXRTbGlkZXIhOiBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGNhdFJlYWRvdXQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlYUtlRmlsbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVhTWFya2VyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWFTdGF0dXMhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjcnVzaEJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNydXNoU3ViITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgemFwQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgemFwU3ViITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsYXN0U2NyZWVuOiBTY3JlZW5TdGF0ZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RQYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0U25hcDogVGVsZW1ldHJ5U25hcHNob3QgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpc0NvYXJzZSA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHJvb3Q6IEhUTUxFbGVtZW50KSB7XG4gICAgdGhpcy5yb290ID0gcm9vdDtcbiAgICB0aGlzLmlzQ29hcnNlID1cbiAgICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgdGhpcy5idWlsZERvbSgpO1xuICAgIGJ1cy5vbigndGVsZW1ldHJ5JywgdGhpcy5vblRlbGVtZXRyeSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRG9tKCk6IHZvaWQge1xuICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGlkPVwiaHVkLXRvcFwiIGNsYXNzPVwiaW50ZXJhY3RpdmUgaGlkZGVuXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtZ3JvdXBcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXBpbGxcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLWxhYmVsXCIgaWQ9XCJodWQtcm91bmQtbGFiZWxcIj5ST1VORCAxLzU8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC12YWwgY3lhblwiIGlkPVwiaHVkLXJvdW5kLW5hbWVcIj5DYXRhbHl0aWMgSWduaXRpb248L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLXdyYXBcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1oZWFkXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLWxhYmVsXCI+WUlFTEQ8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLXZhbFwiIGlkPVwiaHVkLXlpZWxkLXRleHRcIj4wIC8gMTg8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci10cmFja1wiPjxkaXYgY2xhc3M9XCJtZXRlci1maWxsIHlpZWxkXCIgaWQ9XCJodWQteWllbGQtZmlsbFwiPjwvZGl2PjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtcGlsbFwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJodWQtbGFiZWxcIj5ERUFETElORTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLXZhbCBhbWJlclwiIGlkPVwiaHVkLXRpbWVyXCI+NDUuMHM8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLXdyYXBcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1oZWFkXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiaHVkLWxhYmVsXCI+SEVBVCAvIFBSRVNTVVJFPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC12YWxcIiBpZD1cImh1ZC1oZWF0LXRleHRcIj4xNCU8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci10cmFja1wiPjxkaXYgY2xhc3M9XCJtZXRlci1maWxsIGhlYXRcIiBpZD1cImh1ZC1oZWF0LWZpbGxcIj48L2Rpdj48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtZ3JvdXBcIj5cbiAgICAgICAgICA8ZGl2IGlkPVwiYm9vc3QtYmFkZ2VcIj4yLjB4IEJPT1NUPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1waWxsXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC1sYWJlbFwiPkNSRURJVFM8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImh1ZC12YWwgY3lhblwiIGlkPVwiaHVkLWNyZWRpdHNcIj4wIENSPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJpY29uLWJ0blwiIGlkPVwiYnRuLW11dGVcIiB0aXRsZT1cIlRvZ2dsZSBBdWRpb1wiPlNGWCBPTjwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJpY29uLWJ0blwiIGlkPVwiYnRuLXBhdXNlXCIgdGl0bGU9XCJQYXVzZVwiPklJPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXYgaWQ9XCJodWQtZGVja1wiIGNsYXNzPVwiaW50ZXJhY3RpdmUgaGlkZGVuXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJkaWFsLWJveFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkaWFsLWhlYWRlclwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkaWFsLXRpdGxlXCI+VEVNUDwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGlhbC1yZWFkb3V0IHRlbXBcIiBpZD1cInZhbC10ZW1wXCI+NDgwIEs8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGlucHV0IHR5cGU9XCJyYW5nZVwiIG1pbj1cIjBcIiBtYXg9XCIxMDBcIiB2YWx1ZT1cIjQ2XCIgY2xhc3M9XCJkZWNrLXNsaWRlciB0ZW1wLXNsaWRlclwiIGlkPVwic2xpZGVyLXRlbXBcIiBhcmlhLWxhYmVsPVwiVGVtcGVyYXR1cmVcIiAvPlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhbC1ib3hcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGlhbC1oZWFkZXJcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGlhbC10aXRsZVwiPkNPTkM8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImRpYWwtcmVhZG91dCBjb25jXCIgaWQ9XCJ2YWwtY29uY1wiPjU1JTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8aW5wdXQgdHlwZT1cInJhbmdlXCIgbWluPVwiMTVcIiBtYXg9XCIxMDBcIiB2YWx1ZT1cIjU1XCIgY2xhc3M9XCJkZWNrLXNsaWRlciBjb25jLXNsaWRlclwiIGlkPVwic2xpZGVyLWNvbmNcIiBhcmlhLWxhYmVsPVwiQ29uY2VudHJhdGlvblwiIC8+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJkaWFsLWJveFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkaWFsLWhlYWRlclwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkaWFsLXRpdGxlXCI+Q0FUQUxZU1Q8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImRpYWwtcmVhZG91dCBjYXRcIiBpZD1cInZhbC1jYXRcIj4zMCU8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGlucHV0IHR5cGU9XCJyYW5nZVwiIG1pbj1cIjBcIiBtYXg9XCIxMDBcIiB2YWx1ZT1cIjMwXCIgY2xhc3M9XCJkZWNrLXNsaWRlclwiIGlkPVwic2xpZGVyLWNhdFwiIGFyaWEtbGFiZWw9XCJDYXRhbHlzdCBCZWRcIiAvPlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiZWEtd2lkZ2V0XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRpYWwtaGVhZGVyXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImRpYWwtdGl0bGVcIj5FTkVSR1kgdnMgRWE8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImRpYWwtcmVhZG91dFwiIGlkPVwidmFsLWVhLXN0YXR1c1wiPlJFQUNUSU5HPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJlYS1iYXItdHJhY2tcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJlYS1rZS1maWxsXCIgaWQ9XCJlYS1rZS1maWxsXCI+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZWEtdGhyZXNob2xkLW1hcmtlclwiIGlkPVwiZWEtbWFya2VyXCI+PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImVhLXN1YlwiPlxuICAgICAgICAgICAgPHNwYW4+QVZHIEtFPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+RWEgQkFSUklFUjwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImFjdGlvbi1idG5cIiBpZD1cImJ0bi1jcnVzaFwiPlxuICAgICAgICAgIDxzcGFuPkNSVVNIPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYnRuLXN1YlwiIGlkPVwic3ViLWNydXNoXCI+MyBDSFVOS1M8L3NwYW4+XG4gICAgICAgIDwvYnV0dG9uPlxuXG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJhY3Rpb24tYnRuIHphcC1idG5cIiBpZD1cImJ0bi16YXBcIj5cbiAgICAgICAgICA8c3Bhbj5aQVA8L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJidG4tc3ViXCIgaWQ9XCJzdWItemFwXCI+Q0xFQVI8L3NwYW4+XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXYgaWQ9XCJtb2RhbC1vdmVybGF5XCIgY2xhc3M9XCJvdmVybGF5LXNjcmVlblwiPjwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLnRvcEJhciA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjaHVkLXRvcCcpITtcbiAgICB0aGlzLmRlY2tCYXIgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h1ZC1kZWNrJykhO1xuICAgIHRoaXMub3ZlcmxheSA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjbW9kYWwtb3ZlcmxheScpITtcblxuICAgIHRoaXMucm91bmRCYWRnZSA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjaHVkLXJvdW5kLW5hbWUnKSE7XG4gICAgdGhpcy55aWVsZFRleHQgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h1ZC15aWVsZC10ZXh0JykhO1xuICAgIHRoaXMueWllbGRGaWxsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNodWQteWllbGQtZmlsbCcpITtcbiAgICB0aGlzLnRpbWVyVmFsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNodWQtdGltZXInKSE7XG4gICAgdGhpcy5oZWF0VGV4dCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjaHVkLWhlYXQtdGV4dCcpITtcbiAgICB0aGlzLmhlYXRGaWxsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNodWQtaGVhdC1maWxsJykhO1xuICAgIHRoaXMuYm9vc3RCYWRnZSA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjYm9vc3QtYmFkZ2UnKSE7XG4gICAgdGhpcy5jcmVkaXRzVmFsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNodWQtY3JlZGl0cycpITtcbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1tdXRlJykhO1xuICAgIHRoaXMucGF1c2VCdG4gPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2J0bi1wYXVzZScpITtcblxuICAgIHRoaXMudGVtcFNsaWRlciA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjc2xpZGVyLXRlbXAnKSE7XG4gICAgdGhpcy50ZW1wUmVhZG91dCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjdmFsLXRlbXAnKSE7XG4gICAgdGhpcy5jb25jU2xpZGVyID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNzbGlkZXItY29uYycpITtcbiAgICB0aGlzLmNvbmNSZWFkb3V0ID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyN2YWwtY29uYycpITtcbiAgICB0aGlzLmNhdFNsaWRlciA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjc2xpZGVyLWNhdCcpITtcbiAgICB0aGlzLmNhdFJlYWRvdXQgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3ZhbC1jYXQnKSE7XG4gICAgdGhpcy5lYUtlRmlsbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjZWEta2UtZmlsbCcpITtcbiAgICB0aGlzLmVhTWFya2VyID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNlYS1tYXJrZXInKSE7XG4gICAgdGhpcy5lYVN0YXR1cyA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjdmFsLWVhLXN0YXR1cycpITtcbiAgICB0aGlzLmNydXNoQnRuID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tY3J1c2gnKSE7XG4gICAgdGhpcy5jcnVzaFN1YiA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjc3ViLWNydXNoJykhO1xuICAgIHRoaXMuemFwQnRuID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4temFwJykhO1xuICAgIHRoaXMuemFwU3ViID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNzdWItemFwJykhO1xuXG4gICAgdGhpcy50ZW1wU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgYnVzLmVtaXQoJ3VpOmNvbnRyb2xzJywgeyB0ZW1wZXJhdHVyZTogTnVtYmVyKHRoaXMudGVtcFNsaWRlci52YWx1ZSkgfSk7XG4gICAgfSk7XG4gICAgdGhpcy5jb25jU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgYnVzLmVtaXQoJ3VpOmNvbnRyb2xzJywgeyBjb25jZW50cmF0aW9uOiBOdW1iZXIodGhpcy5jb25jU2xpZGVyLnZhbHVlKSB9KTtcbiAgICB9KTtcbiAgICB0aGlzLmNhdFNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGJ1cy5lbWl0KCd1aTpjb250cm9scycsIHsgY2F0YWx5c3Q6IE51bWJlcih0aGlzLmNhdFNsaWRlci52YWx1ZSkgfSk7XG4gICAgfSk7XG4gICAgdGhpcy5jcnVzaEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGJ1cy5lbWl0KCd1aTpjcnVzaCcpKTtcbiAgICB0aGlzLnphcEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGJ1cy5lbWl0KCd1aTp6YXAnKSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gYnVzLmVtaXQoJ3VpOnRvZ2dsZU11dGUnKSk7XG4gICAgdGhpcy5wYXVzZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGJ1cy5lbWl0KCd1aTp0b2dnbGVQYXVzZScpKTtcbiAgfVxuXG4gIHByaXZhdGUgb25UZWxlbWV0cnkgPSAoc25hcDogVGVsZW1ldHJ5U25hcHNob3QpOiB2b2lkID0+IHtcbiAgICB0aGlzLmxhc3RTbmFwID0gc25hcDtcblxuICAgIGNvbnN0IHNob3dIdWQgPSBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudG9wQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93SHVkKTtcbiAgICB0aGlzLmRlY2tCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3dIdWQpO1xuXG4gICAgLy8gVXBkYXRlIHRvcCBIVUQgdmFsdWVzXG4gICAgY29uc3Qgcm91bmRMYWJlbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjaHVkLXJvdW5kLWxhYmVsJyk7XG4gICAgaWYgKHJvdW5kTGFiZWwpIHJvdW5kTGFiZWwudGV4dENvbnRlbnQgPSBgUk9VTkQgJHtzbmFwLnJvdW5kfS8ke3NuYXAudG90YWxSb3VuZHN9YDtcbiAgICB0aGlzLnJvdW5kQmFkZ2UudGV4dENvbnRlbnQgPSBzbmFwLnJvdW5kTmFtZTtcblxuICAgIHRoaXMueWllbGRUZXh0LnRleHRDb250ZW50ID0gYCR7c25hcC55aWVsZENvdW50fSAvICR7c25hcC50YXJnZXRZaWVsZH1gO1xuICAgIGNvbnN0IHlpZWxkUGN0ID0gTWF0aC5taW4oMTAwLCAoc25hcC55aWVsZENvdW50IC8gTWF0aC5tYXgoMSwgc25hcC50YXJnZXRZaWVsZCkpICogMTAwKTtcbiAgICB0aGlzLnlpZWxkRmlsbC5zdHlsZS53aWR0aCA9IGAke3lpZWxkUGN0LnRvRml4ZWQoMSl9JWA7XG5cbiAgICB0aGlzLnRpbWVyVmFsLnRleHRDb250ZW50ID0gYCR7c25hcC50aW1lTGVmdC50b0ZpeGVkKDEpfXNgO1xuICAgIHRoaXMudGltZXJWYWwuY2xhc3NOYW1lID0gYGh1ZC12YWwgJHtzbmFwLnRpbWVMZWZ0IDw9IDEwID8gJ2RhbmdlcicgOiAnYW1iZXInfWA7XG5cbiAgICBjb25zdCBoZWF0SW50ID0gTWF0aC5yb3VuZChzbmFwLmhlYXQpO1xuICAgIHRoaXMuaGVhdFRleHQudGV4dENvbnRlbnQgPSBgJHtoZWF0SW50fSVgO1xuICAgIHRoaXMuaGVhdFRleHQuY2xhc3NOYW1lID0gYGh1ZC12YWwgJHtoZWF0SW50ID49IDc1ID8gJ2RhbmdlcicgOiBoZWF0SW50ID49IDUyID8gJ2FtYmVyJyA6ICdjeWFuJ31gO1xuICAgIHRoaXMuaGVhdEZpbGwuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1pbigxMDAsIHNuYXAuaGVhdCkudG9GaXhlZCgxKX0lYDtcblxuICAgIGlmIChzbmFwLm11bHRpcGxpZXIgPiAxKSB7XG4gICAgICB0aGlzLmJvb3N0QmFkZ2UuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICB0aGlzLmJvb3N0QmFkZ2UudGV4dENvbnRlbnQgPSBgMi4weCBCT09TVCAke3NuYXAubXVsdGlwbGllclRpbWVMZWZ0LnRvRml4ZWQoMSl9c2A7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYm9vc3RCYWRnZS5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICB9XG5cbiAgICB0aGlzLmNyZWRpdHNWYWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLmNyZWRpdHN9IENSYDtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBzbmFwLm11dGVkID8gJ01VVEVEJyA6ICdBVURJTyc7XG4gICAgdGhpcy5wYXVzZUJ0bi50ZXh0Q29udGVudCA9IHNuYXAucGF1c2VkID8gJ1BMQVknIDogJ0lJJztcblxuICAgIC8vIFVwZGF0ZSBkZWNrIHJlYWRvdXRzICYgc2xpZGVycyAoZG9uJ3QgZmlnaHQgYWN0aXZlIHBvaW50ZXIgZHJhZylcbiAgICBjb25zdCBrZWx2aW4gPSBNYXRoLnJvdW5kKDIwMCArIHNuYXAuY29udHJvbHMudGVtcGVyYXR1cmUgKiA2KTtcbiAgICB0aGlzLnRlbXBSZWFkb3V0LnRleHRDb250ZW50ID0gYCR7a2VsdmlufSBLYDtcbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy50ZW1wU2xpZGVyKSB7XG4gICAgICB0aGlzLnRlbXBTbGlkZXIudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZChzbmFwLmNvbnRyb2xzLnRlbXBlcmF0dXJlKSk7XG4gICAgfVxuXG4gICAgdGhpcy5jb25jUmVhZG91dC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc25hcC5jb250cm9scy5jb25jZW50cmF0aW9uKX0lYDtcbiAgICBpZiAoZG9jdW1lbnQuYWN0aXZlRWxlbWVudCAhPT0gdGhpcy5jb25jU2xpZGVyKSB7XG4gICAgICB0aGlzLmNvbmNTbGlkZXIudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZChzbmFwLmNvbnRyb2xzLmNvbmNlbnRyYXRpb24pKTtcbiAgICB9XG5cbiAgICB0aGlzLmNhdFJlYWRvdXQudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHNuYXAuY29udHJvbHMuY2F0YWx5c3QpfSVgO1xuICAgIGlmIChkb2N1bWVudC5hY3RpdmVFbGVtZW50ICE9PSB0aGlzLmNhdFNsaWRlcikge1xuICAgICAgdGhpcy5jYXRTbGlkZXIudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZChzbmFwLmNvbnRyb2xzLmNhdGFseXN0KSk7XG4gICAgfVxuXG4gICAgLy8gRWEgQmFycmllciBtZXRlclxuICAgIHRoaXMuZWFLZUZpbGwuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1pbigxMDAsIHNuYXAuYXZnS0UpLnRvRml4ZWQoMSl9JWA7XG4gICAgdGhpcy5lYU1hcmtlci5zdHlsZS5sZWZ0ID0gYCR7TWF0aC5taW4oOTYsIE1hdGgubWF4KDQsIHNuYXAuZWFUaHJlc2hvbGQpKS50b0ZpeGVkKDEpfSVgO1xuICAgIGNvbnN0IG92ZXJFYSA9IHNuYXAuYXZnS0UgPj0gc25hcC5lYVRocmVzaG9sZDtcbiAgICB0aGlzLmVhS2VGaWxsLmNsYXNzTGlzdC50b2dnbGUoJ292ZXInLCBvdmVyRWEpO1xuICAgIHRoaXMuZWFTdGF0dXMudGV4dENvbnRlbnQgPSBvdmVyRWEgPyAnQUNUSVZFJyA6ICdMT1cgRSc7XG4gICAgdGhpcy5lYVN0YXR1cy5zdHlsZS5jb2xvciA9IG92ZXJFYSA/ICcjMzlmZjljJyA6ICcjZmZhYTJiJztcblxuICAgIC8vIENydXNoICYgWmFwIGJ1dHRvbnNcbiAgICB0aGlzLmNydXNoU3ViLnRleHRDb250ZW50ID0gYCR7c25hcC5zb2xpZENodW5rc0NvdW50fSBDSFVOS1NgO1xuICAgIHRoaXMuemFwQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FybWVkJywgc25hcC5pbXB1cml0aWVzQ291bnQgPiAwKTtcbiAgICB0aGlzLnphcFN1Yi50ZXh0Q29udGVudCA9XG4gICAgICBzbmFwLmltcHVyaXRpZXNDb3VudCA+IDAgPyBgJHtzbmFwLmltcHVyaXRpZXNDb3VudH0gUk9HVUVgIDogJ0NMRUFSJztcblxuICAgIC8vIFJlbmRlciBtb2RhbCBvdmVybGF5cyB3aGVuIHNjcmVlbiBvciBwYXVzZSBzdGF0ZSBjaGFuZ2VzIChvciB1cGdyYWRlIGNyZWRpdHMgY2hhbmdlKVxuICAgIGlmIChcbiAgICAgIHNuYXAuc2NyZWVuICE9PSB0aGlzLmxhc3RTY3JlZW4gfHxcbiAgICAgIHNuYXAucGF1c2VkICE9PSB0aGlzLmxhc3RQYXVzZWQgfHxcbiAgICAgIHNuYXAuc2NyZWVuID09PSAndXBncmFkZSdcbiAgICApIHtcbiAgICAgIHRoaXMubGFzdFNjcmVlbiA9IHNuYXAuc2NyZWVuO1xuICAgICAgdGhpcy5sYXN0UGF1c2VkID0gc25hcC5wYXVzZWQ7XG4gICAgICB0aGlzLnJlbmRlck92ZXJsYXkoc25hcCk7XG4gICAgfVxuICB9O1xuXG4gIHByaXZhdGUgcmVuZGVyT3ZlcmxheShzbmFwOiBUZWxlbWV0cnlTbmFwc2hvdCk6IHZvaWQge1xuICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICFzbmFwLnBhdXNlZCkge1xuICAgICAgdGhpcy5vdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMub3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgY29uc3QgaGludCA9IHRoaXMuaXNDb2Fyc2VcbiAgICAgICAgPyAnRHJhZyBkaWFscywgdGFwIENSVVNILCBhbmQgdGFwIGdsb3dpbmcgbGltZSBpbXB1cml0aWVzIGRpcmVjdGx5IHRvIHphcC4nXG4gICAgICAgIDogJ0FkanVzdCBkaWFscywgcHJlc3MgU1BBQ0UgdG8gY3J1c2ggc29saWRzLCBhbmQgY2xpY2sgaW1wdXJpdGllcyAob3IgcHJlc3MgWikgdG8gemFwLic7XG5cbiAgICAgIHRoaXMub3ZlcmxheS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJkZWNrLW1vZGFsXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWtpY2tlclwiPk9ic2VydmF0aW9uIERlY2sgXHUwMEI3IFBhcnRpY2xlIEtpbmV0aWNzIE9wdGltaXplcjwvZGl2PlxuICAgICAgICAgIDxoMSBjbGFzcz1cImdhbWUtdGl0bGVcIj5LaW5ldGljcyBMYWIgUnVzaDwvaDE+XG4gICAgICAgICAgPHAgY2xhc3M9XCJzdWJ0aXRsZVwiPlxuICAgICAgICAgICAgSGl0IGV4YWN0IHByb2R1Y3Rpb24gZGVhZGxpbmVzIGJ5IHR1bmluZyA8c3Ryb25nPlRlbXBlcmF0dXJlPC9zdHJvbmc+LFxuICAgICAgICAgICAgPHN0cm9uZz5Db25jZW50cmF0aW9uPC9zdHJvbmc+LCA8c3Ryb25nPlN1cmZhY2UgQXJlYTwvc3Ryb25nPiwgYW5kXG4gICAgICAgICAgICA8c3Ryb25nPkNhdGFseXN0IEJlZHM8L3N0cm9uZz4gXHUyMDE0IHdpdGhvdXQgdHJpZ2dlcmluZyBhIHRoZXJtYWwgcnVuYXdheSBleHBsb3Npb24uXG4gICAgICAgICAgPC9wPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjdWUtZ3JpZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImN1ZS1jYXJkIGMxXCI+XG4gICAgICAgICAgICAgIDxoND4xLiBFbmVyZ3kgJmFtcDsgQW5nbGU8L2g0PlxuICAgICAgICAgICAgICA8cD5Nb2xlY3VsZXMgcmVhY3Qgb25seSB3aGVuIGltcGFjdCBzcGVlZCBjbGVhcnMgdGhlIDxzdHJvbmc+RWE8L3N0cm9uZz4gYmFycmllciB3aXRoIGFsaWduZWQgZmFjZXMuPC9wPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY3VlLWNhcmQgYzJcIj5cbiAgICAgICAgICAgICAgPGg0PjIuIENydXNoICZhbXA7IENhdGFseXplPC9oND5cbiAgICAgICAgICAgICAgPHA+Q3J1c2ggYW1iZXIgc29saWRzIGludG8gcG93ZGVyIGZvciBzdXJmYWNlIGFyZWEuIFJhaXNlIENhdGFseXN0IEJlZCB0byBsb3dlciA8c3Ryb25nPkVhPC9zdHJvbmc+IHNhZmVseS48L3A+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjdWUtY2FyZCBjM1wiPlxuICAgICAgICAgICAgICA8aDQ+My4gWmFwIEltcHVyaXRpZXM8L2g0PlxuICAgICAgICAgICAgICA8cD5DbGVhciBzcGlreSBsaW1lIGNvbnRhbWluYW50cyB0byB0cmlnZ2VyIGEgPHN0cm9uZz4yLjB4IEN5YW4gU3BhcmsgU2hvd2VyPC9zdHJvbmc+IGJvb3N0ITwvcD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwcmltYXJ5LWN0YVwiIGlkPVwiYnRuLXN0YXJ0LWdhbWVcIj5TdGFydCBMYWIgU2hpZnQ8L2J1dHRvbj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29udHJvbC1oaW50XCI+JHtoaW50fTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIHRoaXMub3ZlcmxheS5xdWVyeVNlbGVjdG9yKCcjYnRuLXN0YXJ0LWdhbWUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGJ1cy5lbWl0KCd1aTpzdGFydCcpO1xuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAncGxheWluZycgJiYgc25hcC5wYXVzZWQpIHtcbiAgICAgIHRoaXMub3ZlcmxheS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJkZWNrLW1vZGFsXCIgc3R5bGU9XCJtYXgtd2lkdGg6IDQ2MHB4O1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1raWNrZXJcIj5DaGFtYmVyIFN0YXNpczwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cImdhbWUtdGl0bGVcIiBzdHlsZT1cImZvbnQtc2l6ZTogMzJweDtcIj5QYXVzZWQ8L2gyPlxuICAgICAgICAgIDxwIGNsYXNzPVwic3VidGl0bGVcIj5SZWFjdGlvbiBjaGFtYmVyIGxvY2tlZCBpbiBzdGFzaXMuIEFkanVzdCB5b3VyIHN0cmF0ZWd5IGFuZCByZXN1bWUgd2hlbiByZWFkeS48L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJ0bi1yb3dcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwcmltYXJ5LWN0YVwiIGlkPVwiYnRuLXJlc3VtZVwiPlJlc3VtZTwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInNlY29uZGFyeS1jdGFcIiBpZD1cImJ0bi1yZXN0YXJ0LXJvdW5kXCI+UmV0cnkgUm91bmQ8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgdGhpcy5vdmVybGF5LnF1ZXJ5U2VsZWN0b3IoJyNidG4tcmVzdW1lJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBidXMuZW1pdCgndWk6dG9nZ2xlUGF1c2UnKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5vdmVybGF5LnF1ZXJ5U2VsZWN0b3IoJyNidG4tcmVzdGFydC1yb3VuZCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgYnVzLmVtaXQoJ3VpOnJldHJ5Jyk7XG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd1cGdyYWRlJykge1xuICAgICAgY29uc3QgY2FyZHNIdG1sID0gVVBHUkFERVMubWFwKCh1KSA9PiB7XG4gICAgICAgIGNvbnN0IGx2bCA9IHNuYXAudXBncmFkZXNbdS5pZF07XG4gICAgICAgIGNvbnN0IG1heGVkID0gbHZsID49IHUubWF4TGV2ZWw7XG4gICAgICAgIGNvbnN0IGNvc3QgPSBnZXRVcGdyYWRlQ29zdCh1LCBsdmwpO1xuICAgICAgICBjb25zdCBjYW5BZmZvcmQgPSAhbWF4ZWQgJiYgc25hcC5jcmVkaXRzID49IGNvc3Q7XG4gICAgICAgIGNvbnN0IHBpcHMgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiB1Lm1heExldmVsIH0sIChfLCBpZHgpID0+XG4gICAgICAgICAgYDxzcGFuIGNsYXNzPVwicGlwICR7aWR4IDwgbHZsID8gJ2ZpbGxlZCcgOiAnJ31cIj48L3NwYW4+YFxuICAgICAgICApLmpvaW4oJycpO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLXRvcFwiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidXBncmFkZS1uYW1lXCI+JHt1Lm5hbWV9PC9zcGFuPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwaXBzXCI+JHtwaXBzfTwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPHAgY2xhc3M9XCJ1cGdyYWRlLWRlc2NcIj4ke3UuZGVzY308L3A+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidXktYnRuXCIgZGF0YS11cGdyYWRlPVwiJHt1LmlkfVwiICR7Y2FuQWZmb3JkID8gJycgOiAnZGlzYWJsZWQnfT5cbiAgICAgICAgICAgICAgJHttYXhlZCA/ICdNQVhFRCcgOiBgSU5TVEFMTCBcdTAwQjcgJHtjb3N0fSBDUmB9XG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH0pLmpvaW4oJycpO1xuXG4gICAgICB0aGlzLm92ZXJsYXkuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGVjay1tb2RhbFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1raWNrZXJcIj5Sb3VuZCAke3NuYXAucm91bmR9IENvbXBsZXRlIFx1MDBCNyAke3NuYXAucm91bmROYW1lfTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cImdhbWUtdGl0bGVcIiBzdHlsZT1cImZvbnQtc2l6ZTogMzRweDtcIj5PYnNlcnZhdGlvbiBEZWNrIFVwZ3JhZGVzPC9oMj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdHJpcFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWxhYmVsXCI+WUlFTEQgSElUPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtdmFsIGN5YW5cIj4ke3NuYXAueWllbGRDb3VudH0gVU5JVFM8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWxhYmVsXCI+Uk9VTkQgQk9OVVM8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC12YWwgbGltZVwiPiske3NuYXAubGFzdFJvdW5kQm9udXN9IENSPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1sYWJlbFwiPkFWQUlMQUJMRTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXZhbCBhbWJlclwiPiR7c25hcC5jcmVkaXRzfSBDUjwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtZ3JpZFwiPiR7Y2FyZHNIdG1sfTwvZGl2PlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwcmltYXJ5LWN0YVwiIGlkPVwiYnRuLW5leHQtcm91bmRcIj5MYXVuY2ggUm91bmQgJHtzbmFwLnJvdW5kICsgMX08L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICB0aGlzLm92ZXJsYXkucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXVwZ3JhZGVdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBjb25zdCBpZCA9IGJ0bi5kYXRhc2V0LnVwZ3JhZGUgYXMgYW55O1xuICAgICAgICAgIGJ1cy5lbWl0KCd1aTpidXknLCBpZCk7XG4gICAgICAgIH0pO1xuICAgICAgfSk7XG4gICAgICB0aGlzLm92ZXJsYXkucXVlcnlTZWxlY3RvcignI2J0bi1uZXh0LXJvdW5kJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBidXMuZW1pdCgndWk6bmV4dFJvdW5kJyk7XG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGNvbnN0IGlzRXhwbG9zaW9uID0gc25hcC5mYWlsUmVhc29uID09PSAnZXhwbG9zaW9uJztcbiAgICAgIGNvbnN0IHRpdGxlID0gaXNFeHBsb3Npb24gPyAnUnVuYXdheSBFeHBsb3Npb24hJyA6ICdEZWFkbGluZSBNaXNzZWQhJztcbiAgICAgIGNvbnN0IGRlc2MgPSBpc0V4cGxvc2lvblxuICAgICAgICA/ICdDaGFtYmVyIGhlYXQgaGl0IDEwMCUgY3JpdGljYWwgcHJlc3N1cmUhIExvd2VyIFRlbXBlcmF0dXJlIG9yIGJvb3N0IHlvdXIgQ2F0YWx5c3QgQmVkIHRvIHJlYWN0IHNhZmVseSBhdCBsb3dlciBoZWF0LidcbiAgICAgICAgOiBgUHJvZHVjZWQgJHtzbmFwLnlpZWxkQ291bnR9IG9mICR7c25hcC50YXJnZXRZaWVsZH0gdW5pdHMgYmVmb3JlIHRoZSBkZWFkbGluZS4gQ3J1c2ggc29saWQgY2h1bmtzIGFuZCB6YXAgaW1wdXJpdGllcyBmb3IgMi4weCBidXJzdHMhYDtcblxuICAgICAgdGhpcy5vdmVybGF5LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImRlY2stbW9kYWxcIiBzdHlsZT1cIm1heC13aWR0aDogNTYwcHg7IGJvcmRlci1jb2xvcjogcmdiYSgyNTUsNTEsODUsMC42NSk7XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWtpY2tlclwiIHN0eWxlPVwiYm9yZGVyLWNvbG9yOiByZ2JhKDI1NSw1MSw4NSwwLjYpOyBjb2xvcjogI2ZmOGFhMDtcIj5cbiAgICAgICAgICAgICR7aXNFeHBsb3Npb24gPyAnQ1JJVElDQUwgT1ZFUlBSRVNTVVJFJyA6ICdQUk9EVUNUSU9OIFNIT1JURkFMTCd9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGgyIGNsYXNzPVwiZ2FtZS10aXRsZVwiIHN0eWxlPVwiZm9udC1zaXplOiAzNnB4O1wiPiR7dGl0bGV9PC9oMj5cbiAgICAgICAgICA8cCBjbGFzcz1cInN1YnRpdGxlXCI+JHtkZXNjfTwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdHJpcFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWxhYmVsXCI+U0NPUkU8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC12YWwgY3lhblwiPiR7c25hcC5zY29yZX08L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWxhYmVsXCI+RUZGRUNUSVZFIEhJVFM8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC12YWwgbGltZVwiPiR7c25hcC5lZmZlY3RpdmVDb2xsaXNpb25zfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtbGFiZWxcIj5JTVBVUklUSUVTIFpBUFBFRDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXZhbCBhbWJlclwiPiR7c25hcC5pbXB1cml0aWVzWmFwcGVkfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJ0bi1yb3dcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwcmltYXJ5LWN0YVwiIGlkPVwiYnRuLXJldHJ5LXJvdW5kXCI+UmV0cnkgUm91bmQgJHtzbmFwLnJvdW5kfTwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInNlY29uZGFyeS1jdGFcIiBpZD1cImJ0bi1uZXctc2hpZnRcIj5OZXcgU2hpZnQ8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICB0aGlzLm92ZXJsYXkucXVlcnlTZWxlY3RvcignI2J0bi1yZXRyeS1yb3VuZCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgYnVzLmVtaXQoJ3VpOnJldHJ5Jyk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMub3ZlcmxheS5xdWVyeVNlbGVjdG9yKCcjYnRuLW5ldy1zaGlmdCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgYnVzLmVtaXQoJ3VpOm5ld1NoaWZ0Jyk7XG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgdGhpcy5vdmVybGF5LmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImRlY2stbW9kYWxcIiBzdHlsZT1cIm1heC13aWR0aDogNTgwcHg7XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWtpY2tlclwiPkFsbCA1IFByb2R1Y3Rpb24gRGVhZGxpbmVzIE1ldDwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cImdhbWUtdGl0bGVcIiBzdHlsZT1cImZvbnQtc2l6ZTogMzhweDtcIj5NYXN0ZXIgS2luZXRpY3MgRW5naW5lZXIhPC9oMj5cbiAgICAgICAgICA8cCBjbGFzcz1cInN1YnRpdGxlXCI+XG4gICAgICAgICAgICBZb3UgbWFzdGVyZWQgY29sbGlzaW9uIHRoZW9yeSwgYWN0aXZhdGlvbiBlbmVyZ3kgYmFycmllcnMsIHN1cmZhY2UgYXJlYSBvcHRpbWl6YXRpb24sIGFuZCB0aGVybWFsIGNvbnRhaW5tZW50LlxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdHJpcFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWxhYmVsXCI+RklOQUwgU0NPUkU8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC12YWwgY3lhblwiPiR7c25hcC5zY29yZX08L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN1bW1hcnktc3RhdFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWxhYmVsXCI+RUZGRUNUSVZFIEhJVFM8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC12YWwgbGltZVwiPiR7c25hcC5lZmZlY3RpdmVDb2xsaXNpb25zfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtbGFiZWxcIj5DUkVESVRTIExFRlQ8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC12YWwgYW1iZXJcIj4ke3NuYXAuY3JlZGl0c30gQ1I8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwcmltYXJ5LWN0YVwiIGlkPVwiYnRuLXBsYXktYWdhaW5cIj5SdW4gTmV3IFNoaWZ0PC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMub3ZlcmxheS5xdWVyeVNlbGVjdG9yKCcjYnRuLXBsYXktYWdhaW4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGJ1cy5lbWl0KCd1aTpuZXdTaGlmdCcpO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBVUEsT0FBQyxXQUFXO0FBRVY7QUFTQSxZQUFJQSxnQkFBZSxXQUFXO0FBQzVCLGVBQUssS0FBSztBQUFBLFFBQ1o7QUFDQSxRQUFBQSxjQUFhLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS3ZCLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU8sUUFBUUM7QUFHbkIsaUJBQUssV0FBVztBQUdoQixpQkFBSyxrQkFBa0IsQ0FBQztBQUN4QixpQkFBSyxnQkFBZ0I7QUFHckIsaUJBQUssVUFBVSxDQUFDO0FBQ2hCLGlCQUFLLFNBQVMsQ0FBQztBQUNmLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxVQUFVO0FBQ2YsaUJBQUssZ0JBQWdCO0FBQ3JCLGlCQUFLLGFBQWMsT0FBTyxXQUFXLGVBQWUsT0FBTyxZQUFhLE9BQU8sWUFBWTtBQUczRixpQkFBSyxhQUFhO0FBQ2xCLGlCQUFLLFVBQVU7QUFDZixpQkFBSyxnQkFBZ0I7QUFDckIsaUJBQUssY0FBYztBQUNuQixpQkFBSyxNQUFNO0FBR1gsaUJBQUssYUFBYTtBQUdsQixpQkFBSyxPQUFPO0FBRVosbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsUUFBUSxTQUFTLEtBQUs7QUFDcEIsZ0JBQUksT0FBTyxRQUFRQTtBQUNuQixrQkFBTSxXQUFXLEdBQUc7QUFHcEIsZ0JBQUksQ0FBQyxLQUFLLEtBQUs7QUFDYixnQ0FBa0I7QUFBQSxZQUNwQjtBQUVBLGdCQUFJLE9BQU8sUUFBUSxlQUFlLE9BQU8sS0FBSyxPQUFPLEdBQUc7QUFDdEQsbUJBQUssVUFBVTtBQUdmLGtCQUFJLEtBQUssUUFBUTtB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RUFBRSxJQUFJO0FBQUEsVUFDM0MsU0FBUyxLQUFLO0FBQUEsVUFDZCxZQUFZLEtBQUs7QUFBQSxVQUNqQixpQkFBaUIsS0FBSztBQUFBLFVBQ3RCLGtCQUFrQixLQUFLO0FBQUEsVUFDdkIsUUFBUTtBQUFBLFlBQ04sYUFBYSxLQUFLLE1BQU0sS0FBSyxTQUFTLFdBQVc7QUFBQSxZQUNqRCxlQUFlLEtBQUssTUFBTSxLQUFLLFNBQVMsYUFBYTtBQUFBLFlBQ3JELFVBQVUsS0FBSyxNQUFNLEtBQUssU0FBUyxRQUFRO0FBQUEsVUFDN0M7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixxQkFBYSxrQkFBa0IsT0FBTztBQUFBLE1BQ3hDO0FBQUEsTUFDQSxRQUFRO0FBQ04scUJBQWEsVUFBVSxJQUFJO0FBQUEsTUFDN0I7QUFBQSxNQUNBLFNBQVM7QUFDUCxxQkFBYSxVQUFVLEtBQUs7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsWUFBWTtBQUNWLHFCQUFhLGNBQWM7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsY0FBYztBQUNaLHFCQUFhLFlBQVk7QUFBQSxNQUMzQjtBQUFBLE1BQ0EsY0FBYztBQUNaLGVBQU8sYUFBYSxZQUFZO0FBQUEsTUFDbEM7QUFBQSxNQUNBLFlBQVksU0FBbUM7QUFDN0MscUJBQWEsWUFBWSxPQUFPO0FBQUEsTUFDbEM7QUFBQSxNQUNBLFdBQVcsSUFBZTtBQUN4QixlQUFPLGFBQWEsV0FBVyxFQUFFO0FBQUEsTUFDbkM7QUFBQSxNQUNBLFlBQVk7QUFDVixxQkFBYSxVQUFVO0FBQUEsTUFDekI7QUFBQSxNQUNBLGFBQWE7QUFDWCxxQkFBYSxXQUFXO0FBQUEsTUFDMUI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiSG93bGVyR2xvYmFsIiwgIkhvd2xlciIsICJlIiwgImkiLCAiSG93bCIsICJTb3VuZCIsICJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
