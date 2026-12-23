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

  // ../tmp/pf-build-phaser-shim-ir4mn8/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ir4mn8/phaser-global-shim.cjs"(exports, module) {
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
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var SoundManager = class {
    bgm = null;
    sfx = {};
    initialized = false;
    unlocked = false;
    muted = false;
    init(initialMuted = false) {
      if (this.initialized) return;
      this.initialized = true;
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_crystal_dance.mp3"],
        loop: true,
        volume: 0.34,
        preload: true
      });
      const files = {
        click: { src: "assets/audio/sfx_click.wav", vol: 0.5 },
        place: { src: "assets/audio/sfx_place.wav", vol: 0.65 },
        remove: { src: "assets/audio/sfx_remove.wav", vol: 0.55 },
        bond: { src: "assets/audio/sfx_bond.wav", vol: 0.78 },
        shock: { src: "assets/audio/sfx_shock.wav", vol: 0.65 },
        unlock: { src: "assets/audio/sfx_unlock.wav", vol: 0.75 }
      };
      for (const [k, cfg] of Object.entries(files)) {
        this.sfx[k] = new import_howler.Howl({
          src: [cfg.src],
          volume: cfg.vol,
          preload: true
        });
      }
    }
    unlockAndStartBgm() {
      if (!this.initialized) this.init(this.muted);
      if (this.unlocked) {
        if (this.bgm && !this.bgm.playing() && !this.muted) {
          this.bgm.play();
        }
        return;
      }
      this.unlocked = true;
      try {
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          void import_howler.Howler.ctx.resume();
        }
      } catch {
      }
      if (this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
    }
    play(key, rate = 1) {
      if (!this.initialized || this.muted) return;
      const h = this.sfx[key];
      if (!h) return;
      const id = h.play();
      if (rate !== 1) {
        h.rate(rate, id);
      }
    }
    setMuted(mute) {
      this.muted = mute;
      import_howler.Howler.mute(mute);
      if (!mute && this.unlocked && this.bgm && !this.bgm.playing()) {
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
  var soundManager = new SoundManager();

  // src/platform.ts
  var SAVE_KEY = "ion_matchmaker_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    gems: 0,
    highScore: 0,
    unlockedExhibits: [],
    synthesizedFormulas: [],
    muted: false
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, unlockedExhibits: [], synthesizedFormulas: [] };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      gems: typeof obj.gems === "number" && Number.isFinite(obj.gems) && obj.gems >= 0 ? Math.floor(obj.gems) : 0,
      highScore: typeof obj.highScore === "number" && Number.isFinite(obj.highScore) && obj.highScore >= 0 ? Math.floor(obj.highScore) : 0,
      unlockedExhibits: Array.isArray(obj.unlockedExhibits) ? obj.unlockedExhibits.filter((v) => typeof v === "string") : [],
      synthesizedFormulas: Array.isArray(obj.synthesizedFormulas) ? obj.synthesizedFormulas.filter((v) => typeof v === "string") : [],
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveState() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const loaded = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return sanitizeSave(loaded);
      } catch {
        return sanitizeSave(null);
      }
    }
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (raw) return sanitizeSave(JSON.parse(raw));
    } catch {
      if (memoryFallback.has(SAVE_KEY)) {
        return sanitizeSave(memoryFallback.get(SAVE_KEY));
      }
    }
    return sanitizeSave(null);
  }
  async function persistSaveState(state) {
    const clean = sanitizeSave(state);
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(SAVE_KEY, clean);
      } catch {
      }
      return;
    }
    memoryFallback.set(SAVE_KEY, clean);
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
    } catch {
    }
  }
  function registerAutoSave(getState) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          [SAVE_KEY]: sanitizeSave(getState())
        }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }
  function vibrateLight(ms = 14) {
    try {
      navigator.vibrate?.(ms);
    } catch {
    }
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const loadingText = this.add.text(width / 2, height / 2, "TUNING CRYSTAL LATTICE...", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "22px",
        color: "#ffe28a"
      }).setOrigin(0.5);
      this.load.on("complete", () => {
        loadingText.destroy();
      });
      this.load.image("crystal_floor", "assets/backgrounds/crystal_floor.png");
      this.load.image("crystal_pad", "assets/sprites/crystal_pad.png");
      this.load.image("cation_gem", "assets/sprites/cation_gem.png");
      this.load.image("anion_gem", "assets/sprites/anion_gem.png");
      this.load.image("matchmaker", "assets/sprites/matchmaker.png");
      this.load.spritesheet("matchmaker_idle", "assets/sprites/matchmaker_idle_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("mineral_gems_1", "assets/sprites/mineral_gems_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("mineral_gems_2", "assets/sprites/mineral_gems_2_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      if (!this.textures.exists("spark_dot")) {
        const g = this.make.graphics({ x: 0, y: 0 }, false);
        g.fillStyle(16777215, 1);
        g.fillCircle(16, 16, 14);
        g.fillStyle(16777215, 0.45);
        g.fillCircle(16, 16, 16);
        g.generateTexture("spark_dot", 32, 32);
        g.destroy();
      }
      if (!this.anims.exists("matchmaker_hover")) {
        this.anims.create({
          key: "matchmaker_hover",
          frames: this.anims.generateFrameNumbers("matchmaker_idle", { start: 0, end: 19 }),
          frameRate: 10,
          repeat: -1
        });
      }
      const fontsReady = typeof document !== "undefined" && document.fonts?.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 400))]) : Promise.resolve();
      Promise.all([loadSaveState(), fontsReady]).then(([save]) => {
        const saveState = save;
        this.registry.set("saveState", saveState);
        soundManager.init(saveState.muted);
        this.scene.start("TitleScene");
      });
    }
  };

  // src/scenes/PlayScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/data/chemistry.ts
  var IONS = {
    Na: { id: "Na", symbol: "Na", name: "Sodium", charge: 1, chargeLabel: "\u207A", kind: "cation", tint: 16751444 },
    K: { id: "K", symbol: "K", name: "Potassium", charge: 1, chargeLabel: "\u207A", kind: "cation", tint: 16743291 },
    Li: { id: "Li", symbol: "Li", name: "Lithium", charge: 1, chargeLabel: "\u207A", kind: "cation", tint: 16748451 },
    Ca: { id: "Ca", symbol: "Ca", name: "Calcium", charge: 2, chargeLabel: "\xB2\u207A", kind: "cation", tint: 16758605 },
    Mg: { id: "Mg", symbol: "Mg", name: "Magnesium", charge: 2, chargeLabel: "\xB2\u207A", kind: "cation", tint: 16752747 },
    Al: { id: "Al", symbol: "Al", name: "Aluminum", charge: 3, chargeLabel: "\xB3\u207A", kind: "cation", tint: 16739211 },
    Fe: { id: "Fe", symbol: "Fe", name: "Iron(III)", charge: 3, chargeLabel: "\xB3\u207A", kind: "cation", tint: 16740419 },
    Cl: { id: "Cl", symbol: "Cl", name: "Chloride", charge: -1, chargeLabel: "\u207B", kind: "anion", tint: 5099745 },
    F: { id: "F", symbol: "F", name: "Fluoride", charge: -1, chargeLabel: "\u207B", kind: "anion", tint: 6619098 },
    Br: { id: "Br", symbol: "Br", name: "Bromide", charge: -1, chargeLabel: "\u207B", kind: "anion", tint: 5688562 },
    O: { id: "O", symbol: "O", name: "Oxide", charge: -2, chargeLabel: "\xB2\u207B", kind: "anion", tint: 4244735 },
    S: { id: "S", symbol: "S", name: "Sulfide", charge: -2, chargeLabel: "\xB2\u207B", kind: "anion", tint: 8167167 },
    N: { id: "N", symbol: "N", name: "Nitride", charge: -3, chargeLabel: "\xB3\u207B", kind: "anion", tint: 8565247 },
    P: { id: "P", symbol: "P", name: "Phosphide", charge: -3, chargeLabel: "\xB3\u207B", kind: "anion", tint: 6600182 }
  };
  var CATION_IDS = ["Na", "K", "Li", "Ca", "Mg", "Al", "Fe"];
  var ANION_IDS = ["Cl", "F", "Br", "O", "S", "N", "P"];
  var SUBSCRIPTS = {
    "0": "\u2080",
    "1": "\u2081",
    "2": "\u2082",
    "3": "\u2083",
    "4": "\u2084",
    "5": "\u2085",
    "6": "\u2086",
    "7": "\u2087",
    "8": "\u2088",
    "9": "\u2089"
  };
  function toSubscript(n) {
    if (n <= 1) return "";
    return String(n).split("").map((ch) => SUBSCRIPTS[ch] ?? ch).join("");
  }
  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x || 1;
  }
  function formatFormula(cation, cCount, anion, aCount) {
    const g = gcd(cCount, aCount);
    const rc = cCount / g;
    const ra = aCount / g;
    const plain = `${cation.symbol}${rc > 1 ? rc : ""}${anion.symbol}${ra > 1 ? ra : ""}`;
    const display = `${cation.symbol}${toSubscript(rc)}${anion.symbol}${toSubscript(ra)}`;
    return { plain, display, simplified: g > 1 };
  }
  function getCompoundName(cation, anion) {
    return `${cation.name} ${anion.name}`;
  }
  function getEmpiricalRatio(cation, anion) {
    const pos = Math.abs(cation.charge);
    const neg = Math.abs(anion.charge);
    const g = gcd(pos, neg);
    return { cCount: neg / g, aCount: pos / g };
  }
  var MINERAL_EXHIBITS = [
    {
      id: "halite",
      mineralName: "Halite",
      compoundName: "Sodium Chloride",
      cationId: "Na",
      anionId: "Cl",
      formulaPlain: "NaCl",
      formulaDisplay: "NaCl",
      fact: "Cubic rock salt crystals formed by 1:1 Na\u207A and Cl\u207B lattices.",
      cost: 30,
      sheetKey: "mineral_gems_1",
      sheetUrl: "assets/sprites/mineral_gems_4x1.png",
      frameIndex: 0,
      accentHex: "#d9f4ff"
    },
    {
      id: "sylvite",
      mineralName: "Sylvite",
      compoundName: "Potassium Chloride",
      cationId: "K",
      anionId: "Cl",
      formulaPlain: "KCl",
      formulaDisplay: "KCl",
      fact: "Luminous evaporite prism prized for its crisp cubic cleavage.",
      cost: 40,
      sheetKey: "mineral_gems_2",
      sheetUrl: "assets/sprites/mineral_gems_2_4x1.png",
      frameIndex: 1,
      accentHex: "#66f2ff"
    },
    {
      id: "fluorite",
      mineralName: "Fluorite",
      compoundName: "Calcium Fluoride",
      cationId: "Ca",
      anionId: "F",
      formulaPlain: "CaF2",
      formulaDisplay: "CaF\u2082",
      fact: "Glows violet-green under UV light; Ca\xB2\u207A balances two F\u207B ions.",
      cost: 45,
      sheetKey: "mineral_gems_1",
      sheetUrl: "assets/sprites/mineral_gems_4x1.png",
      frameIndex: 1,
      accentHex: "#b87dff"
    },
    {
      id: "periclase",
      mineralName: "Periclase",
      compoundName: "Magnesium Oxide",
      cationId: "Mg",
      anionId: "O",
      formulaPlain: "MgO",
      formulaDisplay: "MgO",
      fact: "High-melting refractory mineral balancing Mg\xB2\u207A with O\xB2\u207B.",
      cost: 50,
      sheetKey: "mineral_gems_2",
      sheetUrl: "assets/sprites/mineral_gems_2_4x1.png",
      frameIndex: 0,
      accentHex: "#63ff9c"
    },
    {
      id: "oldhamite",
      mineralName: "Oldhamite",
      compoundName: "Calcium Sulfide",
      cationId: "Ca",
      anionId: "S",
      formulaPlain: "CaS",
      formulaDisplay: "CaS",
      fact: "Rare golden-amber meteorite mineral pairing Ca\xB2\u207A and S\xB2\u207B.",
      cost: 60,
      sheetKey: "mineral_gems_1",
      sheetUrl: "assets/sprites/mineral_gems_4x1.png",
      frameIndex: 3,
      accentHex: "#ffd166"
    },
    {
      id: "aluminite",
      mineralName: "Nitride Geode",
      compoundName: "Aluminum Nitride",
      cationId: "Al",
      anionId: "N",
      formulaPlain: "AlN",
      formulaDisplay: "AlN",
      fact: "Ultra-hard violet ceramic crystal where Al\xB3\u207A locks 1:1 with N\xB3\u207B.",
      cost: 65,
      sheetKey: "mineral_gems_2",
      sheetUrl: "assets/sprites/mineral_gems_2_4x1.png",
      frameIndex: 2,
      accentHex: "#c78cff"
    },
    {
      id: "corundum",
      mineralName: "Ruby Corundum",
      compoundName: "Aluminum Oxide",
      cationId: "Al",
      anionId: "O",
      formulaPlain: "Al2O3",
      formulaDisplay: "Al\u2082O\u2083",
      fact: "Crimson gemstone spire: two Al\xB3\u207A (+6) match three O\xB2\u207B (\u22126)!",
      cost: 75,
      sheetKey: "mineral_gems_1",
      sheetUrl: "assets/sprites/mineral_gems_4x1.png",
      frameIndex: 2,
      accentHex: "#ff5c8a"
    },
    {
      id: "calcnitride",
      mineralName: "Star Prism",
      compoundName: "Calcium Nitride",
      cationId: "Ca",
      anionId: "N",
      formulaPlain: "Ca3N2",
      formulaDisplay: "Ca\u2083N\u2082",
      fact: "Master-tier ionic lattice: three Ca\xB2\u207A (+6) meet two N\xB3\u207B (\u22126).",
      cost: 90,
      sheetKey: "mineral_gems_2",
      sheetUrl: "assets/sprites/mineral_gems_2_4x1.png",
      frameIndex: 3,
      accentHex: "#eef8ff"
    }
  ];
  var ORDER_SEQUENCE = [
    { c: "Na", a: "Cl", bonus: 15 },
    // NaCl (1:1)
    { c: "Ca", a: "Cl", bonus: 20 },
    // CaCl2 (1:2)
    { c: "Mg", a: "O", bonus: 20 },
    // MgO (1:1, 2+/2-)
    { c: "Ca", a: "F", bonus: 25 },
    // CaF2 (1:2)
    { c: "Na", a: "O", bonus: 25 },
    // Na2O (2:1)
    { c: "Al", a: "Cl", bonus: 30 },
    // AlCl3 (1:3)
    { c: "K", a: "S", bonus: 25 },
    // K2S (2:1)
    { c: "Al", a: "O", bonus: 40 },
    // Al2O3 (2:3)
    { c: "Ca", a: "S", bonus: 25 },
    // CaS (1:1)
    { c: "Al", a: "N", bonus: 30 },
    // AlN (1:1, 3+/3-)
    { c: "Mg", a: "Br", bonus: 25 },
    // MgBr2 (1:2)
    { c: "Ca", a: "N", bonus: 45 },
    // Ca3N2 (3:2)
    { c: "Fe", a: "O", bonus: 40 },
    // Fe2O3 (2:3)
    { c: "K", a: "Cl", bonus: 20 },
    // KCl (1:1)
    { c: "Li", a: "N", bonus: 35 },
    // Li3N (3:1)
    { c: "Mg", a: "P", bonus: 45 }
    // Mg3P2 (3:2)
  ];
  function buildOrder(roundIndex) {
    const entry = ORDER_SEQUENCE[roundIndex % ORDER_SEQUENCE.length];
    const cation = IONS[entry.c];
    const anion = IONS[entry.a];
    const ratio = getEmpiricalRatio(cation, anion);
    const { plain, display } = formatFormula(cation, ratio.cCount, anion, ratio.aCount);
    const mineral = MINERAL_EXHIBITS.find((m) => m.formulaPlain === plain);
    return {
      cationId: cation.id,
      anionId: anion.id,
      compoundName: getCompoundName(cation, anion),
      formulaDisplay: display,
      formulaPlain: plain,
      bonusGems: entry.bonus,
      mineralId: mineral?.id
    };
  }
  function buildTrayForOrder(order) {
    const targetC = IONS[order.cationId];
    const targetA = IONS[order.anionId];
    const otherCations = CATION_IDS.filter((id) => id !== order.cationId).map((id) => IONS[id]);
    const otherAnions = ANION_IDS.filter((id) => id !== order.anionId).map((id) => IONS[id]);
    const pickedC = [targetC];
    for (const c of shuffleCopy(otherCations)) {
      if (pickedC.length >= 3) break;
      if (!pickedC.some((x) => x.charge === c.charge) || pickedC.length === 2) {
        pickedC.push(c);
      }
    }
    while (pickedC.length < 3) {
      const next = otherCations.find((c) => !pickedC.includes(c));
      if (!next) break;
      pickedC.push(next);
    }
    const pickedA = [targetA];
    for (const a of shuffleCopy(otherAnions)) {
      if (pickedA.length >= 3) break;
      if (!pickedA.some((x) => x.charge === a.charge) || pickedA.length === 2) {
        pickedA.push(a);
      }
    }
    while (pickedA.length < 3) {
      const next = otherAnions.find((a) => !pickedA.includes(a));
      if (!next) break;
      pickedA.push(next);
    }
    pickedC.sort((a, b) => a.charge - b.charge || a.symbol.localeCompare(b.symbol));
    pickedA.sort((a, b) => b.charge - a.charge || a.symbol.localeCompare(b.symbol));
    return { cations: pickedC, anions: pickedA };
  }
  function shuffleCopy(arr) {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  function evaluatePad(ions) {
    let netCharge = 0;
    const cationMap = /* @__PURE__ */ new Map();
    const anionMap = /* @__PURE__ */ new Map();
    for (const ion of ions) {
      netCharge += ion.charge;
      if (ion.kind === "cation") {
        const prev = cationMap.get(ion.id);
        cationMap.set(ion.id, { def: ion, count: (prev?.count ?? 0) + 1 });
      } else {
        const prev = anionMap.get(ion.id);
        anionMap.set(ion.id, { def: ion, count: (prev?.count ?? 0) + 1 });
      }
    }
    const cationTypes = [...cationMap.values()].map((v) => v.def);
    const anionTypes = [...anionMap.values()].map((v) => v.def);
    const cationCount = [...cationMap.values()].reduce((s, v) => s + v.count, 0);
    const anionCount = [...anionMap.values()].reduce((s, v) => s + v.count, 0);
    if (ions.length === 0) {
      return {
        netCharge: 0,
        cationTypes,
        anionTypes,
        cationCount,
        anionCount,
        isValidNeutral: false,
        reason: "Place metal (+) and nonmetal (\u2212) ions!",
        formulaPlain: "",
        formulaDisplay: "",
        compoundName: "",
        simplified: false
      };
    }
    if (cationTypes.length > 1 || anionTypes.length > 1) {
      return {
        netCharge,
        cationTypes,
        anionTypes,
        cationCount,
        anionCount,
        isValidNeutral: false,
        reason: "Pair one metal type with one nonmetal type!",
        formulaPlain: "",
        formulaDisplay: "",
        compoundName: "",
        simplified: false
      };
    }
    if (cationTypes.length === 0) {
      return {
        netCharge,
        cationTypes,
        anionTypes,
        cationCount,
        anionCount,
        isValidNeutral: false,
        reason: "Add a positive metal cation (+)!",
        formulaPlain: "",
        formulaDisplay: "",
        compoundName: "",
        simplified: false
      };
    }
    if (anionTypes.length === 0) {
      return {
        netCharge,
        cationTypes,
        anionTypes,
        cationCount,
        anionCount,
        isValidNeutral: false,
        reason: "Add a negative nonmetal anion (\u2212)!",
        formulaPlain: "",
        formulaDisplay: "",
        compoundName: "",
        simplified: false
      };
    }
    if (netCharge !== 0) {
      const signStr = netCharge > 0 ? `+${netCharge}` : `${netCharge}`;
      const needStr = netCharge > 0 ? `\u2212${netCharge}` : `+${Math.abs(netCharge)}`;
      return {
        netCharge,
        cationTypes,
        anionTypes,
        cationCount,
        anionCount,
        isValidNeutral: false,
        reason: `Net charge ${signStr} \u2014 needs ${needStr} to reach 0!`,
        formulaPlain: "",
        formulaDisplay: "",
        compoundName: "",
        simplified: false
      };
    }
    const cDef = cationTypes[0];
    const aDef = anionTypes[0];
    const fmt = formatFormula(cDef, cationCount, aDef, anionCount);
    return {
      netCharge: 0,
      cationTypes,
      anionTypes,
      cationCount,
      anionCount,
      isValidNeutral: true,
      reason: "Balanced! Ready to bond!",
      formulaPlain: fmt.plain,
      formulaDisplay: fmt.display,
      compoundName: getCompoundName(cDef, aDef),
      simplified: fmt.simplified
    };
  }

  // src/ui/galleryModal.ts
  var GalleryModal = class {
    overlay;
    grid;
    gemsEl;
    progressEl;
    closeBtn;
    callbacks;
    isOpen = false;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.overlay = document.getElementById("gallery-overlay");
      this.grid = document.getElementById("gallery-grid");
      this.gemsEl = document.getElementById("gallery-gems-count");
      this.progressEl = document.getElementById("gallery-progress-text");
      this.closeBtn = document.getElementById("gallery-close-btn");
      this.closeBtn?.addEventListener("click", () => {
        soundManager.play("click");
        this.close();
      });
      this.overlay?.addEventListener("click", (e) => {
        if (e.target === this.overlay) {
          soundManager.play("click");
          this.close();
        }
      });
    }
    open() {
      this.isOpen = true;
      this.render();
      this.overlay?.classList.add("open");
    }
    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.overlay?.classList.remove("open");
      this.callbacks.onClose();
    }
    get openState() {
      return this.isOpen;
    }
    render() {
      if (!this.grid || !this.gemsEl || !this.progressEl) return;
      const save = this.callbacks.getSave();
      this.gemsEl.textContent = `\u25C6 ${save.gems}`;
      this.progressEl.textContent = `${save.unlockedExhibits.length} / ${MINERAL_EXHIBITS.length} Exhibits`;
      this.grid.innerHTML = "";
      for (const ex of MINERAL_EXHIBITS) {
        const unlocked = save.unlockedExhibits.includes(ex.id);
        const synthesized = save.synthesizedFormulas.includes(ex.formulaPlain);
        const finalCost = synthesized ? Math.ceil(ex.cost * 0.5) : ex.cost;
        const canAfford = save.gems >= finalCost;
        const card = document.createElement("div");
        card.className = `exhibit-card ${unlocked ? "unlocked" : "locked"}`;
        const spriteBox = document.createElement("div");
        spriteBox.className = "exhibit-sprite-box";
        const sprite = document.createElement("div");
        sprite.className = "exhibit-sprite";
        const bgPosX = ex.frameIndex === 0 ? "0%" : `${ex.frameIndex / 3 * 100}%`;
        sprite.style.backgroundImage = `url('${ex.sheetUrl}')`;
        sprite.style.backgroundSize = "400% 100%";
        sprite.style.backgroundPosition = `${bgPosX} 50%`;
        spriteBox.appendChild(sprite);
        const nameEl = document.createElement("div");
        nameEl.className = "exhibit-name";
        nameEl.textContent = ex.mineralName;
        const formulaEl = document.createElement("div");
        formulaEl.className = "exhibit-formula";
        formulaEl.textContent = `${ex.formulaDisplay} \xB7 ${ex.compoundName}`;
        const chemEl = document.createElement("div");
        chemEl.className = "exhibit-chem";
        chemEl.textContent = ex.fact;
        card.appendChild(spriteBox);
        card.appendChild(nameEl);
        card.appendChild(formulaEl);
        card.appendChild(chemEl);
        if (unlocked) {
          const tag = document.createElement("div");
          tag.className = "exhibit-unlocked-tag";
          tag.textContent = "\u2605 ON DISPLAY";
          card.appendChild(tag);
        } else {
          if (synthesized) {
            const note = document.createElement("div");
            note.className = "exhibit-discount-note";
            note.textContent = "Synthesized! 50% Off";
            card.appendChild(note);
          }
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "exhibit-action-btn";
          btn.disabled = !canAfford;
          btn.textContent = canAfford ? `UNLOCK \u25C6 ${finalCost}` : `NEED \u25C6 ${finalCost}`;
          btn.addEventListener("click", () => {
            if (save.gems < finalCost) return;
            soundManager.play("unlock");
            this.callbacks.onUnlock(ex, finalCost);
            this.render();
          });
          card.appendChild(btn);
        }
        this.grid.appendChild(card);
      }
    }
  };

  // src/scenes/PlayScene.ts
  var MAX_PAD_IONS = 6;
  var PlayScene = class extends import_phaser2.default.Scene {
    bg;
    pad;
    padAura;
    arcGfx;
    hudGfx;
    matchmaker;
    wandGlow;
    matchmakerSpeech;
    // HUD text & interactive buttons
    scoreText;
    orderTitleText;
    orderDetailText;
    chargeBadgeBg;
    chargeValueText;
    chargeHintText;
    galleryBtn;
    galleryBtnBg;
    galleryBtnLabel;
    muteBtn;
    muteBtnBg;
    muteBtnLabel;
    bondBtn;
    bondBtnBg;
    bondBtnLabel;
    clearBtn;
    clearBtnBg;
    clearBtnLabel;
    skipBtn;
    skipBtnBg;
    skipBtnLabel;
    cationHeaderText;
    anionHeaderText;
    // Gameplay state
    saveState;
    score = 0;
    streak = 0;
    roundIndex = 0;
    currentOrder;
    trayCations = [];
    trayAnions = [];
    trayTokens = [];
    padSlots = [];
    // Dragging state
    dragGhost = null;
    draggingDef = null;
    dragStartX = 0;
    dragStartY = 0;
    // Layout metrics
    padX = 0;
    padY = 0;
    padRadius = 120;
    tokenSize = 68;
    isCompact = false;
    isPortrait = false;
    // Timers & juice
    elapsed = 0;
    busy = false;
    shockFlash = 0;
    neutralBeam = 0;
    galleryModal;
    unsubscribeAutoSave = null;
    sparkEmitter;
    constructor() {
      super({ key: "PlayScene" });
    }
    init() {
      this.score = 0;
      this.streak = 0;
      this.roundIndex = 0;
      this.padSlots = [];
      this.trayTokens = [];
      this.dragGhost = null;
      this.draggingDef = null;
      this.elapsed = 0;
      this.busy = false;
      this.shockFlash = 0;
      this.neutralBeam = 0;
    }
    create() {
      const existingSave = this.registry.get("saveState");
      this.saveState = existingSave ? {
        ...existingSave,
        unlockedExhibits: [...existingSave.unlockedExhibits],
        synthesizedFormulas: [...existingSave.synthesizedFormulas]
      } : {
        schemaVersion: 1,
        gems: 0,
        highScore: 0,
        unlockedExhibits: [],
        synthesizedFormulas: [],
        muted: false
      };
      soundManager.unlockAndStartBgm();
      const w = this.scale.width;
      const h = this.scale.height;
      this.bg = this.add.image(w / 2, h / 2, "crystal_floor").setDepth(0);
      this.hudGfx = this.add.graphics().setDepth(2);
      this.padAura = this.add.graphics().setDepth(3);
      this.pad = this.add.image(w / 2, h / 2, "crystal_pad").setDepth(4);
      this.arcGfx = this.add.graphics().setDepth(15);
      this.sparkEmitter = this.add.particles(0, 0, "spark_dot", {
        speed: { min: 60, max: 260 },
        scale: { start: 0.7, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 650,
        blendMode: "ADD",
        emitting: false
      }).setDepth(24);
      this.wandGlow = this.add.image(0, 0, "spark_dot").setDepth(6).setBlendMode(import_phaser2.default.BlendModes.ADD).setTint(11898111);
      this.matchmaker = this.add.sprite(0, 0, "matchmaker_idle", 0).setDepth(7).play("matchmaker_hover");
      this.matchmakerSpeech = this.add.text(0, 0, "Tap or drag ions!", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#f5f0ff",
        align: "center",
        backgroundColor: "#191038cc",
        padding: { x: 8, y: 5 }
      }).setOrigin(0.5).setDepth(12);
      this.scoreText = this.add.text(0, 0, "SCORE 0 \xB7 \xD71", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        color: "#fff2be",
        stroke: "#120826",
        strokeThickness: 4
      }).setOrigin(0, 0.5).setDepth(12);
      this.orderTitleText = this.add.text(0, 0, "ORDER: Sodium Chloride", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        color: "#ffe382",
        stroke: "#120826",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(12);
      this.orderDetailText = this.add.text(0, 0, "Pair Na\u207A & Cl\u207B  \xB7  Bonus +15 \u25C6", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#c9efff"
      }).setOrigin(0.5).setDepth(12);
      this.chargeBadgeBg = this.add.graphics().setDepth(11);
      this.chargeValueText = this.add.text(0, 0, "NET CHARGE: 0", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "19px",
        color: "#e5dcff",
        stroke: "#100722",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(12);
      this.chargeHintText = this.add.text(0, 0, "Place metal (+) and nonmetal (\u2212) ions!", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#c7c0e8",
        align: "center"
      }).setOrigin(0.5).setDepth(12);
      this.cationHeaderText = this.add.text(0, 0, "METAL CATIONS (+)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#ffb07c",
        stroke: "#120826",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(12);
      this.anionHeaderText = this.add.text(0, 0, "NONMETAL ANIONS (\u2212)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#7eeaff",
        stroke: "#120826",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(12);
      this.galleryBtn = this.add.container(0, 0).setDepth(14);
      this.galleryBtnBg = this.add.graphics();
      this.galleryBtnLabel = this.add.text(0, 0, "\u25C6 0  GALLERY", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#ffe58f"
      }).setOrigin(0.5);
      this.galleryBtn.add([this.galleryBtnBg, this.galleryBtnLabel]);
      this.galleryBtn.setSize(150, 44).setInteractive({ useHandCursor: true });
      this.galleryBtn.on("pointerdown", () => {
        soundManager.play("click");
        this.openGallery();
      });
      this.muteBtn = this.add.container(0, 0).setDepth(14);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnLabel = this.add.text(0, 0, this.saveState.muted ? "MUTE" : "SFX", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#e6deff"
      }).setOrigin(0.5);
      this.muteBtn.add([this.muteBtnBg, this.muteBtnLabel]);
      this.muteBtn.setSize(56, 44).setInteractive({ useHandCursor: true });
      this.muteBtn.on("pointerdown", () => {
        const muted = soundManager.toggleMute();
        this.saveState.muted = muted;
        this.muteBtnLabel.setText(muted ? "MUTE" : "SFX");
        this.drawTopButtons();
        void persistSaveState(this.saveState);
        if (!muted) soundManager.play("click");
      });
      this.bondBtn = this.add.container(0, 0).setDepth(14);
      this.bondBtnBg = this.add.graphics();
      this.bondBtnLabel = this.add.text(0, 0, "BOND!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.bondBtn.add([this.bondBtnBg, this.bondBtnLabel]);
      this.bondBtn.setSize(134, 52).setInteractive({ useHandCursor: true });
      this.bondBtn.on("pointerdown", () => this.attemptBond());
      this.clearBtn = this.add.container(0, 0).setDepth(14);
      this.clearBtnBg = this.add.graphics();
      this.clearBtnLabel = this.add.text(0, 0, "CLEAR", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#e0d6ff"
      }).setOrigin(0.5);
      this.clearBtn.add([this.clearBtnBg, this.clearBtnLabel]);
      this.clearBtn.setSize(134, 44).setInteractive({ useHandCursor: true });
      this.clearBtn.on("pointerdown", () => this.clearPad(true));
      this.skipBtn = this.add.container(0, 0).setDepth(14);
      this.skipBtnBg = this.add.graphics();
      this.skipBtnLabel = this.add.text(0, 0, "NEW ORDER", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#b6e6ff"
      }).setOrigin(0.5);
      this.skipBtn.add([this.skipBtnBg, this.skipBtnLabel]);
      this.skipBtn.setSize(134, 44).setInteractive({ useHandCursor: true });
      this.skipBtn.on("pointerdown", () => {
        if (this.busy) return;
        soundManager.play("click");
        this.clearPad(false);
        this.roundIndex += 1;
        this.loadRound();
      });
      this.input.on("pointermove", this.onPointerMove, this);
      this.input.on("pointerup", this.onPointerUp, this);
      this.input.keyboard?.on("keydown-ENTER", () => this.attemptBond());
      this.input.keyboard?.on("keydown-SPACE", () => this.attemptBond());
      this.input.keyboard?.on("keydown-BACKSPACE", () => this.removeLastIon());
      this.input.keyboard?.on("keydown-C", () => this.clearPad(true));
      this.input.keyboard?.on("keydown-G", () => {
        if (this.galleryModal.openState) this.galleryModal.close();
        else this.openGallery();
      });
      this.galleryModal = new GalleryModal({
        getSave: () => this.saveState,
        onUnlock: (exhibit, paidCost) => {
          this.saveState.gems = Math.max(0, this.saveState.gems - paidCost);
          if (!this.saveState.unlockedExhibits.includes(exhibit.id)) {
            this.saveState.unlockedExhibits.push(exhibit.id);
          }
          this.registry.set("saveState", this.saveState);
          void persistSaveState(this.saveState);
          this.refreshHudText();
          this.syncWindowState();
        },
        onClose: () => {
          this.syncWindowState();
        }
      });
      this.unsubscribeAutoSave = registerAutoSave(() => this.saveState);
      this.loadRound();
      this.layout(w, h);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.input.off("pointermove", this.onPointerMove, this);
        this.input.off("pointerup", this.onPointerUp, this);
        this.unsubscribeAutoSave?.();
        this.unsubscribeAutoSave = null;
        this.galleryModal?.close();
      });
      this.syncWindowState();
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    openGallery() {
      this.galleryModal.open();
      this.syncWindowState();
    }
    loadRound() {
      this.currentOrder = buildOrder(this.roundIndex);
      const tray = buildTrayForOrder(this.currentOrder);
      this.trayCations = tray.cations;
      this.trayAnions = tray.anions;
      this.rebuildTrayTokens();
      this.refreshOrderBanner();
      this.refreshChargeUI();
      this.layout(this.scale.width, this.scale.height);
      this.syncWindowState();
    }
    rebuildTrayTokens() {
      for (const t of this.trayTokens) {
        t.container.destroy();
      }
      this.trayTokens = [];
      const allDefs = [...this.trayCations, ...this.trayAnions];
      for (const def of allDefs) {
        const container = this.createIonTokenContainer(def, this.tokenSize, true);
        container.setDepth(16);
        const hitRadius = Math.max(36, this.tokenSize * 0.56);
        container.setSize(hitRadius * 2, hitRadius * 2);
        container.setInteractive({ useHandCursor: true });
        container.on("pointerdown", (pointer) => {
          if (this.busy || this.galleryModal.openState) return;
          soundManager.unlockAndStartBgm();
          this.startDraggingIon(def, pointer.x, pointer.y);
        });
        this.trayTokens.push({ def, container, homeX: 0, homeY: 0 });
      }
    }
    createIonTokenContainer(def, size, showNameCaption) {
      const c = this.add.container(0, 0);
      const gemKey = def.kind === "cation" ? "cation_gem" : "anion_gem";
      const gem = this.add.image(0, 0, gemKey).setDisplaySize(size, size);
      const symFontSize = Math.round(size * 0.34);
      const chgFontSize = Math.round(size * 0.21);
      const sym = this.add.text(-size * 0.08, size * 0.04, def.symbol, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: `${symFontSize}px`,
        color: "#ffffff",
        stroke: "#16092c",
        strokeThickness: 5
      }).setOrigin(0.5);
      const chg = this.add.text(size * 0.2, -size * 0.16, def.chargeLabel, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: `${chgFontSize}px`,
        color: def.kind === "cation" ? "#ffe89c" : "#a8f9ff",
        stroke: "#14082a",
        strokeThickness: 4
      }).setOrigin(0.5);
      c.add([gem, sym, chg]);
      if (showNameCaption) {
        const caption = this.add.text(0, size * 0.54, def.name, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          color: "#e5dcff",
          stroke: "#100722",
          strokeThickness: 3
        }).setOrigin(0.5, 0);
        caption.setName("caption");
        c.add(caption);
      }
      return c;
    }
    startDraggingIon(def, x, y) {
      this.draggingDef = def;
      this.dragStartX = x;
      this.dragStartY = y;
      if (this.dragGhost) {
        this.dragGhost.destroy();
      }
      this.dragGhost = this.createIonTokenContainer(def, this.tokenSize * 1.08, false).setPosition(x, y).setDepth(30).setAlpha(0.95);
      soundManager.play("click", def.kind === "cation" ? 1.08 : 0.94);
    }
    onPointerMove(pointer) {
      if (!this.dragGhost) return;
      this.dragGhost.setPosition(pointer.x, pointer.y);
    }
    onPointerUp(pointer) {
      if (!this.draggingDef || !this.dragGhost) return;
      const def = this.draggingDef;
      const distMoved = import_phaser2.default.Math.Distance.Between(this.dragStartX, this.dragStartY, pointer.x, pointer.y);
      const distToPad = import_phaser2.default.Math.Distance.Between(pointer.x, pointer.y, this.padX, this.padY);
      this.dragGhost.destroy();
      this.dragGhost = null;
      this.draggingDef = null;
      if (distMoved < 16 || distToPad <= this.padRadius * 1.45) {
        this.addIonToPad(def, pointer.x, pointer.y);
      }
    }
    addIonToPad(def, startX, startY) {
      if (this.busy) return;
      if (this.padSlots.length >= MAX_PAD_IONS) {
        this.triggerElectroShock("Pad overloaded! Net charge was not 0.");
        return;
      }
      const slotIndex = this.padSlots.length;
      const ionSize = Math.max(46, Math.min(72, this.padRadius * 0.56));
      const container = this.createIonTokenContainer(def, ionSize, false).setPosition(startX, startY).setDepth(18).setScale(0.5);
      container.setSize(ionSize, ionSize).setInteractive({ useHandCursor: true });
      const slotObj = { def, container, slotIndex };
      container.on("pointerdown", () => {
        if (this.busy || this.galleryModal.openState) return;
        this.removePadSlot(slotObj);
      });
      this.padSlots.push(slotObj);
      this.repositionPadSlots(true);
      soundManager.play("place", 0.92 + this.padSlots.length * 0.05);
      vibrateLight(12);
      this.refreshChargeUI();
      this.syncWindowState();
    }
    removePadSlot(target) {
      const idx = this.padSlots.indexOf(target);
      if (idx === -1) return;
      this.padSlots.splice(idx, 1);
      this.tweens.add({
        targets: target.container,
        scale: 0.2,
        alpha: 0,
        duration: 140,
        onComplete: () => target.container.destroy()
      });
      soundManager.play("remove");
      this.repositionPadSlots(true);
      this.refreshChargeUI();
      this.syncWindowState();
    }
    removeLastIon() {
      if (this.busy || this.padSlots.length === 0) return;
      const last = this.padSlots[this.padSlots.length - 1];
      this.removePadSlot(last);
    }
    clearPad(playSfx) {
      if (this.busy) return;
      if (this.padSlots.length === 0) return;
      for (const s of this.padSlots) {
        s.container.destroy();
      }
      this.padSlots = [];
      if (playSfx) soundManager.play("remove");
      this.refreshChargeUI();
      this.syncWindowState();
    }
    repositionPadSlots(animate) {
      const count = this.padSlots.length;
      const ringR = count <= 1 ? 0 : Math.min(this.padRadius * 0.48, 36 + count * 9);
      this.padSlots.forEach((slot, i) => {
        slot.slotIndex = i;
        const angle = count === 2 ? i * Math.PI : -Math.PI / 2 + i / Math.max(1, count) * Math.PI * 2;
        const tx = this.padX + Math.cos(angle) * ringR;
        const ty = this.padY + Math.sin(angle) * ringR;
        if (animate) {
          this.tweens.add({
            targets: slot.container,
            x: tx,
            y: ty,
            scale: 1,
            duration: 200,
            ease: "Back.easeOut"
          });
        } else {
          slot.container.setPosition(tx, ty).setScale(1);
        }
      });
    }
    attemptBond() {
      if (this.busy || this.galleryModal.openState) return;
      if (this.padSlots.length === 0) {
        this.showFloatingBanner("Place ions on the pad first!", "#ffd466");
        soundManager.play("click", 0.8);
        return;
      }
      const evalRes = evaluatePad(this.padSlots.map((s) => s.def));
      if (!evalRes.isValidNeutral) {
        this.triggerElectroShock(evalRes.reason);
        return;
      }
      this.busy = true;
      soundManager.play("bond");
      vibrateLight(28);
      const isOrderMatch = evalRes.formulaPlain === this.currentOrder.formulaPlain;
      const mineralMatch = MINERAL_EXHIBITS.find((m) => m.formulaPlain === evalRes.formulaPlain);
      const isNewFormula = !this.saveState.synthesizedFormulas.includes(evalRes.formulaPlain);
      if (isNewFormula) {
        this.saveState.synthesizedFormulas.push(evalRes.formulaPlain);
      }
      this.streak += 1;
      const basePoints = 50 + (evalRes.cationCount + evalRes.anionCount) * 15;
      const streakBonus = Math.min(this.streak, 5);
      const gainedScore = basePoints * streakBonus + (isOrderMatch ? 100 : 0);
      const baseGems = 10 + (evalRes.cationCount + evalRes.anionCount) * 3;
      const gainedGems = baseGems + (isOrderMatch ? this.currentOrder.bonusGems : 0) + (isNewFormula ? 5 : 0);
      this.score += gainedScore;
      this.saveState.gems += gainedGems;
      if (this.score > this.saveState.highScore) {
        this.saveState.highScore = this.score;
      }
      this.registry.set("saveState", this.saveState);
      void persistSaveState(this.saveState);
      const slotsToClear = [...this.padSlots];
      for (const s of slotsToClear) {
        this.tweens.add({
          targets: s.container,
          x: this.padX,
          y: this.padY,
          scale: 0.25,
          angle: 180,
          alpha: 0,
          duration: 360,
          ease: "Cubic.easeIn",
          onComplete: () => s.container.destroy()
        });
      }
      this.padSlots = [];
      this.time.delayedCall(260, () => {
        this.sparkEmitter.setParticleTint([16770447, 8257486, 8317695, 16752373]);
        this.sparkEmitter.explode(36, this.padX, this.padY);
        const subtitle = isOrderMatch ? `ORDER COMPLETE!  +${gainedGems} \u25C6` : `+${gainedGems} \u25C6  ${evalRes.simplified ? "(Simplified ratio!)" : ""}`;
        this.showFloatingBanner(`${evalRes.formulaDisplay}  ${evalRes.compoundName}
${subtitle}`, "#7dffce");
        if (mineralMatch && !this.saveState.unlockedExhibits.includes(mineralMatch.id)) {
          this.matchmakerSpeech.setText(`\u2605 ${mineralMatch.mineralName} 50% off in Gallery!`);
        } else {
          this.matchmakerSpeech.setText(`Sparkling ${evalRes.formulaDisplay}!`);
        }
        this.refreshHudText();
        this.refreshChargeUI();
        this.syncWindowState();
      });
      this.time.delayedCall(920, () => {
        this.busy = false;
        if (isOrderMatch) {
          this.roundIndex += 1;
          this.loadRound();
        }
        this.syncWindowState();
      });
    }
    triggerElectroShock(reason) {
      this.busy = true;
      this.shockFlash = 0.45;
      this.streak = 0;
      this.score = Math.max(0, this.score - 10);
      soundManager.play("shock");
      vibrateLight(40);
      this.cameras.main.shake(200, 9e-3);
      this.sparkEmitter.setParticleTint([16735370, 16757575, 14247679]);
      this.sparkEmitter.explode(24, this.padX, this.padY);
      const slots = [...this.padSlots];
      this.padSlots = [];
      for (const s of slots) {
        const ang = import_phaser2.default.Math.Angle.Between(this.padX, this.padY, s.container.x, s.container.y) + (Math.random() - 0.5) * 0.5;
        this.tweens.add({
          targets: s.container,
          x: s.container.x + Math.cos(ang) * 140,
          y: s.container.y + Math.sin(ang) * 140,
          alpha: 0,
          scale: 0.3,
          duration: 320,
          ease: "Quad.easeOut",
          onComplete: () => s.container.destroy()
        });
      }
      this.showFloatingBanner(`\u26A1 ELECTRO SHOCK! (\u221210)
${reason}`, "#ff85a2");
      this.matchmakerSpeech.setText("Zzzap! Balance to 0!");
      this.refreshHudText();
      this.refreshChargeUI();
      this.syncWindowState();
      this.time.delayedCall(460, () => {
        this.busy = false;
        this.syncWindowState();
      });
    }
    showFloatingBanner(message, color) {
      const txt = this.add.text(this.padX, this.padY - this.padRadius * 0.2, message, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: this.isCompact ? "18px" : "24px",
        color,
        align: "center",
        stroke: "#120726",
        strokeThickness: 6
      }).setOrigin(0.5).setDepth(28);
      this.tweens.add({
        targets: txt,
        y: txt.y - 54,
        alpha: { from: 1, to: 0 },
        duration: 1250,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    refreshOrderBanner() {
      const c = this.currentOrder.cationId;
      const a = this.currentOrder.anionId;
      const cIon = this.trayCations.find((x) => x.id === c);
      const aIon = this.trayAnions.find((x) => x.id === a);
      const mineral = this.currentOrder.mineralId ? MINERAL_EXHIBITS.find((m) => m.id === this.currentOrder.mineralId) : void 0;
      const tag = mineral ? ` \xB7 \u2605 ${mineral.mineralName}` : "";
      this.orderTitleText.setText(`ORDER: ${this.currentOrder.compoundName}${tag}`);
      this.orderDetailText.setText(
        `Pair ${cIon?.symbol ?? c}${cIon?.chargeLabel ?? "+"} & ${aIon?.symbol ?? a}${aIon?.chargeLabel ?? "\u2212"}  \xB7  Bonus +${this.currentOrder.bonusGems} \u25C6`
      );
    }
    refreshHudText() {
      const mult = Math.min(Math.max(1, this.streak + 1), 5);
      this.scoreText.setText(`SCORE ${this.score} \xB7 \xD7${mult}`);
      const unlockedCount = this.saveState.unlockedExhibits.length;
      this.galleryBtnLabel.setText(`\u25C6 ${this.saveState.gems}  GALLERY ${unlockedCount}/${MINERAL_EXHIBITS.length}`);
      this.drawTopButtons();
    }
    refreshChargeUI() {
      const evalRes = evaluatePad(this.padSlots.map((s) => s.def));
      const chargeStr = evalRes.netCharge > 0 ? `+${evalRes.netCharge}` : evalRes.netCharge < 0 ? `\u2212${Math.abs(evalRes.netCharge)}` : "0";
      if (this.padSlots.length === 0) {
        this.chargeValueText.setText("NET CHARGE: 0").setColor("#d9d0ff");
        this.chargeHintText.setText("Tap or drag cations (+) and anions (\u2212) onto the pad").setColor("#c2b8e8");
        this.wandGlow.setTint(11898111);
        this.matchmakerSpeech.setText("Ready to bond!");
      } else if (evalRes.isValidNeutral) {
        this.chargeValueText.setText(`NET CHARGE: 0 \u2713  (${evalRes.formulaDisplay})`).setColor("#7dffce");
        this.chargeHintText.setText(`${evalRes.compoundName} \u2014 Press BOND!`).setColor("#a8ffe0");
        this.wandGlow.setTint(6553533);
        this.matchmakerSpeech.setText(`Perfect 0! Bond ${evalRes.formulaDisplay}!`);
      } else if (evalRes.netCharge > 0) {
        this.chargeValueText.setText(`NET CHARGE: ${chargeStr}`).setColor("#ff9d76");
        this.chargeHintText.setText(evalRes.reason).setColor("#ffd4b8");
        this.wandGlow.setTint(16743252);
        this.matchmakerSpeech.setText(`Too positive (${chargeStr})!`);
      } else if (evalRes.netCharge < 0) {
        this.chargeValueText.setText(`NET CHARGE: ${chargeStr}`).setColor("#7ee8ff");
        this.chargeHintText.setText(evalRes.reason).setColor("#bfefff");
        this.wandGlow.setTint(5099745);
        this.matchmakerSpeech.setText(`Too negative (${chargeStr})!`);
      } else {
        this.chargeValueText.setText("NET CHARGE: 0").setColor("#ffd466");
        this.chargeHintText.setText(evalRes.reason).setColor("#ffe7a8");
        this.wandGlow.setTint(16762941);
        this.matchmakerSpeech.setText("One metal + one nonmetal!");
      }
      this.drawActionButtons(evalRes.isValidNeutral, this.padSlots.length > 0);
      this.drawChargePlate(evalRes.isValidNeutral, evalRes.netCharge, this.padSlots.length > 0);
    }
    drawTopButtons() {
      const canAffordAny = MINERAL_EXHIBITS.some((ex) => {
        if (this.saveState.unlockedExhibits.includes(ex.id)) return false;
        const syn = this.saveState.synthesizedFormulas.includes(ex.formulaPlain);
        const cost = syn ? Math.ceil(ex.cost * 0.5) : ex.cost;
        return this.saveState.gems >= cost;
      });
      const gw = this.isCompact ? 154 : 188;
      const gh = 42;
      this.galleryBtn.setSize(gw, gh);
      this.galleryBtnBg.clear();
      this.galleryBtnBg.fillStyle(canAffordAny ? 4533125 : 2365258, 0.94);
      this.galleryBtnBg.fillRoundedRect(-gw / 2, -gh / 2, gw, gh, 12);
      this.galleryBtnBg.lineStyle(2, canAffordAny ? 16766054 : 10188031, 1);
      this.galleryBtnBg.strokeRoundedRect(-gw / 2, -gh / 2, gw, gh, 12);
      const mw = 54;
      const mh = 42;
      this.muteBtn.setSize(mw, mh);
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(2168388, 0.92);
      this.muteBtnBg.fillRoundedRect(-mw / 2, -mh / 2, mw, mh, 12);
      this.muteBtnBg.lineStyle(1.5, 9399784, 0.9);
      this.muteBtnBg.strokeRoundedRect(-mw / 2, -mh / 2, mw, mh, 12);
    }
    drawActionButtons(isReadyNeutral, hasIons) {
      const bw = this.isCompact ? 112 : 138;
      const bh = this.isCompact ? 46 : 52;
      const sh = this.isCompact ? 38 : 44;
      this.bondBtn.setSize(bw, bh);
      this.bondBtnBg.clear();
      if (isReadyNeutral) {
        this.bondBtnBg.fillStyle(2673038, 1);
        this.bondBtnBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
        this.bondBtnBg.lineStyle(3, 12124127, 1);
        this.bondBtnBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
        this.bondBtnLabel.setText("BOND!").setColor("#07261a");
      } else if (hasIons) {
        this.bondBtnBg.fillStyle(4926074, 0.95);
        this.bondBtnBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
        this.bondBtnBg.lineStyle(2, 13077759, 0.9);
        this.bondBtnBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
        this.bondBtnLabel.setText("BOND").setColor("#f0e5ff");
      } else {
        this.bondBtnBg.fillStyle(2365762, 0.85);
        this.bondBtnBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
        this.bondBtnBg.lineStyle(1.5, 7034526, 0.7);
        this.bondBtnBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
        this.bondBtnLabel.setText("BOND").setColor("#9184b8");
      }
      this.clearBtn.setSize(bw, sh);
      this.clearBtnBg.clear();
      this.clearBtnBg.fillStyle(2365256, 0.92);
      this.clearBtnBg.fillRoundedRect(-bw / 2, -sh / 2, bw, sh, 12);
      this.clearBtnBg.lineStyle(1.5, 10188031, 0.85);
      this.clearBtnBg.strokeRoundedRect(-bw / 2, -sh / 2, bw, sh, 12);
      this.skipBtn.setSize(bw, sh);
      this.skipBtnBg.clear();
      this.skipBtnBg.fillStyle(1776198, 0.92);
      this.skipBtnBg.fillRoundedRect(-bw / 2, -sh / 2, bw, sh, 12);
      this.skipBtnBg.lineStyle(1.5, 6735103, 0.85);
      this.skipBtnBg.strokeRoundedRect(-bw / 2, -sh / 2, bw, sh, 12);
    }
    drawChargePlate(isNeutral, netCharge, hasIons) {
      const g = this.chargeBadgeBg;
      g.clear();
      const plateW = Math.min(this.scale.width - 28, this.isCompact ? 340 : 410);
      const plateH = this.isCompact ? 46 : 54;
      const cx = this.chargeValueText.x;
      const cy = this.chargeValueText.y + (this.isCompact ? 8 : 11);
      const borderColor = !hasIons ? 8150993 : isNeutral ? 5108402 : netCharge > 0 ? 16747100 : 5099745;
      g.fillStyle(1248302, 0.9);
      g.fillRoundedRect(cx - plateW / 2, cy - plateH / 2, plateW, plateH, 14);
      g.lineStyle(2, borderColor, 0.95);
      g.strokeRoundedRect(cx - plateW / 2, cy - plateH / 2, plateW, plateH, 14);
    }
    layout(w, h) {
      this.isCompact = h < 500 || w < 700;
      this.isPortrait = h > w * 1.05;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      const leftSafe = w < 900 && h < 500 ? 56 : 16;
      const topY = this.isCompact ? 26 : 34;
      this.scoreText.setFontSize(this.isCompact ? 13 : 16).setPosition(leftSafe + 10, topY);
      const muteW = 54;
      const galW = this.isCompact ? 154 : 188;
      this.muteBtn.setPosition(w - 14 - muteW / 2, topY);
      this.galleryBtn.setPosition(this.muteBtn.x - muteW / 2 - 8 - galW / 2, topY);
      this.galleryBtnLabel.setFontSize(this.isCompact ? 12 : 14);
      const orderInTopBar = w >= 740;
      const orderY = orderInTopBar ? topY + 2 : topY + 46;
      const orderX = orderInTopBar ? (leftSafe + 145 + (this.galleryBtn.x - galW / 2)) / 2 : w / 2;
      this.orderTitleText.setFontSize(this.isCompact ? 14 : 18).setPosition(orderX, orderY - 9);
      this.orderDetailText.setFontSize(this.isCompact ? 11 : 13).setPosition(orderX, orderY + 10);
      const trayH = this.isCompact ? 92 : 126;
      const trayTop = h - trayH;
      const arenaTop = orderY + (this.isCompact ? 26 : 32);
      const chargeAreaH = this.isCompact ? 50 : 66;
      const arenaBottom = trayTop - chargeAreaH;
      const arenaH = Math.max(120, arenaBottom - arenaTop);
      this.padX = w / 2;
      this.padY = arenaTop + arenaH * 0.5;
      const padSize = Math.min(w * (this.isPortrait ? 0.56 : 0.34), arenaH * 0.96, 290);
      this.padRadius = padSize * 0.5;
      this.pad.setPosition(this.padX, this.padY).setDisplaySize(padSize, padSize);
      const mmScale = Math.max(0.24, Math.min(0.46, padSize * 0.85 / 512));
      const mmX = this.isPortrait ? Math.max(58, this.padX - this.padRadius - 30) : Math.max(92, this.padX - this.padRadius - Math.min(130, w * 0.13));
      const mmY = this.padY;
      this.matchmaker.setPosition(mmX, mmY).setScale(mmScale);
      this.wandGlow.setPosition(mmX - padSize * 0.14, mmY - padSize * 0.04).setDisplaySize(padSize * 0.24, padSize * 0.24);
      this.matchmakerSpeech.setPosition(mmX, mmY + padSize * 0.44).setFontSize(this.isCompact ? 11 : 13).setVisible(!this.isPortrait && h >= 420);
      const rightX = Math.min(w - 76, this.padX + this.padRadius + Math.min(130, w * 0.13));
      if (this.isPortrait) {
        const btnY = arenaBottom + 4;
        this.bondBtn.setPosition(w / 2, btnY);
        this.clearBtn.setPosition(w / 2 - 120, btnY);
        this.skipBtn.setPosition(w / 2 + 120, btnY);
      } else {
        const gap = this.isCompact ? 46 : 56;
        this.bondBtn.setPosition(rightX, this.padY - gap);
        this.clearBtn.setPosition(rightX, this.padY);
        this.skipBtn.setPosition(rightX, this.padY + gap);
      }
      const chargeY = this.isPortrait ? this.padY + this.padRadius + 24 : arenaBottom + (this.isCompact ? 15 : 20);
      this.chargeValueText.setFontSize(this.isCompact ? 14 : 18).setPosition(this.padX, chargeY);
      this.chargeHintText.setFontSize(this.isCompact ? 11 : 13).setPosition(this.padX, chargeY + (this.isCompact ? 16 : 21));
      const halfW = w / 2;
      this.tokenSize = Math.max(46, Math.min(68, (halfW - 44) / 3.4, trayH * 0.56));
      const trayCenterY = trayTop + (this.isCompact ? trayH * 0.56 : trayH * 0.5);
      this.cationHeaderText.setPosition(w * 0.25, trayTop + 13).setFontSize(this.isCompact ? 11 : 13);
      this.anionHeaderText.setPosition(w * 0.75, trayTop + 13).setFontSize(this.isCompact ? 11 : 13);
      const spacing = Math.min(92, (halfW - 36) / 3);
      const catStart = w * 0.25 - spacing;
      const aniStart = w * 0.75 - spacing;
      let cIdx = 0;
      let aIdx = 0;
      for (const t of this.trayTokens) {
        const x = t.def.kind === "cation" ? catStart + cIdx++ * spacing : aniStart + aIdx++ * spacing;
        t.homeX = x;
        t.homeY = trayCenterY;
        t.container.setPosition(x, trayCenterY);
        const scaleFactor = this.tokenSize / 68;
        t.container.setScale(scaleFactor);
        const cap = t.container.getByName("caption");
        if (cap) cap.setVisible(!this.isCompact);
      }
      this.hudGfx.clear();
      const scorePillW = this.isCompact ? 124 : 150;
      this.hudGfx.fillStyle(1445430, 0.88);
      this.hudGfx.fillRoundedRect(leftSafe, topY - 19, scorePillW, 38, 12);
      this.hudGfx.lineStyle(1.5, 10188031, 0.75);
      this.hudGfx.strokeRoundedRect(leftSafe, topY - 19, scorePillW, 38, 12);
      const maxOrderW = orderInTopBar ? Math.max(200, this.galleryBtn.x - galW / 2 - (leftSafe + scorePillW) - 20) : w - 24;
      const bannerW = Math.min(maxOrderW, 400);
      if (bannerW > 180) {
        this.hudGfx.fillStyle(1445430, 0.88);
        this.hudGfx.fillRoundedRect(orderX - bannerW / 2, orderY - 22, bannerW, 44, 14);
        this.hudGfx.lineStyle(1.5, 16766054, 0.75);
        this.hudGfx.strokeRoundedRect(orderX - bannerW / 2, orderY - 22, bannerW, 44, 14);
      }
      this.hudGfx.fillStyle(1116713, 0.9);
      this.hudGfx.fillRoundedRect(10, trayTop, w - 20, trayH - 6, 16);
      this.hudGfx.lineStyle(1.5, 9332712, 0.65);
      this.hudGfx.strokeRoundedRect(10, trayTop, w - 20, trayH - 6, 16);
      this.hudGfx.lineStyle(1, 7493304, 0.5);
      this.hudGfx.beginPath();
      this.hudGfx.moveTo(w / 2, trayTop + 12);
      this.hudGfx.lineTo(w / 2, h - 14);
      this.hudGfx.strokePath();
      this.repositionPadSlots(false);
      this.refreshHudText();
      this.refreshChargeUI();
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.elapsed += dt;
      if (this.shockFlash > 0) this.shockFlash = Math.max(0, this.shockFlash - dt);
      const evalRes = evaluatePad(this.padSlots.map((s) => s.def));
      this.neutralBeam = import_phaser2.default.Math.Linear(this.neutralBeam, evalRes.isValidNeutral ? 1 : 0, dt * 6);
      const glowPulse = 0.68 + 0.32 * Math.sin(this.elapsed * 5.2);
      this.wandGlow.setAlpha(glowPulse);
      if (evalRes.isValidNeutral && !this.busy) {
        this.bondBtn.setScale(1 + 0.045 * Math.sin(this.elapsed * 6.5));
      } else {
        this.bondBtn.setScale(1);
      }
      this.padAura.clear();
      if (this.shockFlash > 0) {
        this.padAura.lineStyle(6, 16731513, this.shockFlash * 2);
        this.padAura.strokeCircle(this.padX, this.padY, this.padRadius * 1.08);
      } else if (evalRes.isValidNeutral) {
        this.padAura.lineStyle(5, 6225860, 0.55 + 0.35 * Math.sin(this.elapsed * 7));
        this.padAura.strokeCircle(this.padX, this.padY, this.padRadius * 1.05);
      } else if (this.padSlots.length > 0) {
        const col = evalRes.netCharge > 0 ? 16747100 : evalRes.netCharge < 0 ? 5099745 : 16766054;
        this.padAura.lineStyle(3, col, 0.4 + 0.25 * Math.sin(this.elapsed * 5));
        this.padAura.strokeCircle(this.padX, this.padY, this.padRadius * 1.04);
      }
      this.arcGfx.clear();
      if (this.neutralBeam > 0.05) {
        this.drawJaggedArc(
          this.wandGlow.x,
          this.wandGlow.y,
          this.padX,
          this.padY,
          8257486,
          0.55 * this.neutralBeam,
          3
        );
      }
      for (let i = 0; i < this.padSlots.length; i++) {
        for (let j = i + 1; j < this.padSlots.length; j++) {
          const a = this.padSlots[i];
          const b = this.padSlots[j];
          if (a.def.kind !== b.def.kind) {
            const col = evalRes.isValidNeutral ? 10420187 : 8448767;
            this.drawJaggedArc(a.container.x, a.container.y, b.container.x, b.container.y, col, 0.65, 2.2);
          }
        }
      }
    }
    drawJaggedArc(x1, y1, x2, y2, color, alpha, width) {
      const segments = 5;
      this.arcGfx.lineStyle(width, color, alpha);
      this.arcGfx.beginPath();
      this.arcGfx.moveTo(x1, y1);
      for (let s = 1; s < segments; s++) {
        const t = s / segments;
        const jitter = Math.sin(this.elapsed * 28 + s * 3.7 + x1 * 0.05) * 8;
        const mx = import_phaser2.default.Math.Linear(x1, x2, t) + jitter;
        const my = import_phaser2.default.Math.Linear(y1, y2, t) - jitter * 0.7;
        this.arcGfx.lineTo(mx, my);
      }
      this.arcGfx.lineTo(x2, y2);
      this.arcGfx.strokePath();
    }
    syncWindowState() {
      if (!window.game) return;
      const evalRes = evaluatePad(this.padSlots.map((s) => s.def));
      window.game.state = {
        screen: "playing",
        score: this.score,
        gems: this.saveState.gems,
        streak: this.streak,
        netCharge: evalRes.netCharge,
        padCount: this.padSlots.length,
        unlockedCount: this.saveState.unlockedExhibits.length,
        galleryOpen: this.galleryModal?.openState ?? false,
        targetFormula: this.currentOrder?.formulaPlain ?? "",
        lives: 3,
        player: { x: Math.round(this.matchmaker.x), y: Math.round(this.matchmaker.y) }
      };
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser3.default.Scene {
    bg;
    pad;
    matchmaker;
    wandGlow;
    arcGfx;
    floatingIons = [];
    titleGroup;
    titleText;
    subtitleText;
    playBtn;
    playBtnBg;
    playBtnLabel;
    badgeText;
    started = false;
    elapsed = 0;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.started = false;
      this.elapsed = 0;
      this.floatingIons = [];
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bg = this.add.image(w / 2, h / 2, "crystal_floor").setDepth(0);
      this.arcGfx = this.add.graphics().setDepth(4);
      this.pad = this.add.image(w / 2, h * 0.56, "crystal_pad").setDepth(2).setAlpha(0.92);
      const showcase = [
        { label: "Na\u207A", kind: "cation" },
        { label: "Cl\u207B", kind: "anion" },
        { label: "Ca\xB2\u207A", kind: "cation" },
        { label: "O\xB2\u207B", kind: "anion" },
        { label: "Al\xB3\u207A", kind: "cation" },
        { label: "N\xB3\u207B", kind: "anion" }
      ];
      showcase.forEach((item, idx) => {
        const c = this.add.container(w / 2, h / 2).setDepth(5);
        const gem = this.add.image(0, 0, item.kind === "cation" ? "cation_gem" : "anion_gem").setDisplaySize(64, 64);
        const badge = this.add.text(0, 1, item.label, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "21px",
          color: "#ffffff",
          stroke: "#120826",
          strokeThickness: 5
        }).setOrigin(0.5);
        c.add([gem, badge]);
        this.floatingIons.push({
          container: c,
          baseAngle: idx / showcase.length * Math.PI * 2,
          radius: 170,
          speed: 0.45
        });
      });
      this.wandGlow = this.add.image(w / 2, h / 2, "spark_dot").setDepth(6).setTint(8255999).setBlendMode(import_phaser3.default.BlendModes.ADD).setAlpha(0.85);
      this.matchmaker = this.add.sprite(w / 2, h * 0.54, "matchmaker_idle", 0).setDepth(7).play("matchmaker_hover");
      this.titleGroup = this.add.container(w / 2, h / 2).setDepth(12);
      this.titleText = this.add.text(0, 0, "ION MATCHMAKER", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "54px",
        color: "#ffe58f",
        stroke: "#1b0d38",
        strokeThickness: 10,
        shadow: { offsetX: 0, offsetY: 5, color: "#090414", blur: 10, fill: true }
      }).setOrigin(0.5);
      this.subtitleText = this.add.text(0, 0, "Balance Cations (+) & Anions (\u2212) to Zero Charge", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: "#e5dcff",
        stroke: "#120826",
        strokeThickness: 5
      }).setOrigin(0.5);
      const save = this.registry.get("saveState");
      const unlocked = save?.unlockedExhibits?.length ?? 0;
      const gems = save?.gems ?? 0;
      this.badgeText = this.add.text(
        0,
        0,
        unlocked > 0 || gems > 0 ? `\u25C6 ${gems} Gems  \xB7  ${unlocked}/${MINERAL_EXHIBITS.length} Mineral Exhibits` : "Synthesize Neutral Compounds \xB7 Unlock Rare Mineral Exhibits",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "14px",
          color: "#8eeeff",
          stroke: "#100722",
          strokeThickness: 4
        }
      ).setOrigin(0.5);
      this.playBtn = this.add.container(0, 0);
      this.playBtnBg = this.add.graphics();
      this.drawPlayButton(false);
      this.playBtnLabel = this.add.text(0, 0, "PLAY", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "28px",
        color: "#1f1005"
      }).setOrigin(0.5);
      this.playBtn.add([this.playBtnBg, this.playBtnLabel]);
      this.playBtn.setSize(220, 62);
      this.playBtn.setInteractive({ useHandCursor: true });
      this.playBtn.on("pointerover", () => {
        this.drawPlayButton(true);
        this.playBtn.setScale(1.05);
      });
      this.playBtn.on("pointerout", () => {
        this.drawPlayButton(false);
        this.playBtn.setScale(1);
      });
      this.playBtn.on("pointerdown", () => {
        this.startGame();
      });
      this.titleGroup.add([this.titleText, this.subtitleText, this.playBtn, this.badgeText]);
      this.input.keyboard?.on("keydown-ENTER", () => this.startGame());
      this.input.keyboard?.on("keydown-SPACE", () => this.startGame());
      this.layout(w, h);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.syncWindowState();
    }
    drawPlayButton(hover) {
      const g = this.playBtnBg;
      g.clear();
      const w = 220;
      const h = 62;
      g.fillStyle(hover ? 16769126 : 16762941, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
      g.lineStyle(3, 16774594, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);
      g.fillStyle(16777215, 0.25);
      g.fillRoundedRect(-w / 2 + 8, -h / 2 + 5, w - 16, h * 0.38, 10);
    }
    startGame() {
      if (this.started) return;
      this.started = true;
      soundManager.unlockAndStartBgm();
      soundManager.play("click");
      this.scene.start("PlayScene");
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      const compact = h < 480 || w < 560;
      const padSize = Math.min(w * 0.42, h * (compact ? 0.44 : 0.46), 310);
      const centerY = compact ? h * 0.49 : h * 0.51;
      this.pad.setPosition(w / 2, centerY).setDisplaySize(padSize, padSize);
      const mmScale = padSize * 0.72 / 512;
      this.matchmaker.setPosition(w / 2, centerY - padSize * 0.03).setScale(mmScale);
      this.wandGlow.setPosition(
        this.matchmaker.x - padSize * 0.16,
        this.matchmaker.y - padSize * 0.04
      );
      this.wandGlow.setDisplaySize(padSize * 0.22, padSize * 0.22);
      const orbitR = padSize * (compact ? 0.58 : 0.62);
      const ionScale = Math.max(0.62, Math.min(1.02, padSize / 290));
      for (const fi of this.floatingIons) {
        fi.radius = orbitR;
        fi.container.setScale(ionScale);
      }
      this.titleGroup.setPosition(w / 2, 0);
      const titleSize = compact ? Math.max(26, Math.min(36, w * 0.055)) : Math.max(38, Math.min(58, w * 0.055));
      this.titleText.setFontSize(titleSize);
      this.titleText.setPosition(0, compact ? h * 0.1 : h * 0.13);
      this.subtitleText.setFontSize(compact ? 13 : 18);
      this.subtitleText.setWordWrapWidth(w - 40);
      this.subtitleText.setPosition(0, this.titleText.y + (compact ? 38 : 48));
      this.playBtn.setPosition(0, compact ? h * 0.84 : h * 0.84);
      this.playBtn.setScale(compact ? 0.82 : 1);
      this.badgeText.setFontSize(compact ? 11 : 14);
      this.badgeText.setPosition(0, this.playBtn.y + (compact ? 32 : 48));
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.elapsed += dt;
      const cx = this.pad.x;
      const cy = this.pad.y;
      this.pad.rotation = Math.sin(this.elapsed * 0.4) * 0.06;
      for (const fi of this.floatingIons) {
        const a = fi.baseAngle + this.elapsed * fi.speed;
        fi.container.setPosition(cx + Math.cos(a) * fi.radius, cy + Math.sin(a) * fi.radius * 0.72);
      }
      const glowPulse = 0.65 + 0.35 * Math.sin(this.elapsed * 4.5);
      this.wandGlow.setAlpha(glowPulse);
      this.arcGfx.clear();
      for (let i = 0; i < this.floatingIons.length; i += 2) {
        const a = this.floatingIons[i].container;
        const b = this.floatingIons[i + 1].container;
        this.arcGfx.lineStyle(2, 10089215, 0.25 + 0.15 * Math.sin(this.elapsed * 5 + i));
        this.arcGfx.beginPath();
        this.arcGfx.moveTo(a.x, a.y);
        const midX = (a.x + b.x) / 2 + Math.sin(this.elapsed * 12 + i) * 10;
        const midY = (a.y + b.y) / 2 + Math.cos(this.elapsed * 11 + i) * 10;
        this.arcGfx.lineTo(midX, midY);
        this.arcGfx.lineTo(b.x, b.y);
        this.arcGfx.strokePath();
      }
    }
    syncWindowState() {
      if (!window.game) return;
      const save = this.registry.get("saveState");
      window.game.state = {
        screen: "title",
        score: 0,
        gems: save?.gems ?? 0,
        streak: 0,
        netCharge: 0,
        padCount: 0,
        unlockedCount: save?.unlockedExhibits?.length ?? 0,
        galleryOpen: false,
        targetFormula: "",
        lives: 3,
        player: { x: Math.round(this.matchmaker.x), y: Math.round(this.matchmaker.y) }
      };
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser4.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#0c091c",
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      autoCenter: import_phaser4.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    scene: [BootScene, TitleScene, PlayScene]
  };
  var phaserGame = new import_phaser4.default.Game(config);
  phaserGame.events.once(import_phaser4.default.Core.Events.READY, () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
  window.game = {
    state: {
      screen: "title",
      score: 0,
      gems: 0,
      streak: 0,
      netCharge: 0,
      padCount: 0,
      unlockedCount: 0,
      galleryOpen: false,
      targetFormula: "",
      lives: 3,
      player: { x: 0, y: 0 }
    },
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds * 1e3 / steps;
      for (let i = 0; i < steps; i++) {
        phaserGame.step(performance.now() + i * dt, dt);
      }
    },
    pause() {
      phaserGame.loop.sleep();
    },
    resume() {
      phaserGame.loop.wake();
    }
  };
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWlyNG1uOC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9QbGF5U2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvY2hlbWlzdHJ5LnRzIiwgIi4uL3NyYy91aS9nYWxsZXJ5TW9kYWwudHMiLCAiLi4vc3JjL3NjZW5lcy9UaXRsZVNjZW5lLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIi8qIVxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgdGhlIGdsb2JhbCBjb250cm9sbGVyLiBBbGwgY29udGFpbmVkIG1ldGhvZHMgYW5kIHByb3BlcnRpZXMgYXBwbHlcbiAgICogdG8gYWxsIHNvdW5kcyB0aGF0IGFyZSBjdXJyZW50bHkgcGxheWluZyBvciB3aWxsIGJlIGluIHRoZSBmdXR1cmUuXG4gICAqL1xuICB2YXIgSG93bGVyR2xvYmFsID0gZnVuY3Rpb24oKSB7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gQ3JlYXRlIGEgZ2xvYmFsIElEIGNvdW50ZXIuXG4gICAgICBzZWxmLl9jb3VudGVyID0gMTAwMDtcblxuICAgICAgLy8gUG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzLlxuICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wgPSBbXTtcbiAgICAgIHNlbGYuaHRtbDVQb29sU2l6ZSA9IDEwO1xuXG4gICAgICAvLyBJbnRlcm5hbCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fY29kZWNzID0ge307XG4gICAgICBzZWxmLl9ob3dscyA9IFtdO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IDE7XG4gICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheXRocm91Z2gnO1xuICAgICAgc2VsZi5fbmF2aWdhdG9yID0gKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5uYXZpZ2F0b3IpID8gd2luZG93Lm5hdmlnYXRvciA6IG51bGw7XG5cbiAgICAgIC8vIFB1YmxpYyBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5tYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIHNlbGYubm9BdWRpbyA9IGZhbHNlO1xuICAgICAgc2VsZi51c2luZ1dlYkF1ZGlvID0gdHJ1ZTtcbiAgICAgIHNlbGYuYXV0b1N1c3BlbmQgPSB0cnVlO1xuICAgICAgc2VsZi5jdHggPSBudWxsO1xuXG4gICAgICAvLyBTZXQgdG8gZmFsc2UgdG8gZGlzYWJsZSB0aGUgYXV0byBhdWRpbyB1bmxvY2tlci5cbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IHRydWU7XG5cbiAgICAgIC8vIFNldHVwIHRoZSB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAgc2VsZi5fc2V0dXAoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGdsb2JhbCB2b2x1bWUgZm9yIGFsbCBzb3VuZHMuXG4gICAgICogQHBhcmFtICB7RmxvYXR9IHZvbCBWb2x1bWUgZnJvbSAwLjAgdG8gMS4wLlxuICAgICAqIEByZXR1cm4ge0hvd2xlci9GbG9hdH0gICAgIFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKHZvbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZvbCA9IHBhcnNlRmxvYXQodm9sKTtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgLy8gRG9uJ3QgdXBkYXRlIGFueSBvZiB0aGUgbm9kZXMgaWYgd2UgYXJlIG11dGVkLlxuICAgICAgICBpZiAoc2VsZi5fbXV0ZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdXNpbmcgV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gYWRqdXN0IHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW5kIGNoYW5nZSB2b2x1bWUgZm9yIGFsbCBIVE1MNSBhdWRpbyBub2Rlcy5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGFuZ2UgdGhlIHZvbHVtZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogdm9sO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBtdXRpbmcgYW5kIHVubXV0aW5nIGdsb2JhbGx5LlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIElzIG11dGVkIG9yIG5vdC5cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgIC8vIFdpdGggV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gbXV0ZSB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNlbGYuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgbXV0ZSBhbGwgSFRNTDUgQXVkaW8gbm9kZXMuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBtYXJrIHRoZSBhdWRpbyBub2RlIGFzIG11dGVkLlxuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gKG11dGVkKSA/IHRydWUgOiBzb3VuZC5fbXV0ZWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgc3RvcHBpbmcgYWxsIHNvdW5kcyBnbG9iYWxseS5cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHN0b3AgdGhlbS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS5zdG9wKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgYWxsIGN1cnJlbnRseSBsb2FkZWQgSG93bCBvYmplY3RzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHRvIG1ha2Ugc3VyZSBpdCBpcyBmdWxseSByZXNldC5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8gJiYgc2VsZi5jdHggJiYgdHlwZW9mIHNlbGYuY3R4LmNsb3NlICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5jbG9zZSgpO1xuICAgICAgICBzZWxmLmN0eCA9IG51bGw7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgY29kZWMgc3VwcG9ydCBvZiBzcGVjaWZpYyBleHRlbnNpb24uXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBleHQgQXVkaW8gZmlsZSBleHRlbnRpb24uXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn1cbiAgICAgKi9cbiAgICBjb2RlY3M6IGZ1bmN0aW9uKGV4dCkge1xuICAgICAgcmV0dXJuICh0aGlzIHx8IEhvd2xlcikuX2NvZGVjc1tleHQucmVwbGFjZSgvXngtLywgJycpXTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0dXAgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIEtlZXBzIHRyYWNrIG9mIHRoZSBzdXNwZW5kL3Jlc3VtZSBzdGF0ZSBvZiB0aGUgQXVkaW9Db250ZXh0LlxuICAgICAgc2VsZi5zdGF0ZSA9IHNlbGYuY3R4ID8gc2VsZi5jdHguc3RhdGUgfHwgJ3N1c3BlbmRlZCcgOiAnc3VzcGVuZGVkJztcblxuICAgICAgLy8gQXV0b21hdGljYWxseSBiZWdpbiB0aGUgMzAtc2Vjb25kIHN1c3BlbmQgcHJvY2Vzc1xuICAgICAgc2VsZi5fYXV0b1N1c3BlbmQoKTtcblxuICAgICAgLy8gQ2hlY2sgaWYgYXVkaW8gaXMgYXZhaWxhYmxlLlxuICAgICAgaWYgKCFzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgLy8gTm8gYXVkaW8gaXMgYXZhaWxhYmxlIG9uIHRoaXMgc3lzdGVtIGlmIG5vQXVkaW8gaXMgc2V0IHRvIHRydWUuXG4gICAgICAgIGlmICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZSBjYW5wbGF5dGhyb3VnaCBldmVudCBpcyBhdmFpbGFibGUuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHRlc3Qub25jYW5wbGF5dGhyb3VnaCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXknO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2goZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUZXN0IHRvIG1ha2Ugc3VyZSBhdWRpbyBpc24ndCBkaXNhYmxlZCBpbiBJbnRlcm5ldCBFeHBsb3Jlci5cbiAgICAgIHRyeSB7XG4gICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG4gICAgICAgIGlmICh0ZXN0Lm11dGVkKSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZSkge31cblxuICAgICAgLy8gQ2hlY2sgZm9yIHN1cHBvcnRlZCBjb2RlY3MuXG4gICAgICBpZiAoIXNlbGYubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9zZXR1cENvZGVjcygpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGJyb3dzZXIgc3VwcG9ydCBmb3IgdmFyaW91cyBjb2RlY3MgYW5kIGNhY2hlIHRoZSByZXN1bHRzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXBDb2RlY3M6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZhciBhdWRpb1Rlc3QgPSBudWxsO1xuXG4gICAgICAvLyBNdXN0IHdyYXAgaW4gYSB0cnkvY2F0Y2ggYmVjYXVzZSBJRTExIGluIHNlcnZlciBtb2RlIHRocm93cyBhbiBlcnJvci5cbiAgICAgIHRyeSB7XG4gICAgICAgIGF1ZGlvVGVzdCA9ICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSA/IG5ldyBBdWRpbygpIDogbnVsbDtcbiAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKCFhdWRpb1Rlc3QgfHwgdHlwZW9mIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgdmFyIG1wZWdUZXN0ID0gYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcGVnOycpLnJlcGxhY2UoL15ubyQvLCAnJyk7XG5cbiAgICAgIC8vIE9wZXJhIHZlcnNpb24gPDMzIGhhcyBtaXhlZCBNUDMgc3VwcG9ydCwgc28gd2UgbmVlZCB0byBjaGVjayBmb3IgYW5kIGJsb2NrIGl0LlxuICAgICAgdmFyIHVhID0gc2VsZi5fbmF2aWdhdG9yID8gc2VsZi5fbmF2aWdhdG9yLnVzZXJBZ2VudCA6ICcnO1xuICAgICAgdmFyIGNoZWNrT3BlcmEgPSB1YS5tYXRjaCgvT1BSXFwvKFxcZCspL2cpO1xuICAgICAgdmFyIGlzT2xkT3BlcmEgPSAoY2hlY2tPcGVyYSAmJiBwYXJzZUludChjaGVja09wZXJhWzBdLnNwbGl0KCcvJylbMV0sIDEwKSA8IDMzKTtcbiAgICAgIHZhciBjaGVja1NhZmFyaSA9IHVhLmluZGV4T2YoJ1NhZmFyaScpICE9PSAtMSAmJiB1YS5pbmRleE9mKCdDaHJvbWUnKSA9PT0gLTE7XG4gICAgICB2YXIgc2FmYXJpVmVyc2lvbiA9IHVhLm1hdGNoKC9WZXJzaW9uXFwvKC4qPykgLyk7XG4gICAgICB2YXIgaXNPbGRTYWZhcmkgPSAoY2hlY2tTYWZhcmkgJiYgc2FmYXJpVmVyc2lvbiAmJiBwYXJzZUludChzYWZhcmlWZXJzaW9uWzFdLCAxMCkgPCAxNSk7XG5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHtcbiAgICAgICAgbXAzOiAhISghaXNPbGRPcGVyYSAmJiAobXBlZ1Rlc3QgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDM7JykucmVwbGFjZSgvXm5vJC8sICcnKSkpLFxuICAgICAgICBtcGVnOiAhIW1wZWdUZXN0LFxuICAgICAgICBvcHVzOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJvcHVzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2c6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dhOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdhdjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXY7IGNvZGVjcz1cIjFcIicpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGFhYzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBjYWY6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWNhZjsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGE6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbXA0OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3ZWJhOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICB3ZWJtOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICBkb2xieTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsgY29kZWNzPVwiZWMtM1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgZmxhYzogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWZsYWM7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9mbGFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpXG4gICAgICB9O1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU29tZSBicm93c2Vycy9kZXZpY2VzIHdpbGwgb25seSBhbGxvdyBhdWRpbyB0byBiZSBwbGF5ZWQgYWZ0ZXIgYSB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIEF0dGVtcHQgdG8gYXV0b21hdGljYWxseSB1bmxvY2sgYXVkaW8gb24gdGhlIGZpcnN0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQ29uY2VwdCBmcm9tOiBodHRwOi8vcGF1bGJha2F1cy5jb20vdHV0b3JpYWxzL2h0bWw1L3dlYi1hdWRpby1vbi1pb3MvXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF91bmxvY2tBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBPbmx5IHJ1biB0aGlzIGlmIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQgYW5kIGl0IGhhc24ndCBhbHJlYWR5IGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoc2VsZi5fYXVkaW9VbmxvY2tlZCB8fCAhc2VsZi5jdHgpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gZmFsc2U7XG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU29tZSBtb2JpbGUgZGV2aWNlcy9wbGF0Zm9ybXMgaGF2ZSBkaXN0b3J0aW9uIGlzc3VlcyB3aGVuIG9wZW5pbmcvY2xvc2luZyB0YWJzIGFuZC9vciB3ZWIgdmlld3MuXG4gICAgICAvLyBCdWdzIGluIHRoZSBicm93c2VyIChlc3BlY2lhbGx5IE1vYmlsZSBTYWZhcmkpIGNhbiBjYXVzZSB0aGUgc2FtcGxlUmF0ZSB0byBjaGFuZ2UgZnJvbSA0NDEwMCB0byA0ODAwMC5cbiAgICAgIC8vIEJ5IGNhbGxpbmcgSG93bGVyLnVubG9hZCgpLCB3ZSBjcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHdpdGggdGhlIGNvcnJlY3Qgc2FtcGxlUmF0ZS5cbiAgICAgIGlmICghc2VsZi5fbW9iaWxlVW5sb2FkZWQgJiYgc2VsZi5jdHguc2FtcGxlUmF0ZSAhPT0gNDQxMDApIHtcbiAgICAgICAgc2VsZi5fbW9iaWxlVW5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTY3JhdGNoIGJ1ZmZlciBmb3IgZW5hYmxpbmcgaU9TIHRvIGRpc3Bvc2Ugb2Ygd2ViIGF1ZGlvIGJ1ZmZlcnMgY29ycmVjdGx5LCBhcyBwZXI6XG4gICAgICAvLyBodHRwOi8vc3RhY2tvdmVyZmxvdy5jb20vcXVlc3Rpb25zLzI0MTE5Njg0XG4gICAgICBzZWxmLl9zY3JhdGNoQnVmZmVyID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyKDEsIDEsIDIyMDUwKTtcblxuICAgICAgLy8gQ2FsbCB0aGlzIG1ldGhvZCBvbiB0b3VjaCBzdGFydCB0byBjcmVhdGUgYW5kIHBsYXkgYSBidWZmZXIsXG4gICAgICAvLyB0aGVuIGNoZWNrIGlmIHRoZSBhdWRpbyBhY3R1YWxseSBwbGF5ZWQgdG8gZGV0ZXJtaW5lIGlmXG4gICAgICAvLyBhdWRpbyBoYXMgbm93IGJlZW4gdW5sb2NrZWQgb24gaU9TLCBBbmRyb2lkLCBldGMuXG4gICAgICB2YXIgdW5sb2NrID0gZnVuY3Rpb24oZSkge1xuICAgICAgICAvLyBDcmVhdGUgYSBwb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMgdGhhdCBjYW5cbiAgICAgICAgLy8gYmUgdXNlZCBmb3IgcGxheWluZyBzb3VuZHMgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLiBIVE1MNVxuICAgICAgICAvLyBBdWRpbyBvYmplY3RzIG11c3QgYmUgaW5kaXZpZHVhbGx5IHVubG9ja2VkLCBhcyBvcHBvc2VkXG4gICAgICAgIC8vIHRvIHRoZSBXZWJBdWRpbyBBUEkgd2hpY2ggb25seSBuZWVkcyBhIHNpbmdsZSBhY3RpdmF0aW9uLlxuICAgICAgICAvLyBUaGlzIG11c3Qgb2NjdXIgYmVmb3JlIFdlYkF1ZGlvIHNldHVwIG9yIHRoZSBzb3VyY2Uub25lbmRlZFxuICAgICAgICAvLyBldmVudCB3aWxsIG5vdCBmaXJlLlxuICAgICAgICB3aGlsZSAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoIDwgc2VsZi5odG1sNVBvb2xTaXplKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBhdWRpb05vZGUgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gTWFyayB0aGlzIEF1ZGlvIG9iamVjdCBhcyB1bmxvY2tlZCB0byBlbnN1cmUgaXQgY2FuIGdldCByZXR1cm5lZFxuICAgICAgICAgICAgLy8gdG8gdGhlIHVubG9ja2VkIHBvb2wgd2hlbiByZWxlYXNlZC5cbiAgICAgICAgICAgIGF1ZGlvTm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgICAvLyBBZGQgdGhlIGF1ZGlvIG5vZGUgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgICBzZWxmLl9yZWxlYXNlSHRtbDVBdWRpbyhhdWRpb05vZGUpO1xuICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW55IGFzc2lnbmVkIGF1ZGlvIG5vZGVzIGFuZCB1bmxvY2sgdGhlbS5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCB1bmxvY2sgdGhlIGF1ZGlvIG5vZGVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5fdW5sb2NrZWQpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmxvYWQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpeCBBbmRyb2lkIGNhbiBub3QgcGxheSBpbiBzdXNwZW5kIHN0YXRlLlxuICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGFuIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgdmFyIHNvdXJjZSA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gc2VsZi5fc2NyYXRjaEJ1ZmZlcjtcbiAgICAgICAgc291cmNlLmNvbm5lY3Qoc2VsZi5jdHguZGVzdGluYXRpb24pO1xuXG4gICAgICAgIC8vIFBsYXkgdGhlIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgaWYgKHR5cGVvZiBzb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc291cmNlLm5vdGVPbigwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzb3VyY2Uuc3RhcnQoMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDYWxsaW5nIHJlc3VtZSgpIG9uIGEgc3RhY2sgaW5pdGlhdGVkIGJ5IHVzZXIgZ2VzdHVyZSBpcyB3aGF0IGFjdHVhbGx5IHVubG9ja3MgdGhlIGF1ZGlvIG9uIEFuZHJvaWQgQ2hyb21lID49IDU1LlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0dXAgYSB0aW1lb3V0IHRvIGNoZWNrIHRoYXQgd2UgYXJlIHVubG9ja2VkIG9uIHRoZSBuZXh0IGV2ZW50IGxvb3AuXG4gICAgICAgIHNvdXJjZS5vbmVuZGVkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc291cmNlLmRpc2Nvbm5lY3QoMCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHVubG9ja2VkIHN0YXRlIGFuZCBwcmV2ZW50IHRoaXMgY2hlY2sgZnJvbSBoYXBwZW5pbmcgYWdhaW4uXG4gICAgICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgdGhlIHRvdWNoIHN0YXJ0IGxpc3RlbmVyLlxuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgICAgICAvLyBMZXQgYWxsIHNvdW5kcyBrbm93IHRoYXQgYXVkaW8gaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgndW5sb2NrJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYSB0b3VjaCBzdGFydCBsaXN0ZW5lciB0byBhdHRlbXB0IGFuIHVubG9jayBpbi5cbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYW4gdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuIElmIG5vbmUgYXJlIGxlZnQsXG4gICAgICogcmV0dXJuIGEgbmV3IEF1ZGlvIG9iamVjdCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAqIEByZXR1cm4ge0F1ZGlvfSBIVE1MNSBBdWRpbyBvYmplY3QuXG4gICAgICovXG4gICAgX29idGFpbkh0bWw1QXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gUmV0dXJuIHRoZSBuZXh0IG9iamVjdCBmcm9tIHRoZSBwb29sIGlmIG9uZSBleGlzdHMuXG4gICAgICBpZiAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wb3AoKTtcbiAgICAgIH1cblxuICAgICAgLy8uQ2hlY2sgaWYgdGhlIGF1ZGlvIGlzIGxvY2tlZCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAgdmFyIHRlc3RQbGF5ID0gbmV3IEF1ZGlvKCkucGxheSgpO1xuICAgICAgaWYgKHRlc3RQbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAodGVzdFBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiB0ZXN0UGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICB0ZXN0UGxheS5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ0hUTUw1IEF1ZGlvIHBvb2wgZXhoYXVzdGVkLCByZXR1cm5pbmcgcG90ZW50aWFsbHkgbG9ja2VkIGF1ZGlvIG9iamVjdC4nKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBuZXcgQXVkaW8oKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGFjdGl2YXRlZCBIVE1MNSBBdWRpbyBvYmplY3QgdG8gdGhlIHBvb2wuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9yZWxlYXNlSHRtbDVBdWRpbzogZnVuY3Rpb24oYXVkaW8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIERvbid0IGFkZCBhdWRpbyB0byB0aGUgcG9vbCBpZiB3ZSBkb24ndCBrbm93IGlmIGl0IGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKGF1ZGlvLl91bmxvY2tlZCkge1xuICAgICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wdXNoKGF1ZGlvKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgc3VzcGVuZCB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCBhZnRlciBubyBzb3VuZCBoYXMgcGxheWVkIGZvciAzMCBzZWNvbmRzLlxuICAgICAqIFRoaXMgc2F2ZXMgcHJvY2Vzc2luZy9lbmVyZ3kgYW5kIGZpeGVzIHZhcmlvdXMgYnJvd3Nlci1zcGVjaWZpYyBidWdzIHdpdGggYXVkaW8gZ2V0dGluZyBzdHVjay5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9TdXNwZW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kIHx8ICFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHguc3VzcGVuZCA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgYW55IHNvdW5kcyBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPHNlbGYuX2hvd2xzW2ldLl9zb3VuZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3NvdW5kc1tqXS5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBzb3VuZCBoYXMgcGxheWVkIGFmdGVyIDMwIHNlY29uZHMsIHN1c3BlbmQgdGhlIGNvbnRleHQuXG4gICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRpbmcnO1xuXG4gICAgICAgIC8vIEhhbmRsZSB1cGRhdGluZyB0aGUgc3RhdGUgb2YgdGhlIGF1ZGlvIGNvbnRleHQgYWZ0ZXIgc3VzcGVuZGluZy5cbiAgICAgICAgdmFyIGhhbmRsZVN1c3BlbnNpb24gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRlZCc7XG5cbiAgICAgICAgICBpZiAoc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kKSB7XG4gICAgICAgICAgICBkZWxldGUgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kO1xuICAgICAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBFaXRoZXIgdGhlIHN0YXRlIGdldHMgc3VzcGVuZGVkIG9yIGl0IGlzIGludGVycnVwdGVkLlxuICAgICAgICAvLyBFaXRoZXIgd2F5LCB3ZSBuZWVkIHRvIHVwZGF0ZSB0aGUgc3RhdGUgdG8gc3VzcGVuZGVkLlxuICAgICAgICBzZWxmLmN0eC5zdXNwZW5kKCkudGhlbihoYW5kbGVTdXNwZW5zaW9uLCBoYW5kbGVTdXNwZW5zaW9uKTtcbiAgICAgIH0sIDMwMDAwKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgcmVzdW1lIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IHdoZW4gYSBuZXcgc291bmQgaXMgcGxheWVkLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1Jlc3VtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJyAmJiBzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8IHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSA9PT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKS50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAncnVubmluZyc7XG5cbiAgICAgICAgICAvLyBFbWl0IHRvIGFsbCBIb3dscyB0aGF0IHRoZSBhdWRpbyBoYXMgcmVzdW1lZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCdyZXN1bWUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kaW5nJykge1xuICAgICAgICBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG4gIH07XG5cbiAgLy8gU2V0dXAgdGhlIGdsb2JhbCBhdWRpbyBjb250cm9sbGVyLlxuICB2YXIgSG93bGVyID0gbmV3IEhvd2xlckdsb2JhbCgpO1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYW4gYXVkaW8gZ3JvdXAgY29udHJvbGxlci5cbiAgICogQHBhcmFtIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAqL1xuICB2YXIgSG93bCA9IGZ1bmN0aW9uKG8pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBUaHJvdyBhbiBlcnJvciBpZiBubyBzb3VyY2UgaXMgcHJvdmlkZWQuXG4gICAgaWYgKCFvLnNyYyB8fCBvLnNyYy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0FuIGFycmF5IG9mIHNvdXJjZSBmaWxlcyBtdXN0IGJlIHBhc3NlZCB3aXRoIGFueSBuZXcgSG93bC4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzZWxmLmluaXQobyk7XG4gIH07XG4gIEhvd2wucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgSG93bCBncm91cCBvYmplY3QuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fYXV0b3BsYXkgPSBvLmF1dG9wbGF5IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fZm9ybWF0ID0gKHR5cGVvZiBvLmZvcm1hdCAhPT0gJ3N0cmluZycpID8gby5mb3JtYXQgOiBbby5mb3JtYXRdO1xuICAgICAgc2VsZi5faHRtbDUgPSBvLmh0bWw1IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBvLm11dGUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9sb29wID0gby5sb29wIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fcG9vbCA9IG8ucG9vbCB8fCA1O1xuICAgICAgc2VsZi5fcHJlbG9hZCA9ICh0eXBlb2Ygby5wcmVsb2FkID09PSAnYm9vbGVhbicgfHwgby5wcmVsb2FkID09PSAnbWV0YWRhdGEnKSA/IG8ucHJlbG9hZCA6IHRydWU7XG4gICAgICBzZWxmLl9yYXRlID0gby5yYXRlIHx8IDE7XG4gICAgICBzZWxmLl9zcHJpdGUgPSBvLnNwcml0ZSB8fCB7fTtcbiAgICAgIHNlbGYuX3NyYyA9ICh0eXBlb2Ygby5zcmMgIT09ICdzdHJpbmcnKSA/IG8uc3JjIDogW28uc3JjXTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IG8udm9sdW1lICE9PSB1bmRlZmluZWQgPyBvLnZvbHVtZSA6IDE7XG4gICAgICBzZWxmLl94aHIgPSB7XG4gICAgICAgIG1ldGhvZDogby54aHIgJiYgby54aHIubWV0aG9kID8gby54aHIubWV0aG9kIDogJ0dFVCcsXG4gICAgICAgIGhlYWRlcnM6IG8ueGhyICYmIG8ueGhyLmhlYWRlcnMgPyBvLnhoci5oZWFkZXJzIDogbnVsbCxcbiAgICAgICAgd2l0aENyZWRlbnRpYWxzOiBvLnhociAmJiBvLnhoci53aXRoQ3JlZGVudGlhbHMgPyBvLnhoci53aXRoQ3JlZGVudGlhbHMgOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGFsbCBvdGhlciBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IDA7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYuX2VuZFRpbWVycyA9IHt9O1xuICAgICAgc2VsZi5fcXVldWUgPSBbXTtcbiAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uZW5kID0gby5vbmVuZCA/IFt7Zm46IG8ub25lbmR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25mYWRlID0gby5vbmZhZGUgPyBbe2ZuOiBvLm9uZmFkZX1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWQgPSBvLm9ubG9hZCA/IFt7Zm46IG8ub25sb2FkfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZGVycm9yID0gby5vbmxvYWRlcnJvciA/IFt7Zm46IG8ub25sb2FkZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ZXJyb3IgPSBvLm9ucGxheWVycm9yID8gW3tmbjogby5vbnBsYXllcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBhdXNlID0gby5vbnBhdXNlID8gW3tmbjogby5vbnBhdXNlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheSA9IG8ub25wbGF5ID8gW3tmbjogby5vbnBsYXl9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zdG9wID0gby5vbnN0b3AgPyBbe2ZuOiBvLm9uc3RvcH1dIDogW107XG4gICAgICBzZWxmLl9vbm11dGUgPSBvLm9ubXV0ZSA/IFt7Zm46IG8ub25tdXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udm9sdW1lID0gby5vbnZvbHVtZSA/IFt7Zm46IG8ub252b2x1bWV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yYXRlID0gby5vbnJhdGUgPyBbe2ZuOiBvLm9ucmF0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnNlZWsgPSBvLm9uc2VlayA/IFt7Zm46IG8ub25zZWVrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udW5sb2NrID0gby5vbnVubG9jayA/IFt7Zm46IG8ub251bmxvY2t9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yZXN1bWUgPSBbXTtcblxuICAgICAgLy8gV2ViIEF1ZGlvIG9yIEhUTUw1IEF1ZGlvP1xuICAgICAgc2VsZi5fd2ViQXVkaW8gPSBIb3dsZXIudXNpbmdXZWJBdWRpbyAmJiAhc2VsZi5faHRtbDU7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgdHJ5IHRvIGVuYWJsZSBhdWRpby5cbiAgICAgIGlmICh0eXBlb2YgSG93bGVyLmN0eCAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eCAmJiBIb3dsZXIuYXV0b1VubG9jaykge1xuICAgICAgICBIb3dsZXIuX3VubG9ja0F1ZGlvKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEtlZXAgdHJhY2sgb2YgdGhpcyBIb3dsIGdyb3VwIGluIHRoZSBnbG9iYWwgY29udHJvbGxlci5cbiAgICAgIEhvd2xlci5faG93bHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gSWYgdGhleSBzZWxlY3RlZCBhdXRvcGxheSwgYWRkIGEgcGxheSBldmVudCB0byB0aGUgbG9hZCBxdWV1ZS5cbiAgICAgIGlmIChzZWxmLl9hdXRvcGxheSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VyY2UgZmlsZSB1bmxlc3Mgb3RoZXJ3aXNlIHNwZWNpZmllZC5cbiAgICAgIGlmIChzZWxmLl9wcmVsb2FkICYmIHNlbGYuX3ByZWxvYWQgIT09ICdub25lJykge1xuICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIGF1ZGlvIGZpbGUuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHVybCA9IG51bGw7XG5cbiAgICAgIC8vIElmIG5vIGF1ZGlvIGlzIGF2YWlsYWJsZSwgcXVpdCBpbW1lZGlhdGVseS5cbiAgICAgIGlmIChIb3dsZXIubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gYXVkaW8gc3VwcG9ydC4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgb3VyIHNvdXJjZSBpcyBpbiBhbiBhcnJheS5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5fc3JjID09PSAnc3RyaW5nJykge1xuICAgICAgICBzZWxmLl9zcmMgPSBbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIHRoZSBzb3VyY2VzIGFuZCBwaWNrIHRoZSBmaXJzdCBvbmUgdGhhdCBpcyBjb21wYXRpYmxlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NyYy5sZW5ndGg7IGkrKykge1xuICAgICAgICB2YXIgZXh0LCBzdHI7XG5cbiAgICAgICAgaWYgKHNlbGYuX2Zvcm1hdCAmJiBzZWxmLl9mb3JtYXRbaV0pIHtcbiAgICAgICAgICAvLyBJZiBhbiBleHRlbnNpb24gd2FzIHNwZWNpZmllZCwgdXNlIHRoYXQgaW5zdGVhZC5cbiAgICAgICAgICBleHQgPSBzZWxmLl9mb3JtYXRbaV07XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VyY2UgaXMgYSBzdHJpbmcuXG4gICAgICAgICAgc3RyID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGlmICh0eXBlb2Ygc3RyICE9PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vbi1zdHJpbmcgZm91bmQgaW4gc2VsZWN0ZWQgYXVkaW8gc291cmNlcyAtIGlnbm9yaW5nLicpO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gRXh0cmFjdCB0aGUgZmlsZSBleHRlbnNpb24gZnJvbSB0aGUgVVJMIG9yIGJhc2U2NCBkYXRhIFVSSS5cbiAgICAgICAgICBleHQgPSAvXmRhdGE6YXVkaW9cXC8oW147LF0rKTsvaS5leGVjKHN0cik7XG4gICAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IC9cXC4oW14uXSspJC8uZXhlYyhzdHIuc3BsaXQoJz8nLCAxKVswXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGV4dCkge1xuICAgICAgICAgICAgZXh0ID0gZXh0WzFdLnRvTG93ZXJDYXNlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9nIGEgd2FybmluZyBpZiBubyBleHRlbnNpb24gd2FzIGZvdW5kLlxuICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignTm8gZmlsZSBleHRlbnNpb24gd2FzIGZvdW5kLiBDb25zaWRlciB1c2luZyB0aGUgXCJmb3JtYXRcIiBwcm9wZXJ0eSBvciBzcGVjaWZ5IGFuIGV4dGVuc2lvbi4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoaXMgZXh0ZW5zaW9uIGlzIGF2YWlsYWJsZS5cbiAgICAgICAgaWYgKGV4dCAmJiBIb3dsZXIuY29kZWNzKGV4dCkpIHtcbiAgICAgICAgICB1cmwgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF1cmwpIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGNvZGVjIHN1cHBvcnQgZm9yIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fc3JjID0gdXJsO1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgIC8vIElmIHRoZSBob3N0aW5nIHBhZ2UgaXMgSFRUUFMgYW5kIHRoZSBzb3VyY2UgaXNuJ3QsXG4gICAgICAvLyBkcm9wIGRvd24gdG8gSFRNTDUgQXVkaW8gdG8gYXZvaWQgTWl4ZWQgQ29udGVudCBlcnJvcnMuXG4gICAgICBpZiAod2luZG93LmxvY2F0aW9uLnByb3RvY29sID09PSAnaHR0cHM6JyAmJiB1cmwuc2xpY2UoMCwgNSkgPT09ICdodHRwOicpIHtcbiAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgc291bmQgb2JqZWN0IGFuZCBhZGQgaXQgdG8gdGhlIHBvb2wuXG4gICAgICBuZXcgU291bmQoc2VsZik7XG5cbiAgICAgIC8vIExvYWQgYW5kIGRlY29kZSB0aGUgYXVkaW8gZGF0YSBmb3IgcGxheWJhY2suXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgbG9hZEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBsYXkgYSBzb3VuZCBvciByZXN1bWUgcHJldmlvdXMgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7U3RyaW5nL051bWJlcn0gc3ByaXRlICAgU3ByaXRlIG5hbWUgZm9yIHNwcml0ZSBwbGF5YmFjayBvciBzb3VuZCBpZCB0byBjb250aW51ZSBwcmV2aW91cy5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gICAgICAgICAgU291bmQgSUQuXG4gICAgICovXG4gICAgcGxheTogZnVuY3Rpb24oc3ByaXRlLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlkID0gbnVsbDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGlmIGEgc3ByaXRlLCBzb3VuZCBpZCBvciBub3RoaW5nIHdhcyBwYXNzZWRcbiAgICAgIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IHNwcml0ZTtcbiAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3N0cmluZycgJiYgc2VsZi5fc3RhdGUgPT09ICdsb2FkZWQnICYmICFzZWxmLl9zcHJpdGVbc3ByaXRlXSkge1xuICAgICAgICAvLyBJZiB0aGUgcGFzc2VkIHNwcml0ZSBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gVXNlIHRoZSBkZWZhdWx0IHNvdW5kIHNwcml0ZSAocGxheXMgdGhlIGZ1bGwgYXVkaW8gbGVuZ3RoKS5cbiAgICAgICAgc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBzaW5nbGUgcGF1c2VkIHNvdW5kIHRoYXQgaXNuJ3QgZW5kZWQuXG4gICAgICAgIC8vIElmIHRoZXJlIGlzLCBwbGF5IHRoYXQgc291bmQuIElmIG5vdCwgY29udGludWUgYXMgdXN1YWwuXG4gICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICB2YXIgbnVtID0gMDtcbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9wYXVzZWQgJiYgIXNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAgICAgbnVtKys7XG4gICAgICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzW2ldLl9pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAobnVtID09PSAxKSB7XG4gICAgICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZCA9IG51bGw7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc2VsZWN0ZWQgbm9kZSwgb3IgZ2V0IG9uZSBmcm9tIHRoZSBwb29sLlxuICAgICAgdmFyIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5faW5hY3RpdmVTb3VuZCgpO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgIGlmICghc291bmQpIHtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdCB0aGUgc3ByaXRlIGRlZmluaXRpb24uXG4gICAgICBpZiAoaWQgJiYgIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlIHx8ICdfX2RlZmF1bHQnO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgd2UgbXVzdCB3YWl0IHRvIGdldCB0aGUgYXVkaW8ncyBkdXJhdGlvbi5cbiAgICAgIC8vIFdlIGFsc28gbmVlZCB0byB3YWl0IHRvIG1ha2Ugc3VyZSB3ZSBkb24ndCBydW4gaW50byByYWNlIGNvbmRpdGlvbnMgd2l0aFxuICAgICAgLy8gdGhlIG9yZGVyIG9mIGZ1bmN0aW9uIGNhbGxzLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICAvLyBTZXQgdGhlIHNwcml0ZSB2YWx1ZSBvbiB0aGlzIHNvdW5kLlxuICAgICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAgIC8vIE1hcmsgdGhpcyBzb3VuZCBhcyBub3QgZW5kZWQgaW4gY2FzZSBhbm90aGVyIHNvdW5kIGlzIHBsYXllZCBiZWZvcmUgdGhpcyBvbmUgbG9hZHMuXG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEFkZCB0aGUgc291bmQgdG8gdGhlIHF1ZXVlIHRvIGJlIHBsYXllZCBvbiBsb2FkLlxuICAgICAgICB2YXIgc291bmRJZCA9IHNvdW5kLl9pZDtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KHNvdW5kSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kSWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIERvbid0IHBsYXkgdGhlIHNvdW5kIGlmIGFuIGlkIHdhcyBwYXNzZWQgYW5kIGl0IGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgIGlmIChpZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAvLyBUcmlnZ2VyIHRoZSBwbGF5IGV2ZW50LCBpbiBvcmRlciB0byBrZWVwIGl0ZXJhdGluZyB0aHJvdWdoIHF1ZXVlLlxuICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCdwbGF5Jyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIEF1ZGlvQ29udGV4dCBpc24ndCBzdXNwZW5kZWQsIGFuZCByZXN1bWUgaXQgaWYgaXQgaXMuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgSG93bGVyLl9hdXRvUmVzdW1lKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERldGVybWluZSBob3cgbG9uZyB0byBwbGF5IGZvciBhbmQgd2hlcmUgdG8gc3RhcnQgcGxheWluZy5cbiAgICAgIHZhciBzZWVrID0gTWF0aC5tYXgoMCwgc291bmQuX3NlZWsgPiAwID8gc291bmQuX3NlZWsgOiBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDApO1xuICAgICAgdmFyIGR1cmF0aW9uID0gTWF0aC5tYXgoMCwgKChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDApIC0gc2Vlayk7XG4gICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgdmFyIHN0YXJ0ID0gc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwO1xuICAgICAgdmFyIHN0b3AgPSAoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwO1xuICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgLy8gTWFyayB0aGUgc291bmQgYXMgZW5kZWQgaW5zdGFudGx5IHNvIHRoYXQgdGhpcyBhc3luYyBwbGF5YmFja1xuICAgICAgLy8gZG9lc24ndCBnZXQgZ3JhYmJlZCBieSBhbm90aGVyIGNhbGwgdG8gcGxheSB3aGlsZSB0aGlzIG9uZSB3YWl0cyB0byBzdGFydC5cbiAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBhcmFtZXRlcnMgb2YgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNldFBhcmFtcyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgc291bmQuX3N0YXJ0ID0gc3RhcnQ7XG4gICAgICAgIHNvdW5kLl9zdG9wID0gc3RvcDtcbiAgICAgICAgc291bmQuX2xvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG4gICAgICB9O1xuXG4gICAgICAvLyBFbmQgdGhlIHNvdW5kIGluc3RhbnRseSBpZiBzZWVrIGlzIGF0IHRoZSBlbmQuXG4gICAgICBpZiAoc2VlayA+PSBzdG9wKSB7XG4gICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBCZWdpbiB0aGUgYWN0dWFsIHBsYXliYWNrLlxuICAgICAgdmFyIG5vZGUgPSBzb3VuZC5fbm9kZTtcbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBXZWIgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5V2ViQXVkaW8gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgIHNlbGYuX3JlZnJlc2hCdWZmZXIoc291bmQpO1xuXG4gICAgICAgICAgLy8gU2V0dXAgdGhlIHBsYXliYWNrIHBhcmFtcy5cbiAgICAgICAgICB2YXIgdm9sID0gKHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCkgPyAwIDogc291bmQuX3ZvbHVtZTtcbiAgICAgICAgICBub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICAgIC8vIFBsYXkgdGhlIHNvdW5kIHVzaW5nIHRoZSBzdXBwb3J0ZWQgbWV0aG9kLlxuICAgICAgICAgIGlmICh0eXBlb2Ygbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3RhcnQgYSBuZXcgdGltZXIgaWYgbm9uZSBpcyBwcmVzZW50LlxuICAgICAgICAgIGlmICh0aW1lb3V0ICE9PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICB9LCAwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgaWYgKEhvd2xlci5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIEhvd2xlci5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgICBwbGF5V2ViQXVkaW8oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgYXVkaW8gY29udGV4dCB0byByZXN1bWUgYmVmb3JlIHBsYXlpbmcuXG4gICAgICAgICAgc2VsZi5vbmNlKCdyZXN1bWUnLCBwbGF5V2ViQXVkaW8pO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBIVE1MNSBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlIdG1sNSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIG5vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIG5vZGUubXV0ZWQgPSBzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgSG93bGVyLl9tdXRlZCB8fCBub2RlLm11dGVkO1xuICAgICAgICAgIG5vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgLy8gU29tZSBicm93c2VycyB3aWxsIHRocm93IGFuIGVycm9yIGlmIHRoaXMgaXMgY2FsbGVkIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHBsYXkgPSBub2RlLnBsYXkoKTtcblxuICAgICAgICAgICAgLy8gU3VwcG9ydCBvbGRlciBicm93c2VycyB0aGF0IGRvbid0IHN1cHBvcnQgcHJvbWlzZXMsIGFuZCB0aHVzIGRvbid0IGhhdmUgdGhpcyBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChwbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAocGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgICAgICAgLy8gSW1wbGVtZW50cyBhIGxvY2sgdG8gcHJldmVudCBET01FeGNlcHRpb246IFRoZSBwbGF5KCkgcmVxdWVzdCB3YXMgaW50ZXJydXB0ZWQgYnkgYSBjYWxsIHRvIHBhdXNlKCkuXG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgICAgICAvLyBTZXQgcGFyYW0gdmFsdWVzIGltbWVkaWF0ZWx5LlxuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcblxuICAgICAgICAgICAgICAvLyBSZWxlYXNlcyB0aGUgbG9jayBhbmQgZXhlY3V0ZXMgcXVldWVkIGFjdGlvbnMuXG4gICAgICAgICAgICAgIHBsYXlcbiAgICAgICAgICAgICAgICAudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG5cbiAgICAgICAgICAgICAgICAgIC8vIFJlc2V0IHRoZSBlbmRlZCBhbmQgcGF1c2VkIHZhbHVlcy5cbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dGluZyByYXRlIGJlZm9yZSBwbGF5aW5nIHdvbid0IHdvcmsgaW4gSUUsIHNvIHdlIHNldCBpdCBhZ2FpbiBoZXJlLlxuICAgICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgICAgLy8gSWYgdGhlIG5vZGUgaXMgc3RpbGwgcGF1c2VkLCB0aGVuIHdlIGNhbiBhc3N1bWUgdGhlcmUgd2FzIGEgcGxheWJhY2sgaXNzdWUuXG4gICAgICAgICAgICBpZiAobm9kZS5wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR1cCB0aGUgZW5kIHRpbWVyIG9uIHNwcml0ZXMgb3IgbGlzdGVuIGZvciB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICAgICAgICBpZiAoc3ByaXRlICE9PSAnX19kZWZhdWx0JyB8fCBzb3VuZC5fbG9vcCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAvLyBGaXJlIGVuZGVkIG9uIHRoaXMgYXVkaW8gbm9kZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gSWYgdGhpcyBpcyBzdHJlYW1pbmcgYXVkaW8sIG1ha2Ugc3VyZSB0aGUgc3JjIGlzIHNldCBhbmQgbG9hZCBhZ2Fpbi5cbiAgICAgICAgaWYgKG5vZGUuc3JjID09PSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnKSB7XG4gICAgICAgICAgbm9kZS5zcmMgPSBzZWxmLl9zcmM7XG4gICAgICAgICAgbm9kZS5sb2FkKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQbGF5IGltbWVkaWF0ZWx5IGlmIHJlYWR5LCBvciB3YWl0IGZvciB0aGUgJ2NhbnBsYXl0aHJvdWdoJ2UgdmVudC5cbiAgICAgICAgdmFyIGxvYWRlZE5vUmVhZHlTdGF0ZSA9ICh3aW5kb3cgJiYgd2luZG93LmVqZWN0YSkgfHwgKCFub2RlLnJlYWR5U3RhdGUgJiYgSG93bGVyLl9uYXZpZ2F0b3IuaXNDb2Nvb25KUyk7XG4gICAgICAgIGlmIChub2RlLnJlYWR5U3RhdGUgPj0gMyB8fCBsb2FkZWROb1JlYWR5U3RhdGUpIHtcbiAgICAgICAgICBwbGF5SHRtbDUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgICAgICB2YXIgbGlzdGVuZXIgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgICAgICBcbiAgICAgICAgICAgIC8vIEJlZ2luIHBsYXliYWNrLlxuICAgICAgICAgICAgcGxheUh0bWw1KCk7XG5cbiAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG4gICAgICAgICAgfTtcbiAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGF1c2UgcGxheWJhY2sgYW5kIHNhdmUgY3VycmVudCBwb3NpdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gcGF1c2UgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHBhdXNlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCBvciBhIHBsYXkoKSBwcm9taXNlIGlzIHBlbmRpbmcsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBwYXVzZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGF1c2UnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBwYXVzZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlbGYuc2VlayhpZHNbaV0pO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmICghc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXJlIHRoZSBwYXVzZSBldmVudCwgdW5sZXNzIGB0cnVlYCBpcyBwYXNzZWQgYXMgdGhlIDJuZCBhcmd1bWVudC5cbiAgICAgICAgaWYgKCFhcmd1bWVudHNbMV0pIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdwYXVzZScsIHNvdW5kID8gc291bmQuX2lkIDogbnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0b3AgcGxheWJhY2sgYW5kIHJlc2V0IHRvIHN0YXJ0LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBzdG9wIGFsbCBpbiBncm91cCkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKGlkLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHN0b3Agd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3N0b3AnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnN0b3AoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHN0b3BwZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQncyBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG5cbiAgICAgICAgICAgICAgLy8gSWYgdGhpcyBpcyBhIGxpdmUgc3RyZWFtLCBzdG9wIGRvd25sb2FkIG9uY2UgdGhlIGF1ZGlvIGlzIHN0b3BwZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0b3AnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTXV0ZS91bm11dGUgYSBzaW5nbGUgc291bmQgb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgU2V0IHRvIHRydWUgdG8gbXV0ZSBhbmQgZmFsc2UgdG8gdW5tdXRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgVGhlIHNvdW5kIElEIHRvIHVwZGF0ZSAob21pdCB0byBtdXRlL3VubXV0ZSBhbGwpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQsIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gbXV0ZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdtdXRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5tdXRlKG11dGVkLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgYXBwbHlpbmcgbXV0ZS91bm11dGUgdG8gYWxsIHNvdW5kcywgdXBkYXRlIHRoZSBncm91cCdzIHZhbHVlLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBtdXRlZCA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fbXV0ZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbXV0ZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIGFjdGl2ZSBmYWRlIGFuZCBzZXQgdGhlIHZvbHVtZSB0byB0aGUgZW5kIHZhbHVlLlxuICAgICAgICAgIGlmIChzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNvdW5kLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gSG93bGVyLl9tdXRlZCA/IHRydWUgOiBtdXRlZDtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdtdXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgdm9sdW1lIG9mIHRoaXMgc291bmQgb3Igb2YgdGhlIEhvd2wgZ3JvdXAuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHZvbHVtZSgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3Mgdm9sdW1lIHZhbHVlLlxuICAgICAqICAgdm9sdW1lKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqICAgdm9sdW1lKHZvbCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgdm9sdW1lKHZvbCwgaWQpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgdm9sLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgdmFsdWUgb2YgdGhlIGdyb3Vwcycgdm9sdW1lLlxuICAgICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSB8fCBhcmdzLmxlbmd0aCA9PT0gMiAmJiB0eXBlb2YgYXJnc1sxXSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHZvbHVtZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPj0gMikge1xuICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZvbHVtZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSB2b2x1bWUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAndm9sdW1lJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYudm9sdW1lLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHZvbHVtZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgICBpZiAoIWFyZ3NbMl0pIHtcbiAgICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRbaV0pO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gdm9sICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCd2b2x1bWUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9zb3VuZHNbMF07XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl92b2x1bWUgOiAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmFkZSBhIGN1cnJlbnRseSBwbGF5aW5nIHNvdW5kIGJldHdlZW4gdHdvIHZvbHVtZXMgKGlmIG5vIGlkIGlzIHBhc3NlZCwgYWxsIHNvdW5kcyB3aWxsIGZhZGUpLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIChvbWl0IHRvIGZhZGUgYWxsIHNvdW5kcykuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBmYWRlOiBmdW5jdGlvbihmcm9tLCB0bywgbGVuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGZhZGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ2ZhZGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLmZhZGUoZnJvbSwgdG8sIGxlbiwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdG8vZnJvbS9sZW4gdmFsdWVzIGFyZSBudW1iZXJzLlxuICAgICAgZnJvbSA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQoZnJvbSkpLCAxKTtcbiAgICAgIHRvID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdCh0bykpLCAxKTtcbiAgICAgIGxlbiA9IHBhcnNlRmxvYXQobGVuKTtcblxuICAgICAgLy8gU2V0IHRoZSB2b2x1bWUgdG8gdGhlIHN0YXJ0IHBvc2l0aW9uLlxuICAgICAgc2VsZi52b2x1bWUoZnJvbSwgaWQpO1xuXG4gICAgICAvLyBGYWRlIHRoZSB2b2x1bWUgb2Ygb25lIG9yIGFsbCBzb3VuZHMuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBsaW5lYXIgZmFkZSBvciBmYWxsIGJhY2sgdG8gdGltZW91dHMgd2l0aCBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gU3RvcCB0aGUgcHJldmlvdXMgZmFkZSBpZiBubyBzcHJpdGUgaXMgYmVpbmcgdXNlZCAob3RoZXJ3aXNlLCB2b2x1bWUgaGFuZGxlcyB0aGlzKS5cbiAgICAgICAgICBpZiAoIWlkKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8sIGxldCB0aGUgbmF0aXZlIG1ldGhvZHMgZG8gdGhlIGFjdHVhbCBmYWRlLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICB2YXIgY3VycmVudFRpbWUgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICAgICAgdmFyIGVuZCA9IGN1cnJlbnRUaW1lICsgKGxlbiAvIDEwMDApO1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IGZyb207XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKGZyb20sIGN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodG8sIGVuZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fc3RhcnRGYWRlSW50ZXJ2YWwoc291bmQsIGZyb20sIHRvLCBsZW4sIGlkc1tpXSwgdHlwZW9mIGlkID09PSAndW5kZWZpbmVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0YXJ0cyB0aGUgaW50ZXJuYWwgaW50ZXJ2YWwgdG8gZmFkZSBhIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gc291bmQgUmVmZXJlbmNlIHRvIHNvdW5kIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpc0dyb3VwICAgSWYgdHJ1ZSwgc2V0IHRoZSB2b2x1bWUgb24gdGhlIGdyb3VwLlxuICAgICAqL1xuICAgIF9zdGFydEZhZGVJbnRlcnZhbDogZnVuY3Rpb24oc291bmQsIGZyb20sIHRvLCBsZW4sIGlkLCBpc0dyb3VwKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdm9sID0gZnJvbTtcbiAgICAgIHZhciBkaWZmID0gdG8gLSBmcm9tO1xuICAgICAgdmFyIHN0ZXBzID0gTWF0aC5hYnMoZGlmZiAvIDAuMDEpO1xuICAgICAgdmFyIHN0ZXBMZW4gPSBNYXRoLm1heCg0LCAoc3RlcHMgPiAwKSA/IGxlbiAvIHN0ZXBzIDogbGVuKTtcbiAgICAgIHZhciBsYXN0VGljayA9IERhdGUubm93KCk7XG5cbiAgICAgIC8vIFN0b3JlIHRoZSB2YWx1ZSBiZWluZyBmYWRlZCB0by5cbiAgICAgIHNvdW5kLl9mYWRlVG8gPSB0bztcblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgdmFsdWUgb24gZWFjaCBpbnRlcnZhbCB0aWNrLlxuICAgICAgc291bmQuX2ludGVydmFsID0gc2V0SW50ZXJ2YWwoZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIGJhc2VkIG9uIHRoZSB0aW1lIHNpbmNlIHRoZSBsYXN0IHRpY2suXG4gICAgICAgIHZhciB0aWNrID0gKERhdGUubm93KCkgLSBsYXN0VGljaykgLyBsZW47XG4gICAgICAgIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcbiAgICAgICAgdm9sICs9IGRpZmYgKiB0aWNrO1xuXG4gICAgICAgIC8vIFJvdW5kIHRvIHdpdGhpbiAyIGRlY2ltYWwgcG9pbnRzLlxuICAgICAgICB2b2wgPSBNYXRoLnJvdW5kKHZvbCAqIDEwMCkgLyAxMDA7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSB2b2x1bWUgaXMgaW4gdGhlIHJpZ2h0IGJvdW5kcy5cbiAgICAgICAgaWYgKGRpZmYgPCAwKSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5tYXgodG8sIHZvbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5taW4odG8sIHZvbCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGFuZ2UgdGhlIHZvbHVtZS5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh2b2wsIHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwJ3Mgdm9sdW1lLlxuICAgICAgICBpZiAoaXNHcm91cCkge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdGhlIGZhZGUgaXMgY29tcGxldGUsIHN0b3AgaXQgYW5kIGZpcmUgZXZlbnQuXG4gICAgICAgIGlmICgodG8gPCBmcm9tICYmIHZvbCA8PSB0bykgfHwgKHRvID4gZnJvbSAmJiB2b2wgPj0gdG8pKSB7XG4gICAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgICAgc2VsZi52b2x1bWUodG8sIHNvdW5kLl9pZCk7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0sIHN0ZXBMZW4pO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBJbnRlcm5hbCBtZXRob2QgdGhhdCBzdG9wcyB0aGUgY3VycmVudGx5IHBsYXlpbmcgZmFkZSB3aGVuXG4gICAgICogYSBuZXcgZmFkZSBzdGFydHMsIHZvbHVtZSBpcyBjaGFuZ2VkIG9yIHRoZSBzb3VuZCBpcyBzdG9wcGVkLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3N0b3BGYWRlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgc2VsZi52b2x1bWUoc291bmQuX2ZhZGVUbywgaWQpO1xuICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIGlkKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGxvb3AgcGFyYW1ldGVyIG9uIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIGxvb3AoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGxvb3ApIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgZm9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgbG9vcChsb29wLCBpZCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9Cb29sZWFufSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBsb29wIHZhbHVlLlxuICAgICAqL1xuICAgIGxvb3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgbG9vcCwgaWQsIHNvdW5kO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBmb3IgbG9vcCBhbmQgaWQuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSBncm91J3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX2xvb3A7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgICAgc2VsZi5fbG9vcCA9IGxvb3A7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBsb29wIHZhbHVlLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX2xvb3AgOiBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIGxvb3BlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX2xvb3AgPSBsb29wO1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gbG9vcDtcbiAgICAgICAgICAgIGlmIChsb29wKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcDtcblxuICAgICAgICAgICAgICAvLyBJZiBwbGF5aW5nLCByZXN0YXJ0IHBsYXliYWNrIHRvIGVuc3VyZSBsb29waW5nIHVwZGF0ZXMuXG4gICAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRzW2ldKSkge1xuICAgICAgICAgICAgICAgIHNlbGYucGF1c2UoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgICBzZWxmLnBsYXkoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICByYXRlKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShyYXRlKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgcmF0ZShyYXRlLCBpZCkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqL1xuICAgIHJhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgcmF0ZSwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcmF0ZSBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgcmF0ZSB2YWx1ZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSBwbGF5YmFjayByYXRlIG9yIHJldHVybiB0aGUgY3VycmVudCB2YWx1ZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2YgcmF0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcGxheWJhY2sgcmF0ZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAncmF0ZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnJhdGUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgcmF0ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl9yYXRlID0gcmF0ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgLy8gS2VlcCB0cmFjayBvZiBvdXIgcG9zaXRpb24gd2hlbiB0aGUgcmF0ZSBjaGFuZ2VkIGFuZCB1cGRhdGUgdGhlIHBsYXliYWNrXG4gICAgICAgICAgICAvLyBzdGFydCBwb3NpdGlvbiBzbyB3ZSBjYW4gcHJvcGVybHkgYWRqdXN0IHRoZSBzZWVrIHBvc2l0aW9uIGZvciB0aW1lIGVsYXBzZWQuXG4gICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkW2ldKSkge1xuICAgICAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gc2VsZi5fd2ViQXVkaW8gPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIDogc291bmQuX3BsYXlTdGFydDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHNvdW5kLl9yYXRlID0gcmF0ZTtcblxuICAgICAgICAgICAgLy8gQ2hhbmdlIHRoZSBwbGF5YmFjayByYXRlLlxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHJhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wbGF5YmFja1JhdGUgPSByYXRlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXNldCB0aGUgdGltZXJzLlxuICAgICAgICAgICAgdmFyIHNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgdmFyIGR1cmF0aW9uID0gKChzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrO1xuICAgICAgICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcblxuICAgICAgICAgICAgLy8gU3RhcnQgYSBuZXcgZW5kIHRpbWVyIGlmIHNvdW5kIGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRbaV1dIHx8ICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRbaV0pO1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbaWRbaV1dID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3JhdGUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcmF0ZSA6IHNlbGYuX3JhdGU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBzZWVrIHBvc2l0aW9uIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHNlZWsoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKHNlZWspIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgdGhlIGZpcnN0IHNvdW5kIG5vZGUuXG4gICAgICogICBzZWVrKHNlZWssIGlkKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICovXG4gICAgc2VlazogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBzZWVrLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHNlZWsgcG9zaXRpb24uXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlcmUgaXMgbm8gSUQsIGJhaWwgb3V0LlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgcmV0dXJuIDA7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc2VlayB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc2VlaycsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc2Vlay5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgc2VlayA+PSAwKSB7XG4gICAgICAgICAgLy8gUGF1c2UgdGhlIHNvdW5kIGFuZCB1cGRhdGUgcG9zaXRpb24gZm9yIHJlc3RhcnRpbmcgcGxheWJhY2suXG4gICAgICAgICAgdmFyIHBsYXlpbmcgPSBzZWxmLnBsYXlpbmcoaWQpO1xuICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkLCB0cnVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBNb3ZlIHRoZSBwb3NpdGlvbiBvZiB0aGUgdHJhY2sgYW5kIGNhbmNlbCB0aW1lci5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHNlZWsgcG9zaXRpb24gZm9yIEhUTUw1IEF1ZGlvLlxuICAgICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFNlZWsgYW5kIGVtaXQgd2hlbiByZWFkeS5cbiAgICAgICAgICB2YXIgc2Vla0FuZEVtaXQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGlmIHRoZSBzb3VuZCB3YXMgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHNlbGYucGxheShpZCwgdHJ1ZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3NlZWsnLCBpZCk7XG4gICAgICAgICAgfTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBwbGF5IGxvY2sgdG8gYmUgdW5zZXQgYmVmb3JlIGVtaXR0aW5nIChIVE1MNSBBdWRpbykuXG4gICAgICAgICAgaWYgKHBsYXlpbmcgJiYgIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgZW1pdFNlZWsgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgcmVhbFRpbWUgPSBzZWxmLnBsYXlpbmcoaWQpID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSAtIHNvdW5kLl9wbGF5U3RhcnQgOiAwO1xuICAgICAgICAgICAgdmFyIHJhdGVTZWVrID0gc291bmQuX3JhdGVTZWVrID8gc291bmQuX3JhdGVTZWVrIC0gc291bmQuX3NlZWsgOiAwO1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9zZWVrICsgKHJhdGVTZWVrICsgcmVhbFRpbWUgKiBNYXRoLmFicyhzb3VuZC5fcmF0ZSkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX25vZGUuY3VycmVudFRpbWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBpZiBhIHNwZWNpZmljIHNvdW5kIGlzIGN1cnJlbnRseSBwbGF5aW5nIG9yIG5vdCAoaWYgaWQgaXMgcHJvdmlkZWQpLCBvciBjaGVjayBpZiBhdCBsZWFzdCBvbmUgb2YgdGhlIHNvdW5kcyBpbiB0aGUgZ3JvdXAgaXMgcGxheWluZyBvciBub3QuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgdGhlIHdob2xlIHNvdW5kIGdyb3VwIGlzIGNoZWNrZWQuXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn0gVHJ1ZSBpZiBwbGF5aW5nIGFuZCBmYWxzZSBpZiBub3QuXG4gICAgICovXG4gICAgcGxheWluZzogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gQ2hlY2sgdGhlIHBhc3NlZCBzb3VuZCBJRCAoaWYgYW55KS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICdudW1iZXInKSB7XG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/ICFzb3VuZC5fcGF1c2VkIDogZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSwgbG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoZWNrIGlmIGFueSBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IHRoZSBkdXJhdGlvbiBvZiB0aGlzIHNvdW5kLiBQYXNzaW5nIGEgc291bmQgaWQgd2lsbCByZXR1cm4gdGhlIHNwcml0ZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHJldHVybiBmdWxsIHNvdXJjZSBkdXJhdGlvbi5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9IEF1ZGlvIGR1cmF0aW9uIGluIHNlY29uZHMuXG4gICAgICovXG4gICAgZHVyYXRpb246IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZHVyYXRpb24gPSBzZWxmLl9kdXJhdGlvbjtcblxuICAgICAgLy8gSWYgd2UgcGFzcyBhbiBJRCwgZ2V0IHRoZSBzb3VuZCBhbmQgcmV0dXJuIHRoZSBzcHJpdGUgbGVuZ3RoLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBkdXJhdGlvbiA9IHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSAvIDEwMDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBkdXJhdGlvbjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJucyB0aGUgY3VycmVudCBsb2FkZWQgc3RhdGUgb2YgdGhpcyBIb3dsLlxuICAgICAqIEByZXR1cm4ge1N0cmluZ30gJ3VubG9hZGVkJywgJ2xvYWRpbmcnLCAnbG9hZGVkJ1xuICAgICAqL1xuICAgIHN0YXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB0aGlzLl9zdGF0ZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IHRoZSBjdXJyZW50IEhvd2wgb2JqZWN0LlxuICAgICAqIFRoaXMgd2lsbCBpbW1lZGlhdGVseSBzdG9wIGFsbCBzb3VuZCBpbnN0YW5jZXMgYXR0YWNoZWQgdG8gdGhpcyBncm91cC5cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTdG9wIHBsYXlpbmcgYW55IGFjdGl2ZSBzb3VuZHMuXG4gICAgICB2YXIgc291bmRzID0gc2VsZi5fc291bmRzO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPHNvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBTdG9wIHRoZSBzb3VuZCBpZiBpdCBpcyBjdXJyZW50bHkgcGxheWluZy5cbiAgICAgICAgaWYgKCFzb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHNlbGYuc3RvcChzb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlbW92ZSB0aGUgc291cmNlIG9yIGRpc2Nvbm5lY3QuXG4gICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBTZXQgdGhlIHNvdXJjZSB0byAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmRzW2ldLl9ub2RlKTtcblxuICAgICAgICAgIC8vIFJlbW92ZSBhbnkgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNvdW5kc1tpXS5fZXJyb3JGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzb3VuZHNbaV0uX2xvYWRGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNvdW5kc1tpXS5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAgIC8vIFJlbGVhc2UgdGhlIEF1ZGlvIG9iamVjdCBiYWNrIHRvIHRoZSBwb29sLlxuICAgICAgICAgIEhvd2xlci5fcmVsZWFzZUh0bWw1QXVkaW8oc291bmRzW2ldLl9ub2RlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEVtcHR5IG91dCBhbGwgb2YgdGhlIG5vZGVzLlxuICAgICAgICBkZWxldGUgc291bmRzW2ldLl9ub2RlO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSBhbGwgdGltZXJzIGFyZSBjbGVhcmVkIG91dC5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZHNbaV0uX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIHRoZSByZWZlcmVuY2VzIGluIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgIHZhciBpbmRleCA9IEhvd2xlci5faG93bHMuaW5kZXhPZihzZWxmKTtcbiAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgIEhvd2xlci5faG93bHMuc3BsaWNlKGluZGV4LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVsZXRlIHRoaXMgc291bmQgZnJvbSB0aGUgY2FjaGUgKGlmIG5vIG90aGVyIEhvd2wgaXMgdXNpbmcgaXQpLlxuICAgICAgdmFyIHJlbUNhY2hlID0gdHJ1ZTtcbiAgICAgIGZvciAoaT0wOyBpPEhvd2xlci5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKEhvd2xlci5faG93bHNbaV0uX3NyYyA9PT0gc2VsZi5fc3JjIHx8IHNlbGYuX3NyYy5pbmRleE9mKEhvd2xlci5faG93bHNbaV0uX3NyYykgPj0gMCkge1xuICAgICAgICAgIHJlbUNhY2hlID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNhY2hlICYmIHJlbUNhY2hlKSB7XG4gICAgICAgIGRlbGV0ZSBjYWNoZVtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciBnbG9iYWwgZXJyb3JzLlxuICAgICAgSG93bGVyLm5vQXVkaW8gPSBmYWxzZTtcblxuICAgICAgLy8gQ2xlYXIgb3V0IGBzZWxmYC5cbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZiA9IG51bGw7XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBvbmNlICAoSU5URVJOQUwpIE1hcmtzIGV2ZW50IHRvIGZpcmUgb25seSBvbmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb246IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQsIG9uY2UpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKG9uY2UgPyB7aWQ6IGlkLCBmbjogZm4sIG9uY2U6IG9uY2V9IDoge2lkOiBpZCwgZm46IGZufSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZW1vdmUgYSBjdXN0b20gZXZlbnQuIENhbGwgd2l0aG91dCBwYXJhbWV0ZXJzIHRvIHJlbW92ZSBhbGwgZXZlbnRzLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byByZW1vdmUuIExlYXZlIGVtcHR5IHRvIHJlbW92ZSBhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSByZW1vdmUgZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb2ZmOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gQWxsb3cgcGFzc2luZyBqdXN0IGFuIGV2ZW50IGFuZCBJRC5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gZm47XG4gICAgICAgIGZuID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKGZuIHx8IGlkKSB7XG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgcmVtb3ZlIHRoZSBwYXNzZWQgZnVuY3Rpb24uXG4gICAgICAgIGZvciAoaT0wOyBpPGV2ZW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIHZhciBpc0lkID0gKGlkID09PSBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIGlmIChmbiA9PT0gZXZlbnRzW2ldLmZuICYmIGlzSWQgfHwgIWZuICYmIGlzSWQpIHtcbiAgICAgICAgICAgIGV2ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXZlbnQpIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgdGhpcyB0eXBlLlxuICAgICAgICBzZWxmWydfb24nICsgZXZlbnRdID0gW107XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiBldmVyeSB0eXBlLlxuICAgICAgICB2YXIga2V5cyA9IE9iamVjdC5rZXlzKHNlbGYpO1xuICAgICAgICBmb3IgKGk9MDsgaTxrZXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKChrZXlzW2ldLmluZGV4T2YoJ19vbicpID09PSAwKSAmJiBBcnJheS5pc0FycmF5KHNlbGZba2V5c1tpXV0pKSB7XG4gICAgICAgICAgICBzZWxmW2tleXNbaV1dID0gW107XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQgYW5kIHJlbW92ZSBpdCBvbmNlIGZpcmVkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uY2U6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5vbihldmVudCwgZm4sIGlkLCAxKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEVtaXQgYWxsIGV2ZW50cyBvZiBhIHNwZWNpZmljIHR5cGUgYW5kIHBhc3MgdGhlIHNvdW5kIGlkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFNvdW5kIElELlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbXNnICAgTWVzc2FnZSB0byBnbyB3aXRoIGV2ZW50LlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VtaXQ6IGZ1bmN0aW9uKGV2ZW50LCBpZCwgbXNnKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCBmaXJlIGFsbCBmdW5jdGlvbnMuXG4gICAgICBmb3IgKHZhciBpPWV2ZW50cy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIC8vIE9ubHkgZmlyZSB0aGUgbGlzdGVuZXIgaWYgdGhlIGNvcnJlY3QgSUQgaXMgdXNlZC5cbiAgICAgICAgaWYgKCFldmVudHNbaV0uaWQgfHwgZXZlbnRzW2ldLmlkID09PSBpZCB8fCBldmVudCA9PT0gJ2xvYWQnKSB7XG4gICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbihmbikge1xuICAgICAgICAgICAgZm4uY2FsbCh0aGlzLCBpZCwgbXNnKTtcbiAgICAgICAgICB9LmJpbmQoc2VsZiwgZXZlbnRzW2ldLmZuKSwgMCk7XG5cbiAgICAgICAgICAvLyBJZiB0aGlzIGV2ZW50IHdhcyBzZXR1cCB3aXRoIGBvbmNlYCwgcmVtb3ZlIGl0LlxuICAgICAgICAgIGlmIChldmVudHNbaV0ub25jZSkge1xuICAgICAgICAgICAgc2VsZi5vZmYoZXZlbnQsIGV2ZW50c1tpXS5mbiwgZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGFzcyB0aGUgZXZlbnQgdHlwZSBpbnRvIGxvYWQgcXVldWUgc28gdGhhdCBpdCBjYW4gY29udGludWUgc3RlcHBpbmcuXG4gICAgICBzZWxmLl9sb2FkUXVldWUoZXZlbnQpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUXVldWUgb2YgYWN0aW9ucyBpbml0aWF0ZWQgYmVmb3JlIHRoZSBzb3VuZCBoYXMgbG9hZGVkLlxuICAgICAqIFRoZXNlIHdpbGwgYmUgY2FsbGVkIGluIHNlcXVlbmNlLCB3aXRoIHRoZSBuZXh0IG9ubHkgZmlyaW5nXG4gICAgICogYWZ0ZXIgdGhlIHByZXZpb3VzIGhhcyBmaW5pc2hlZCBleGVjdXRpbmcgKGV2ZW4gaWYgYXN5bmMgbGlrZSBwbGF5KS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9sb2FkUXVldWU6IGZ1bmN0aW9uKGV2ZW50KSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9xdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgIHZhciB0YXNrID0gc2VsZi5fcXVldWVbMF07XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoaXMgdGFzayBpZiBhIG1hdGNoaW5nIGV2ZW50IHdhcyBwYXNzZWQuXG4gICAgICAgIGlmICh0YXNrLmV2ZW50ID09PSBldmVudCkge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHRhc2sgaWYgbm8gZXZlbnQgdHlwZSBpcyBwYXNzZWQuXG4gICAgICAgIGlmICghZXZlbnQpIHtcbiAgICAgICAgICB0YXNrLmFjdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGaXJlZCB3aGVuIHBsYXliYWNrIGVuZHMgYXQgdGhlIGVuZCBvZiB0aGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VuZGVkOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGU7XG5cbiAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBJRSBhbmQgdGhlcmUgd2FzIG5ldHdvcmsgbGF0ZW5jeSB3ZSBtYXkgYmUgY2xpcHBpbmdcbiAgICAgIC8vIGF1ZGlvIGJlZm9yZSBpdCBjb21wbGV0ZXMgcGxheWluZy4gTGV0cyBjaGVjayB0aGUgbm9kZSB0byBtYWtlIHN1cmUgaXRcbiAgICAgIC8vIGJlbGlldmVzIGl0IGhhcyBjb21wbGV0ZWQsIGJlZm9yZSBlbmRpbmcgdGhlIHBsYXliYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUucGF1c2VkICYmICFzb3VuZC5fbm9kZS5lbmRlZCAmJiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA8IHNvdW5kLl9zdG9wKSB7XG4gICAgICAgIHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIDEwMCk7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBTaG91bGQgdGhpcyBzb3VuZCBsb29wP1xuICAgICAgdmFyIGxvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG5cbiAgICAgIC8vIEZpcmUgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgc2VsZi5fZW1pdCgnZW5kJywgc291bmQuX2lkKTtcblxuICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgZm9yIEhUTUw1IEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXN0YXJ0IHRoaXMgdGltZXIgaWYgb24gYSBXZWIgQXVkaW8gbG9vcC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICB2YXIgdGltZW91dCA9ICgoc291bmQuX3N0b3AgLSBzb3VuZC5fc3RhcnQpICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hcmsgdGhlIG5vZGUgYXMgcGF1c2VkLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG5cbiAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcblxuICAgICAgICAvLyBBdHRlbXB0IHRvIGF1dG8tc3VzcGVuZCBBdWRpb0NvbnRleHQgaWYgbm8gc291bmRzIGFyZSBzdGlsbCBwbGF5aW5nLlxuICAgICAgICBIb3dsZXIuX2F1dG9TdXNwZW5kKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFdoZW4gdXNpbmcgYSBzcHJpdGUsIGVuZCB0aGUgdHJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2xlYXIgdGhlIGVuZCB0aW1lciBmb3IgYSBzb3VuZCBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhclRpbWVyOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkXSkge1xuICAgICAgICAvLyBDbGVhciB0aGUgdGltZW91dCBvciByZW1vdmUgdGhlIGVuZGVkIGxpc3RlbmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuX2VuZFRpbWVyc1tpZF0gIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fZW5kVGltZXJzW2lkXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW2lkXSwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGRlbGV0ZSBzZWxmLl9lbmRUaW1lcnNbaWRdO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIHRoZSBzb3VuZCBpZGVudGlmaWVkIGJ5IHRoaXMgSUQsIG9yIHJldHVybiBudWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgU291bmQgSURcbiAgICAgKiBAcmV0dXJuIHtPYmplY3R9ICAgIFNvdW5kIG9iamVjdCBvciBudWxsLlxuICAgICAqL1xuICAgIF9zb3VuZEJ5SWQ6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBmaW5kIHRoZSBvbmUgd2l0aCB0aGlzIElELlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaWQgPT09IHNlbGYuX3NvdW5kc1tpXS5faWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gaW5hY3RpdmUgc291bmQgZnJvbSB0aGUgcG9vbCBvciBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfSBTb3VuZCBwbGF5YmFjayBvYmplY3QuXG4gICAgICovXG4gICAgX2luYWN0aXZlU291bmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBzZWxmLl9kcmFpbigpO1xuXG4gICAgICAvLyBGaW5kIHRoZSBmaXJzdCBpbmFjdGl2ZSBub2RlIHRvIHJlY3ljbGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXS5yZXNldCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGluYWN0aXZlIG5vZGUgd2FzIGZvdW5kLCBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAgcmV0dXJuIG5ldyBTb3VuZChzZWxmKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRHJhaW4gZXhjZXNzIGluYWN0aXZlIHNvdW5kcyBmcm9tIHRoZSBwb29sLlxuICAgICAqL1xuICAgIF9kcmFpbjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgbGltaXQgPSBzZWxmLl9wb29sO1xuICAgICAgdmFyIGNudCA9IDA7XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIElmIHRoZXJlIGFyZSBsZXNzIHNvdW5kcyB0aGFuIHRoZSBtYXggcG9vbCBzaXplLCB3ZSBhcmUgZG9uZS5cbiAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoIDwgbGltaXQpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDb3VudCB0aGUgbnVtYmVyIG9mIGluYWN0aXZlIHNvdW5kcy5cbiAgICAgIGZvciAoaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIGNudCsrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBleGNlc3MgaW5hY3RpdmUgc291bmRzLCBnb2luZyBpbiByZXZlcnNlIG9yZGVyLlxuICAgICAgZm9yIChpPXNlbGYuX3NvdW5kcy5sZW5ndGggLSAxOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgaWYgKGNudCA8PSBsaW1pdCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgYXVkaW8gc291cmNlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzZWxmLl9zb3VuZHNbaV0uX25vZGUpIHtcbiAgICAgICAgICAgIHNlbGYuX3NvdW5kc1tpXS5fbm9kZS5kaXNjb25uZWN0KDApO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFJlbW92ZSBzb3VuZHMgdW50aWwgd2UgaGF2ZSB0aGUgcG9vbCBzaXplLlxuICAgICAgICAgIHNlbGYuX3NvdW5kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY250LS07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFsbCBJRCdzIGZyb20gdGhlIHNvdW5kcyBwb29sLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgT25seSByZXR1cm4gb25lIElEIGlmIG9uZSBpcyBwYXNzZWQuXG4gICAgICogQHJldHVybiB7QXJyYXl9ICAgIEFycmF5IG9mIElEcy5cbiAgICAgKi9cbiAgICBfZ2V0U291bmRJZHM6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHZhciBpZHMgPSBbXTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlkcy5wdXNoKHNlbGYuX3NvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGlkcztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBbaWRdO1xuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBzb3VuZCBiYWNrIGludG8gdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3JlZnJlc2hCdWZmZXI6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBidWZmZXIgc291cmNlIGZvciBwbGF5YmFjay5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSA9IEhvd2xlci5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gY2FjaGVbc2VsZi5fc3JjXTtcblxuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgY29ycmVjdCBub2RlLlxuICAgICAgaWYgKHNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX3Bhbm5lcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fbm9kZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIGxvb3BpbmcgYW5kIHBsYXliYWNrIHJhdGUuXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IHNvdW5kLl9sb29wO1xuICAgICAgaWYgKHNvdW5kLl9sb29wKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcCB8fCAwO1xuICAgICAgfVxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQcmV2ZW50IG1lbW9yeSBsZWFrcyBieSBjbGVhbmluZyB1cCB0aGUgYnVmZmVyIHNvdXJjZSBhZnRlciBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgU291bmQncyBhdWRpbyBub2RlIGNvbnRhaW5pbmcgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYW5CdWZmZXI6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpc0lPUyA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnZlbmRvci5pbmRleE9mKCdBcHBsZScpID49IDA7XG5cbiAgICAgIGlmICghbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmIChIb3dsZXIuX3NjcmF0Y2hCdWZmZXIgJiYgbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2Uub25lbmRlZCA9IG51bGw7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIGlmIChpc0lPUykge1xuICAgICAgICAgIHRyeSB7IG5vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IEhvd2xlci5fc2NyYXRjaEJ1ZmZlcjsgfSBjYXRjaChlKSB7fVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmJ1ZmZlclNvdXJjZSA9IG51bGw7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXQgdGhlIHNvdXJjZSB0byBhIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIEF1ZGlvIG5vZGUgdG8gY2xlYXIuXG4gICAgICovXG4gICAgX2NsZWFyU291bmQ6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBjaGVja0lFID0gL01TSUUgfFRyaWRlbnRcXC8vLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50KTtcbiAgICAgIGlmICghY2hlY2tJRSkge1xuICAgICAgICBub2RlLnNyYyA9ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQSc7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogU2V0dXAgdGhlIHNvdW5kIG9iamVjdCwgd2hpY2ggZWFjaCBub2RlIGF0dGFjaGVkIHRvIGEgSG93bCBncm91cCBpcyBjb250YWluZWQgaW4uXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBob3dsIFRoZSBIb3dsIHBhcmVudCBncm91cC5cbiAgICovXG4gIHZhciBTb3VuZCA9IGZ1bmN0aW9uKGhvd2wpIHtcbiAgICB0aGlzLl9wYXJlbnQgPSBob3dsO1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBTb3VuZC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBTb3VuZCBvYmplY3QuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZGVmYXVsdCBwYXJhbWV0ZXJzLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIHVuaXF1ZSBJRCBmb3IgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIC8vIEFkZCBpdHNlbGYgdG8gdGhlIHBhcmVudCdzIHBvb2wuXG4gICAgICBwYXJlbnQuX3NvdW5kcy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBDcmVhdGUgdGhlIG5ldyBub2RlLlxuICAgICAgc2VsZi5jcmVhdGUoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENyZWF0ZSBhbmQgc2V0dXAgYSBuZXcgc291bmQgb2JqZWN0LCB3aGV0aGVyIEhUTUw1IEF1ZGlvIG9yIFdlYiBBdWRpby5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBjcmVhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcbiAgICAgIHZhciB2b2x1bWUgPSAoSG93bGVyLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBzZWxmLl9wYXJlbnQuX211dGVkKSA/IDAgOiBzZWxmLl92b2x1bWU7XG5cbiAgICAgIGlmIChwYXJlbnQuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIENyZWF0ZSB0aGUgZ2FpbiBub2RlIGZvciBjb250cm9sbGluZyB2b2x1bWUgKHRoZSBzb3VyY2Ugd2lsbCBjb25uZWN0IHRvIHRoaXMpLlxuICAgICAgICBzZWxmLl9ub2RlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzZWxmLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc2VsZi5fbm9kZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLl9ub2RlLmNvbm5lY3QoSG93bGVyLm1hc3RlckdhaW4pO1xuICAgICAgfSBlbHNlIGlmICghSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgLy8gR2V0IGFuIHVubG9ja2VkIEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLlxuICAgICAgICBzZWxmLl9ub2RlID0gSG93bGVyLl9vYnRhaW5IdG1sNUF1ZGlvKCk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciBlcnJvcnMgKGh0dHA6Ly9kZXYudzMub3JnL2h0bWw1L3NwZWMtYXV0aG9yLXZpZXcvc3BlYy5odG1sI21lZGlhZXJyb3IpLlxuICAgICAgICBzZWxmLl9lcnJvckZuID0gc2VsZi5fZXJyb3JMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgJ2NhbnBsYXl0aHJvdWdoJyBldmVudCB0byBsZXQgdXMga25vdyB0aGUgc291bmQgaXMgcmVhZHkuXG4gICAgICAgIHNlbGYuX2xvYWRGbiA9IHNlbGYuX2xvYWRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgdGhlICdlbmRlZCcgZXZlbnQgb24gdGhlIHNvdW5kIHRvIGFjY291bnQgZm9yIGVkZ2UtY2FzZSB3aGVyZVxuICAgICAgICAvLyBhIGZpbml0ZSBzb3VuZCBoYXMgYSBkdXJhdGlvbiBvZiBJbmZpbml0eS5cbiAgICAgICAgc2VsZi5fZW5kRm4gPSBzZWxmLl9lbmRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBTZXR1cCB0aGUgbmV3IGF1ZGlvIG5vZGUuXG4gICAgICAgIHNlbGYuX25vZGUuc3JjID0gcGFyZW50Ll9zcmM7XG4gICAgICAgIHNlbGYuX25vZGUucHJlbG9hZCA9IHBhcmVudC5fcHJlbG9hZCA9PT0gdHJ1ZSA/ICdhdXRvJyA6IHBhcmVudC5fcHJlbG9hZDtcbiAgICAgICAgc2VsZi5fbm9kZS52b2x1bWUgPSB2b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG5cbiAgICAgICAgLy8gQmVnaW4gbG9hZGluZyB0aGUgc291cmNlLlxuICAgICAgICBzZWxmLl9ub2RlLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlc2V0IHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQgdG8gdGhlIG9yaWdpbmFsIHN0YXRlIChmb3IgcmVjeWNsZSkuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgcmVzZXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIG9mIHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9yYXRlU2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgbmV3IElEIHNvIHRoYXQgaXQgaXNuJ3QgY29uZnVzZWQgd2l0aCB0aGUgcHJldmlvdXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZXJyb3IgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2Vycm9yTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBGaXJlIGFuIGVycm9yIGV2ZW50IGFuZCBwYXNzIGJhY2sgdGhlIGNvZGUuXG4gICAgICBzZWxmLl9wYXJlbnQuX2VtaXQoJ2xvYWRlcnJvcicsIHNlbGYuX2lkLCBzZWxmLl9ub2RlLmVycm9yID8gc2VsZi5fbm9kZS5lcnJvci5jb2RlIDogMCk7XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGNhbnBsYXl0aHJvdWdoIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9sb2FkTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgICAgaWYgKE9iamVjdC5rZXlzKHBhcmVudC5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgICAgcGFyZW50Ll9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBhcmVudC5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIHBhcmVudC5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgcGFyZW50Ll9lbWl0KCdsb2FkJyk7XG4gICAgICAgIHBhcmVudC5fbG9hZFF1ZXVlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVuZGVkIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lbmRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBPbmx5IGhhbmRsZSB0aGUgYGVuZGVkYGAgZXZlbnQgaWYgdGhlIGR1cmF0aW9uIGlzIEluZmluaXR5LlxuICAgICAgaWYgKHBhcmVudC5fZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyZW50IGR1cmF0aW9uIHRvIG1hdGNoIHRoZSByZWFsIGF1ZGlvIGR1cmF0aW9uLlxuICAgICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBzcHJpdGUgdGhhdCBjb3JyZXNwb25kcyB0byB0aGUgcmVhbCBkdXJhdGlvbi5cbiAgICAgICAgaWYgKHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICBwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPSBwYXJlbnQuX2R1cmF0aW9uICogMTAwMDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgcmVndWxhciBlbmRlZCBtZXRob2QuXG4gICAgICAgIHBhcmVudC5fZW5kZWQoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lciBzaW5jZSB0aGUgZHVyYXRpb24gaXMgbm93IGNvcnJlY3QuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIHZhciBjYWNoZSA9IHt9O1xuXG4gIC8qKlxuICAgKiBCdWZmZXIgYSBzb3VuZCBmcm9tIFVSTCwgRGF0YSBVUkkgb3IgY2FjaGUgYW5kIGRlY29kZSB0byBhdWRpbyBzb3VyY2UgKFdlYiBBdWRpbyBBUEkpLlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqL1xuICB2YXIgbG9hZEJ1ZmZlciA9IGZ1bmN0aW9uKHNlbGYpIHtcbiAgICB2YXIgdXJsID0gc2VsZi5fc3JjO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhlIGJ1ZmZlciBoYXMgYWxyZWFkeSBiZWVuIGNhY2hlZCBhbmQgdXNlIGl0IGluc3RlYWQuXG4gICAgaWYgKGNhY2hlW3VybF0pIHtcbiAgICAgIC8vIFNldCB0aGUgZHVyYXRpb24gZnJvbSB0aGUgY2FjaGUuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGNhY2hlW3VybF0uZHVyYXRpb247XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdW5kIGludG8gdGhpcyBIb3dsLlxuICAgICAgbG9hZFNvdW5kKHNlbGYpO1xuXG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKC9eZGF0YTpbXjtdKztiYXNlNjQsLy50ZXN0KHVybCkpIHtcbiAgICAgIC8vIERlY29kZSB0aGUgYmFzZTY0IGRhdGEgVVJJIHdpdGhvdXQgWEhSLCBzaW5jZSBzb21lIGJyb3dzZXJzIGRvbid0IHN1cHBvcnQgaXQuXG4gICAgICB2YXIgZGF0YSA9IGF0b2IodXJsLnNwbGl0KCcsJylbMV0pO1xuICAgICAgdmFyIGRhdGFWaWV3ID0gbmV3IFVpbnQ4QXJyYXkoZGF0YS5sZW5ndGgpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGRhdGEubGVuZ3RoOyArK2kpIHtcbiAgICAgICAgZGF0YVZpZXdbaV0gPSBkYXRhLmNoYXJDb2RlQXQoaSk7XG4gICAgICB9XG5cbiAgICAgIGRlY29kZUF1ZGlvRGF0YShkYXRhVmlldy5idWZmZXIsIHNlbGYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb2FkIHRoZSBidWZmZXIgZnJvbSB0aGUgVVJMLlxuICAgICAgdmFyIHhociA9IG5ldyBYTUxIdHRwUmVxdWVzdCgpO1xuICAgICAgeGhyLm9wZW4oc2VsZi5feGhyLm1ldGhvZCwgdXJsLCB0cnVlKTtcbiAgICAgIHhoci53aXRoQ3JlZGVudGlhbHMgPSBzZWxmLl94aHIud2l0aENyZWRlbnRpYWxzO1xuICAgICAgeGhyLnJlc3BvbnNlVHlwZSA9ICdhcnJheWJ1ZmZlcic7XG5cbiAgICAgIC8vIEFwcGx5IGFueSBjdXN0b20gaGVhZGVycyB0byB0aGUgcmVxdWVzdC5cbiAgICAgIGlmIChzZWxmLl94aHIuaGVhZGVycykge1xuICAgICAgICBPYmplY3Qua2V5cyhzZWxmLl94aHIuaGVhZGVycykuZm9yRWFjaChmdW5jdGlvbihrZXkpIHtcbiAgICAgICAgICB4aHIuc2V0UmVxdWVzdEhlYWRlcihrZXksIHNlbGYuX3hoci5oZWFkZXJzW2tleV0pO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgeGhyLm9ubG9hZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBNYWtlIHN1cmUgd2UgZ2V0IGEgc3VjY2Vzc2Z1bCByZXNwb25zZSBiYWNrLlxuICAgICAgICB2YXIgY29kZSA9ICh4aHIuc3RhdHVzICsgJycpWzBdO1xuICAgICAgICBpZiAoY29kZSAhPT0gJzAnICYmIGNvZGUgIT09ICcyJyAmJiBjb2RlICE9PSAnMycpIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRmFpbGVkIGxvYWRpbmcgYXVkaW8gZmlsZSB3aXRoIHN0YXR1czogJyArIHhoci5zdGF0dXMgKyAnLicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGRlY29kZUF1ZGlvRGF0YSh4aHIucmVzcG9uc2UsIHNlbGYpO1xuICAgICAgfTtcbiAgICAgIHhoci5vbmVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIElmIHRoZXJlIGlzIGFuIGVycm9yLCBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgICAgIGRlbGV0ZSBjYWNoZVt1cmxdO1xuICAgICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc2FmZVhoclNlbmQoeGhyKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNlbmQgdGhlIFhIUiByZXF1ZXN0IHdyYXBwZWQgaW4gYSB0cnkvY2F0Y2guXG4gICAqIEBwYXJhbSAge09iamVjdH0geGhyIFhIUiB0byBzZW5kLlxuICAgKi9cbiAgdmFyIHNhZmVYaHJTZW5kID0gZnVuY3Rpb24oeGhyKSB7XG4gICAgdHJ5IHtcbiAgICAgIHhoci5zZW5kKCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgeGhyLm9uZXJyb3IoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIERlY29kZSBhdWRpbyBkYXRhIGZyb20gYW4gYXJyYXkgYnVmZmVyLlxuICAgKiBAcGFyYW0gIHtBcnJheUJ1ZmZlcn0gYXJyYXlidWZmZXIgVGhlIGF1ZGlvIGRhdGEuXG4gICAqIEBwYXJhbSAge0hvd2x9ICAgICAgICBzZWxmXG4gICAqL1xuICB2YXIgZGVjb2RlQXVkaW9EYXRhID0gZnVuY3Rpb24oYXJyYXlidWZmZXIsIHNlbGYpIHtcbiAgICAvLyBGaXJlIGEgbG9hZCBlcnJvciBpZiBzb21ldGhpbmcgYnJva2UuXG4gICAgdmFyIGVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRGVjb2RpbmcgYXVkaW8gZGF0YSBmYWlsZWQuJyk7XG4gICAgfTtcblxuICAgIC8vIExvYWQgdGhlIHNvdW5kIG9uIHN1Y2Nlc3MuXG4gICAgdmFyIHN1Y2Nlc3MgPSBmdW5jdGlvbihidWZmZXIpIHtcbiAgICAgIGlmIChidWZmZXIgJiYgc2VsZi5fc291bmRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY2FjaGVbc2VsZi5fc3JjXSA9IGJ1ZmZlcjtcbiAgICAgICAgbG9hZFNvdW5kKHNlbGYsIGJ1ZmZlcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlcnJvcigpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBEZWNvZGUgdGhlIGJ1ZmZlciBpbnRvIGFuIGF1ZGlvIHNvdXJjZS5cbiAgICBpZiAodHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhLmxlbmd0aCA9PT0gMSkge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIpLnRoZW4oc3VjY2VzcykuY2F0Y2goZXJyb3IpO1xuICAgIH0gZWxzZSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlciwgc3VjY2VzcywgZXJyb3IpO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBTb3VuZCBpcyBub3cgbG9hZGVkLCBzbyBmaW5pc2ggc2V0dGluZyBldmVyeXRoaW5nIHVwIGFuZCBmaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICogQHBhcmFtICB7T2JqZWN0fSBidWZmZXIgVGhlIGRlY29kZWQgYnVmZmVyIHNvdW5kIHNvdXJjZS5cbiAgICovXG4gIHZhciBsb2FkU291bmQgPSBmdW5jdGlvbihzZWxmLCBidWZmZXIpIHtcbiAgICAvLyBTZXQgdGhlIGR1cmF0aW9uLlxuICAgIGlmIChidWZmZXIgJiYgIXNlbGYuX2R1cmF0aW9uKSB7XG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGJ1ZmZlci5kdXJhdGlvbjtcbiAgICB9XG5cbiAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgaWYgKE9iamVjdC5rZXlzKHNlbGYuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICBzZWxmLl9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgc2VsZi5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgfVxuXG4gICAgLy8gRmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkJyk7XG4gICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBhdWRpbyBjb250ZXh0IHdoZW4gYXZhaWxhYmxlLCBvciBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8gbW9kZS5cbiAgICovXG4gIHZhciBzZXR1cEF1ZGlvQ29udGV4dCA9IGZ1bmN0aW9uKCkge1xuICAgIC8vIElmIHdlIGhhdmUgYWxyZWFkeSBkZXRlY3RlZCB0aGF0IFdlYiBBdWRpbyBpc24ndCBzdXBwb3J0ZWQsIGRvbid0IHJ1biB0aGlzIHN0ZXAgYWdhaW4uXG4gICAgaWYgKCFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8gYW5kIHNldHVwIHRoZSBBdWRpb0NvbnRleHQgaWYgd2UgYXJlLlxuICAgIHRyeSB7XG4gICAgICBpZiAodHlwZW9mIEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHdlYmtpdEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyB3ZWJraXRBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBjYXRjaChlKSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBhdWRpbyBjb250ZXh0IGNyZWF0aW9uIHN0aWxsIGZhaWxlZCwgc2V0IHVzaW5nIHdlYiBhdWRpbyB0byBmYWxzZS5cbiAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYSB3ZWJ2aWV3IGlzIGJlaW5nIHVzZWQgb24gaU9TOCBvciBlYXJsaWVyIChyYXRoZXIgdGhhbiB0aGUgYnJvd3NlcikuXG4gICAgLy8gSWYgaXQgaXMsIGRpc2FibGUgV2ViIEF1ZGlvIGFzIGl0IGNhdXNlcyBjcmFzaGluZy5cbiAgICB2YXIgaU9TID0gKC9pUChob25lfG9kfGFkKS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5wbGF0Zm9ybSkpO1xuICAgIHZhciBhcHBWZXJzaW9uID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IuYXBwVmVyc2lvbi5tYXRjaCgvT1MgKFxcZCspXyhcXGQrKV8/KFxcZCspPy8pO1xuICAgIHZhciB2ZXJzaW9uID0gYXBwVmVyc2lvbiA/IHBhcnNlSW50KGFwcFZlcnNpb25bMV0sIDEwKSA6IG51bGw7XG4gICAgaWYgKGlPUyAmJiB2ZXJzaW9uICYmIHZlcnNpb24gPCA5KSB7XG4gICAgICB2YXIgc2FmYXJpID0gL3NhZmFyaS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQudG9Mb3dlckNhc2UoKSk7XG4gICAgICBpZiAoSG93bGVyLl9uYXZpZ2F0b3IgJiYgIXNhZmFyaSkge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSBhbmQgZXhwb3NlIHRoZSBtYXN0ZXIgR2Fpbk5vZGUgd2hlbiB1c2luZyBXZWIgQXVkaW8gKHVzZWZ1bCBmb3IgcGx1Z2lucyBvciBhZHZhbmNlZCB1c2FnZSkuXG4gICAgaWYgKEhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICBIb3dsZXIubWFzdGVyR2FpbiA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoSG93bGVyLl9tdXRlZCA/IDAgOiBIb3dsZXIuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5jb25uZWN0KEhvd2xlci5jdHguZGVzdGluYXRpb24pO1xuICAgIH1cblxuICAgIC8vIFJlLXJ1biB0aGUgc2V0dXAgb24gSG93bGVyLlxuICAgIEhvd2xlci5fc2V0dXAoKTtcbiAgfTtcblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQU1EIChBc3luY2hyb25vdXMgTW9kdWxlIERlZmluaXRpb24pIGxpYnJhcmllcyBzdWNoIGFzIHJlcXVpcmUuanMuXG4gIGlmICh0eXBlb2YgZGVmaW5lID09PSAnZnVuY3Rpb24nICYmIGRlZmluZS5hbWQpIHtcbiAgICBkZWZpbmUoW10sIGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgSG93bGVyOiBIb3dsZXIsXG4gICAgICAgIEhvd2w6IEhvd2xcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQ29tbW9uSlMgbGlicmFyaWVzIHN1Y2ggYXMgYnJvd3NlcmlmeS5cbiAgaWYgKHR5cGVvZiBleHBvcnRzICE9PSAndW5kZWZpbmVkJykge1xuICAgIGV4cG9ydHMuSG93bGVyID0gSG93bGVyO1xuICAgIGV4cG9ydHMuSG93bCA9IEhvd2w7XG4gIH1cblxuICAvLyBBZGQgdG8gZ2xvYmFsIGluIE5vZGUuanMgKGZvciB0ZXN0aW5nLCBldGMpLlxuICBpZiAodHlwZW9mIGdsb2JhbCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBnbG9iYWwuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIGdsb2JhbC5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZ2xvYmFsLkhvd2wgPSBIb3dsO1xuICAgIGdsb2JhbC5Tb3VuZCA9IFNvdW5kO1xuICB9IGVsc2UgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnKSB7ICAvLyBEZWZpbmUgZ2xvYmFsbHkgaW4gY2FzZSBBTUQgaXMgbm90IGF2YWlsYWJsZSBvciB1bnVzZWQuXG4gICAgd2luZG93Lkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICB3aW5kb3cuSG93bGVyID0gSG93bGVyO1xuICAgIHdpbmRvdy5Ib3dsID0gSG93bDtcbiAgICB3aW5kb3cuU291bmQgPSBTb3VuZDtcbiAgfVxufSkoKTtcblxuXG4vKiFcbiAqICBTcGF0aWFsIFBsdWdpbiAtIEFkZHMgc3VwcG9ydCBmb3Igc3RlcmVvIGFuZCAzRCBhdWRpbyB3aGVyZSBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkLlxuICogIFxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLy8gU2V0dXAgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9wb3MgPSBbMCwgMCwgMF07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX29yaWVudGF0aW9uID0gWzAsIDAsIC0xLCAwLCAxLCAwXTtcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEhlbHBlciBtZXRob2QgdG8gdXBkYXRlIHRoZSBzdGVyZW8gcGFubmluZyBwb3NpdGlvbiBvZiBhbGwgY3VycmVudCBIb3dscy5cbiAgICogRnV0dXJlIEhvd2xzIHdpbGwgbm90IHVzZSB0aGlzIHZhbHVlIHVubGVzcyBleHBsaWNpdGx5IHNldC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHJldHVybiB7SG93bGVyL051bWJlcn0gICAgIFNlbGYgb3IgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHVwZGF0ZSB0aGVpciBzdGVyZW8gcGFubmluZy5cbiAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgIHNlbGYuX2hvd2xzW2ldLnN0ZXJlbyhwYW4pO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIgaW4gM0QgY2FydGVzaWFuIHNwYWNlLiBTb3VuZHMgdXNpbmdcbiAgICogM0QgcG9zaXRpb24gd2lsbCBiZSByZWxhdGl2ZSB0byB0aGUgbGlzdGVuZXIncyBwb3NpdGlvbi5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4IFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5IFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6IFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgIFNlbGYgb3IgY3VycmVudCBsaXN0ZW5lciBwb3NpdGlvbi5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMl0gOiB6O1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWS5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblouc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldFBvc2l0aW9uKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gc3BhY2UuXG4gICAqIEEgZnJvbnQgYW5kIHVwIHZlY3RvciBtdXN0IGJlIHByb3ZpZGVkLiBUaGUgZnJvbnQgaXMgdGhlIGRpcmVjdGlvbiB0aGVcbiAgICogZmFjZSBvZiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcsIGFuZCB1cCBpcyB0aGUgZGlyZWN0aW9uIHRoZSB0b3Agb2YgdGhlXG4gICAqIGxpc3RlbmVyIGlzIHBvaW50aW5nLiBUaHVzLCB0aGVzZSB2YWx1ZXMgYXJlIGV4cGVjdGVkIHRvIGJlIGF0IHJpZ2h0IGFuZ2xlc1xuICAgKiBmcm9tIGVhY2ggb3RoZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geFVwIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHlVcCBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6VXAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBvcmllbnRhdGlvbiB2ZWN0b3JzLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHZhciBvciA9IHNlbGYuX29yaWVudGF0aW9uO1xuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IG9yWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBvclsyXSA6IHo7XG4gICAgeFVwID0gKHR5cGVvZiB4VXAgIT09ICdudW1iZXInKSA/IG9yWzNdIDogeFVwO1xuICAgIHlVcCA9ICh0eXBlb2YgeVVwICE9PSAnbnVtYmVyJykgPyBvcls0XSA6IHlVcDtcbiAgICB6VXAgPSAodHlwZW9mIHpVcCAhPT0gJ251bWJlcicpID8gb3JbNV0gOiB6VXA7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6LCB4VXAsIHlVcCwgelVwXTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFguc2V0VGFyZ2V0QXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRZLnNldFRhcmdldEF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWi5zZXRUYXJnZXRBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBYLnNldFRhcmdldEF0VGltZSh4VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWS5zZXRUYXJnZXRBdFRpbWUoeVVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFouc2V0VGFyZ2V0QXRUaW1lKHpVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gb3I7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge0hvd2x9XG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IG8ub3JpZW50YXRpb24gfHwgWzEsIDAsIDBdO1xuICAgICAgc2VsZi5fc3RlcmVvID0gby5zdGVyZW8gfHwgbnVsbDtcbiAgICAgIHNlbGYuX3BvcyA9IG8ucG9zIHx8IG51bGw7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogMCxcbiAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiAnaW52ZXJzZScsXG4gICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogMTAwMDAsXG4gICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogJ0hSVEYnLFxuICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IDEsXG4gICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogMVxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25zdGVyZW8gPSBvLm9uc3RlcmVvID8gW3tmbjogby5vbnN0ZXJlb31dIDogW107XG4gICAgICBzZWxmLl9vbnBvcyA9IG8ub25wb3MgPyBbe2ZuOiBvLm9ucG9zfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ub3JpZW50YXRpb24gPSBvLm9ub3JpZW50YXRpb24gPyBbe2ZuOiBvLm9ub3JpZW50YXRpb259XSA6IFtdO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMsIG8pO1xuICAgIH07XG4gIH0pKEhvd2wucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBzdGVyZW8gcGFubmluZyBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGFsbCBpbiB0aGUgZ3JvdXAuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuICBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBzdGVyZW8gcGFuIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdzdGVyZW8nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RlcmVvKHBhbiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZm9yIFBhbm5lclN0ZXJlb05vZGUgc3VwcG9ydCBhbmQgZmFsbGJhY2sgdG8gUGFubmVyTm9kZSBpZiBpdCBkb2Vzbid0IGV4aXN0LlxuICAgIHZhciBwYW5uZXJUeXBlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lciA9PT0gJ3VuZGVmaW5lZCcpID8gJ3NwYXRpYWwnIDogJ3N0ZXJlbyc7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fc3RlcmVvID0gcGFuO1xuICAgICAgICBzZWxmLl9wb3MgPSBbcGFuLCAwLCAwXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9zdGVyZW87XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzdHJlbyBwYW5uaW5nIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3BhbiwgMCwgMF07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIElmIHdlIGFyZSBmYWxsaW5nIGJhY2ssIG1ha2Ugc3VyZSB0aGUgcGFubmluZ01vZGVsIGlzIGVxdWFscG93ZXIuXG4gICAgICAgICAgICBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgPSAnZXF1YWxwb3dlcic7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCAhc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsIHBhbm5lclR5cGUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAocGFubmVyVHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHBhbiwgMCwgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnc3RlcmVvJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3N0ZXJlbztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSAzRCBzcGF0aWFsIHBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgZ3JvdXAgcmVsYXRpdmUgdG8gdGhlIGdsb2JhbCBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIHBvc2l0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBvc2l0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdwb3MnLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYucG9zKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyAwIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyAtMC41IDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIHBvc2l0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCBzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgncG9zJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3BvcztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGF1ZGlvIHNvdXJjZSBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIGNvb3JkaW5hdGVcbiAgICogc3BhY2UuIERlcGVuZGluZyBvbiBob3cgZGlyZWN0aW9uIHRoZSBzb3VuZCBpcywgYmFzZWQgb24gdGhlIGBjb25lYCBhdHRyaWJ1dGVzLFxuICAgKiBhIHNvdW5kIHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgbGlzdGVuZXIgY2FuIGJlIHF1aWV0IG9yIHNpbGVudC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIG9yaWVudGF0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugb3JpZW50YXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ29yaWVudGF0aW9uJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLm9yaWVudGF0aW9uKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMl0gOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fb3JpZW50YXRpb247XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIG9yaWVudGF0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnb3JpZW50YXRpb24nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fb3JpZW50YXRpb247XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcGFubmVyIG5vZGUncyBhdHRyaWJ1dGVzIGZvciBhIHNvdW5kIG9yIGdyb3VwIG9mIHNvdW5kcy5cbiAgICogVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbCB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAqICAgcGFubmVyQXR0cigpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIobykgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICogICBwYW5uZXJBdHRyKG8sIGlkKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICpcbiAgICogICBBdHRyaWJ1dGVzOlxuICAgKiAgICAgY29uZUlubmVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBpbnNpZGUgb2Ygd2hpY2ggdGhlcmUgd2lsbCBiZSBubyB2b2x1bWUgcmVkdWN0aW9uLlxuICAgKiAgICAgY29uZU91dGVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBvdXRzaWRlIG9mIHdoaWNoIHRoZSB2b2x1bWUgd2lsbCBiZSByZWR1Y2VkIHRvIGEgY29uc3RhbnQgdmFsdWUgb2YgYGNvbmVPdXRlckdhaW5gLlxuICAgKiAgICAgY29uZU91dGVyR2FpbiAtICgwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIHRoZSBnYWluIG91dHNpZGUgb2YgdGhlXG4gICAqICAgICAgICAgICAgICAgICAgICAgYGNvbmVPdXRlckFuZ2xlYC4gSXQgaXMgYSBsaW5lYXIgdmFsdWUgaW4gdGhlIHJhbmdlIGBbMCwgMV1gLlxuICAgKiAgICAgZGlzdGFuY2VNb2RlbCAtICgnaW52ZXJzZScgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyBhbGdvcml0aG0gdXNlZCB0byByZWR1Y2Ugdm9sdW1lIGFzIGF1ZGlvIG1vdmVzIGF3YXkgZnJvbVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGxpc3RlbmVyLiBDYW4gYmUgYGxpbmVhcmAsIGBpbnZlcnNlYCBvciBgZXhwb25lbnRpYWwuXG4gICAqICAgICBtYXhEaXN0YW5jZSAtICgxMDAwMCBieSBkZWZhdWx0KSBUaGUgbWF4aW11bSBkaXN0YW5jZSBiZXR3ZWVuIHNvdXJjZSBhbmQgbGlzdGVuZXIsIGFmdGVyIHdoaWNoIHRoZSB2b2x1bWVcbiAgICogICAgICAgICAgICAgICAgICAgd2lsbCBub3QgYmUgcmVkdWNlZCBhbnkgZnVydGhlci5cbiAgICogICAgIHJlZkRpc3RhbmNlIC0gKDEgYnkgZGVmYXVsdCkgQSByZWZlcmVuY2UgZGlzdGFuY2UgZm9yIHJlZHVjaW5nIHZvbHVtZSBhcyBzb3VyY2UgbW92ZXMgZnVydGhlciBmcm9tIHRoZSBsaXN0ZW5lci5cbiAgICogICAgICAgICAgICAgICAgICAgVGhpcyBpcyBzaW1wbHkgYSB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGhhcyBhIGRpZmZlcmVudCBlZmZlY3QgZGVwZW5kaW5nIG9uIHdoaWNoIG1vZGVsXG4gICAqICAgICAgICAgICAgICAgICAgIGlzIHVzZWQgYW5kIHRoZSBzY2FsZSBvZiB5b3VyIGNvb3JkaW5hdGVzLiBHZW5lcmFsbHksIHZvbHVtZSB3aWxsIGJlIGVxdWFsIHRvIDEgYXQgdGhpcyBkaXN0YW5jZS5cbiAgICogICAgIHJvbGxvZmZGYWN0b3IgLSAoMSBieSBkZWZhdWx0KSBIb3cgcXVpY2tseSB0aGUgdm9sdW1lIHJlZHVjZXMgYXMgc291cmNlIG1vdmVzIGZyb20gbGlzdGVuZXIuIFRoaXMgaXMgc2ltcGx5IGFcbiAgICogICAgICAgICAgICAgICAgICAgICB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGNhbiBiZSBpbiB0aGUgcmFuZ2Ugb2YgYFswLCAxXWAgd2l0aCBgbGluZWFyYCBhbmQgYFswLCBcdTIyMUVdYFxuICAgKiAgICAgICAgICAgICAgICAgICAgIHdpdGggYGludmVyc2VgIGFuZCBgZXhwb25lbnRpYWxgLlxuICAgKiAgICAgcGFubmluZ01vZGVsIC0gKCdIUlRGJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIHdoaWNoIHNwYXRpYWxpemF0aW9uIGFsZ29yaXRobSBpcyB1c2VkIHRvIHBvc2l0aW9uIGF1ZGlvLlxuICAgKiAgICAgICAgICAgICAgICAgICAgIENhbiBiZSBgSFJURmAgb3IgYGVxdWFscG93ZXJgLlxuICAgKlxuICAgKiBAcmV0dXJuIHtIb3dsL09iamVjdH0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgcGFubmVyIGF0dHJpYnV0ZXMuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wYW5uZXJBdHRyID0gZnVuY3Rpb24oKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgIHZhciBvLCBpZCwgc291bmQ7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICByZXR1cm4gc2VsZi5fcGFubmVyQXR0cjtcbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdvYmplY3QnKSB7XG4gICAgICAgIG8gPSBhcmdzWzBdO1xuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdSdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIGlmICghby5wYW5uZXJBdHRyKSB7XG4gICAgICAgICAgICBvLnBhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiBvLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogby5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyR2Fpbjogby5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiBvLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICAgIG1heERpc3RhbmNlOiBvLm1heERpc3RhbmNlLFxuICAgICAgICAgICAgICByZWZEaXN0YW5jZTogby5yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcm9sbG9mZkZhY3Rvcjogby5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgICBwYW5uaW5nTW9kZWw6IG8ucGFubmluZ01vZGVsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgOiBzZWxmLl9jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSA6IHNlbGYuX2NvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluIDogc2VsZi5fY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCA6IHNlbGYuX2Rpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgOiBzZWxmLl9tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSA6IHNlbGYuX3JlZkRpc3RhbmNlLFxuICAgICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yIDogc2VsZi5fcm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA6IHNlbGYuX3Bhbm5pbmdNb2RlbFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9wYW5uZXJBdHRyIDogc2VsZi5fcGFubmVyQXR0cjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICBvID0gYXJnc1swXTtcbiAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0aGUgdmFsdWVzIG9mIHRoZSBzcGVjaWZpZWQgc291bmRzLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIC8vIE1lcmdlIHRoZSBuZXcgdmFsdWVzIGludG8gdGhlIHNvdW5kLlxuICAgICAgICB2YXIgcGEgPSBzb3VuZC5fcGFubmVyQXR0cjtcbiAgICAgICAgcGEgPSB7XG4gICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiBwYS5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IHBhLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogcGEuY29uZU91dGVyR2FpbixcbiAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6IHBhLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiBwYS5tYXhEaXN0YW5jZSxcbiAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IHBhLnJlZkRpc3RhbmNlLFxuICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogcGEucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6IHBhLnBhbm5pbmdNb2RlbFxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBpZiBvbmUgZG9lc24ndCBhbHJlYWR5IGV4aXN0LlxuICAgICAgICB2YXIgcGFubmVyID0gc291bmQuX3Bhbm5lcjtcbiAgICAgICAgaWYgKCFwYW5uZXIpIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUuXG4gICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgcGFubmVyID0gc291bmQuX3Bhbm5lclxuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYW5uZXIgdmFsdWVzIG9yIGNyZWF0ZSBhIG5ldyBwYW5uZXIgaWYgbm9uZSBleGlzdHMuXG4gICAgICAgIHBhbm5lci5jb25lSW5uZXJBbmdsZSA9IHBhLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyQW5nbGUgPSBwYS5jb25lT3V0ZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckdhaW4gPSBwYS5jb25lT3V0ZXJHYWluO1xuICAgICAgICBwYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHBhLmRpc3RhbmNlTW9kZWw7XG4gICAgICAgIHBhbm5lci5tYXhEaXN0YW5jZSA9IHBhLm1heERpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucmVmRGlzdGFuY2UgPSBwYS5yZWZEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBwYS5yb2xsb2ZmRmFjdG9yO1xuICAgICAgICBwYW5uZXIucGFubmluZ01vZGVsID0gcGEucGFubmluZ01vZGVsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIFNvdW5kIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBTb3VuZCBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSBTb3VuZCdzIGluaXQgZnVuY3Rpb24uXG4gICAgICBfc3VwZXIuY2FsbCh0aGlzKTtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH1cbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIE92ZXJyaWRlIHRoZSBTb3VuZC5yZXNldCBtZXRob2QgdG8gY2xlYW4gdXAgcHJvcGVydGllcyBmcm9tIHRoZSBzcGF0aWFsIHBsdWdpbi5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBTb3VuZCByZXNldCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLnJlc2V0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBzcGF0aWFsIHBsdWdpbiBwcm9wZXJ0aWVzIG9uIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcGFubmVyKSB7XG4gICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIHBhbm5lci5cbiAgICAgICAgc2VsZi5fcGFubmVyLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIHNlbGYuX3Bhbm5lciA9IHVuZGVmaW5lZDtcbiAgICAgICAgcGFyZW50Ll9yZWZyZXNoQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wbGV0ZSByZXNldHRpbmcgb2YgdGhlIHNvdW5kLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMpO1xuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5yZXNldCk7XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgYW5kIHNhdmUgaXQgb24gdGhlIHNvdW5kLlxuICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgU3BlY2lmaWMgc291bmQgdG8gc2V0dXAgcGFubmluZyBvbi5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHR5cGUgVHlwZSBvZiBwYW5uZXIgdG8gY3JlYXRlOiAnc3RlcmVvJyBvciAnc3BhdGlhbCcuXG4gICAqL1xuICB2YXIgc2V0dXBQYW5uZXIgPSBmdW5jdGlvbihzb3VuZCwgdHlwZSkge1xuICAgIHR5cGUgPSB0eXBlIHx8ICdzcGF0aWFsJztcblxuICAgIC8vIENyZWF0ZSB0aGUgbmV3IHBhbm5lciBub2RlLlxuICAgIGlmICh0eXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVBhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lSW5uZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJHYWluID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyR2FpbjtcbiAgICAgIHNvdW5kLl9wYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWw7XG4gICAgICBzb3VuZC5fcGFubmVyLm1heERpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIubWF4RGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJlZkRpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIucmVmRGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBzb3VuZC5fcGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW5uaW5nTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWw7XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHNvdW5kLl9wb3NbMF0sIHNvdW5kLl9wb3NbMV0sIHNvdW5kLl9wb3NbMl0pO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbihzb3VuZC5fb3JpZW50YXRpb25bMF0sIHNvdW5kLl9vcmllbnRhdGlvblsxXSwgc291bmQuX29yaWVudGF0aW9uWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fc3RlcmVvLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICB9XG5cbiAgICBzb3VuZC5fcGFubmVyLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuXG4gICAgLy8gVXBkYXRlIHRoZSBjb25uZWN0aW9ucy5cbiAgICBpZiAoIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgIHNvdW5kLl9wYXJlbnQucGF1c2Uoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgfVxuICB9O1xufSkoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgUGxheVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUGxheVNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcblxuY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGMwOTFjJyxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgcm91bmRQaXhlbHM6IGZhbHNlLFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgUGxheVNjZW5lXSxcbn07XG5cbmNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG5waGFzZXJHYW1lLmV2ZW50cy5vbmNlKFBoYXNlci5Db3JlLkV2ZW50cy5SRUFEWSwgKCkgPT4ge1xuICBjb25zdCBjYW52YXMgPSBwaGFzZXJHYW1lLmNhbnZhcztcbiAgaWYgKGNhbnZhcykge1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfVxufSk7XG5cbi8vIERldGVybWluaXN0aWMgZGVidWcvcGxheXRlc3QgaGFuZGxlXG53aW5kb3cuZ2FtZSA9IHtcbiAgc3RhdGU6IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgc2NvcmU6IDAsXG4gICAgZ2VtczogMCxcbiAgICBzdHJlYWs6IDAsXG4gICAgbmV0Q2hhcmdlOiAwLFxuICAgIHBhZENvdW50OiAwLFxuICAgIHVubG9ja2VkQ291bnQ6IDAsXG4gICAgZ2FsbGVyeU9wZW46IGZhbHNlLFxuICAgIHRhcmdldEZvcm11bGE6ICcnLFxuICAgIGxpdmVzOiAzLFxuICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gIH0sXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgY29uc3QgZHQgPSAoc2Vjb25kcyAqIDEwMDApIC8gc3RlcHM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICBwaGFzZXJHYW1lLnN0ZXAocGVyZm9ybWFuY2Uubm93KCkgKyBpICogZHQsIGR0KTtcbiAgICB9XG4gIH0sXG4gIHBhdXNlKCk6IHZvaWQge1xuICAgIHBoYXNlckdhbWUubG9vcC5zbGVlcCgpO1xuICB9LFxuICByZXN1bWUoKTogdm9pZCB7XG4gICAgcGhhc2VyR2FtZS5sb29wLndha2UoKTtcbiAgfSxcbn07XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgc291bmRNYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFNhdmVTdGF0ZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IFNhdmVTdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICBjb25zdCBsb2FkaW5nVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIsICdUVU5JTkcgQ1JZU1RBTCBMQVRUSUNFLi4uJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogJyNmZmUyOGEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubG9hZC5vbignY29tcGxldGUnLCAoKSA9PiB7XG4gICAgICBsb2FkaW5nVGV4dC5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NyeXN0YWxfZmxvb3InLCAnYXNzZXRzL2JhY2tncm91bmRzL2NyeXN0YWxfZmxvb3IucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcnlzdGFsX3BhZCcsICdhc3NldHMvc3ByaXRlcy9jcnlzdGFsX3BhZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NhdGlvbl9nZW0nLCAnYXNzZXRzL3Nwcml0ZXMvY2F0aW9uX2dlbS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FuaW9uX2dlbScsICdhc3NldHMvc3ByaXRlcy9hbmlvbl9nZW0ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtYXRjaG1ha2VyJywgJ2Fzc2V0cy9zcHJpdGVzL21hdGNobWFrZXIucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ21hdGNobWFrZXJfaWRsZScsICdhc3NldHMvc3ByaXRlcy9tYXRjaG1ha2VyX2lkbGVfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ21pbmVyYWxfZ2Vtc18xJywgJ2Fzc2V0cy9zcHJpdGVzL21pbmVyYWxfZ2Vtc180eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnbWluZXJhbF9nZW1zXzInLCAnYXNzZXRzL3Nwcml0ZXMvbWluZXJhbF9nZW1zXzJfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIEdlbmVyYXRlIGNyaXNwIGNpcmN1bGFyIGdsb3cgcGFydGljbGUgdGV4dHVyZSBvbmNlXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3BhcmtfZG90JykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0sIGZhbHNlKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSgxNiwgMTYsIDE0KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjQ1KTtcbiAgICAgIGcuZmlsbENpcmNsZSgxNiwgMTYsIDE2KTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdzcGFya19kb3QnLCAzMiwgMzIpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIHNtb290aCBob3ZlcmluZyBhbmltYXRpb24gZm9yIHRoZSBjcnlzdGFsbGluZSBtYXRjaG1ha2VyIChmcmFtZXMgMC4uMTkpXG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnbWF0Y2htYWtlcl9ob3ZlcicpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ21hdGNobWFrZXJfaG92ZXInLFxuICAgICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ21hdGNobWFrZXJfaWRsZScsIHsgc3RhcnQ6IDAsIGVuZDogMTkgfSksXG4gICAgICAgIGZyYW1lUmF0ZTogMTAsXG4gICAgICAgIHJlcGVhdDogLTEsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBIeWRyYXRlIHNhdmUgc3RhdGUgKyBmb250cyB3aXRob3V0IGJsb2NraW5nIGJvb3QgZm9yIGxvbmdcbiAgICBjb25zdCBmb250c1JlYWR5ID1cbiAgICAgIHR5cGVvZiBkb2N1bWVudCAhPT0gJ3VuZGVmaW5lZCcgJiYgZG9jdW1lbnQuZm9udHM/LnJlYWR5XG4gICAgICAgID8gUHJvbWlzZS5yYWNlKFtkb2N1bWVudC5mb250cy5yZWFkeSwgbmV3IFByb21pc2UoKHIpID0+IHNldFRpbWVvdXQociwgNDAwKSldKVxuICAgICAgICA6IFByb21pc2UucmVzb2x2ZSgpO1xuXG4gICAgUHJvbWlzZS5hbGwoW2xvYWRTYXZlU3RhdGUoKSwgZm9udHNSZWFkeV0pLnRoZW4oKFtzYXZlXSkgPT4ge1xuICAgICAgY29uc3Qgc2F2ZVN0YXRlOiBTYXZlU3RhdGUgPSBzYXZlO1xuICAgICAgdGhpcy5yZWdpc3RyeS5zZXQoJ3NhdmVTdGF0ZScsIHNhdmVTdGF0ZSk7XG4gICAgICBzb3VuZE1hbmFnZXIuaW5pdChzYXZlU3RhdGUubXV0ZWQpO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgSG93bCwgSG93bGVyIH0gZnJvbSAnaG93bGVyJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID0gJ2NsaWNrJyB8ICdwbGFjZScgfCAncmVtb3ZlJyB8ICdib25kJyB8ICdzaG9jaycgfCAndW5sb2NrJztcblxuY2xhc3MgU291bmRNYW5hZ2VyIHtcbiAgcHJpdmF0ZSBiZ206IEhvd2wgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZng6IFBhcnRpYWw8UmVjb3JkPFNmeEtleSwgSG93bD4+ID0ge307XG4gIHByaXZhdGUgaW5pdGlhbGl6ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG5cbiAgcHVibGljIGluaXQoaW5pdGlhbE11dGVkID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pbml0aWFsaXplZCkgcmV0dXJuO1xuICAgIHRoaXMuaW5pdGlhbGl6ZWQgPSB0cnVlO1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gICAgSG93bGVyLm11dGUodGhpcy5tdXRlZCk7XG5cbiAgICB0aGlzLmJnbSA9IG5ldyBIb3dsKHtcbiAgICAgIHNyYzogWydhc3NldHMvYXVkaW8vYmdtX2NyeXN0YWxfZGFuY2UubXAzJ10sXG4gICAgICBsb29wOiB0cnVlLFxuICAgICAgdm9sdW1lOiAwLjM0LFxuICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICB9KTtcblxuICAgIGNvbnN0IGZpbGVzOiBSZWNvcmQ8U2Z4S2V5LCB7IHNyYzogc3RyaW5nOyB2b2w6IG51bWJlciB9PiA9IHtcbiAgICAgIGNsaWNrOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2Jywgdm9sOiAwLjUgfSxcbiAgICAgIHBsYWNlOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfcGxhY2Uud2F2Jywgdm9sOiAwLjY1IH0sXG4gICAgICByZW1vdmU6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF9yZW1vdmUud2F2Jywgdm9sOiAwLjU1IH0sXG4gICAgICBib25kOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfYm9uZC53YXYnLCB2b2w6IDAuNzggfSxcbiAgICAgIHNob2NrOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfc2hvY2sud2F2Jywgdm9sOiAwLjY1IH0sXG4gICAgICB1bmxvY2s6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF91bmxvY2sud2F2Jywgdm9sOiAwLjc1IH0sXG4gICAgfTtcblxuICAgIGZvciAoY29uc3QgW2ssIGNmZ10gb2YgT2JqZWN0LmVudHJpZXMoZmlsZXMpIGFzIEFycmF5PFtTZnhLZXksIHsgc3JjOiBzdHJpbmc7IHZvbDogbnVtYmVyIH1dPikge1xuICAgICAgdGhpcy5zZnhba10gPSBuZXcgSG93bCh7XG4gICAgICAgIHNyYzogW2NmZy5zcmNdLFxuICAgICAgICB2b2x1bWU6IGNmZy52b2wsXG4gICAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmluaXRpYWxpemVkKSB0aGlzLmluaXQodGhpcy5tdXRlZCk7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20ucGxheWluZygpICYmICF0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChIb3dsZXIuY3R4ICYmIEhvd2xlci5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHZvaWQgSG93bGVyLmN0eC5yZXN1bWUoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cbiAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCByYXRlID0gMSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5pbml0aWFsaXplZCB8fCB0aGlzLm11dGVkKSByZXR1cm47XG4gICAgY29uc3QgaCA9IHRoaXMuc2Z4W2tleV07XG4gICAgaWYgKCFoKSByZXR1cm47XG4gICAgY29uc3QgaWQgPSBoLnBsYXkoKTtcbiAgICBpZiAocmF0ZSAhPT0gMSkge1xuICAgICAgaC5yYXRlKHJhdGUsIGlkKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlO1xuICAgIEhvd2xlci5tdXRlKG11dGUpO1xuICAgIGlmICghbXV0ZSAmJiB0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkpIHtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBzb3VuZE1hbmFnZXIgPSBuZXcgU291bmRNYW5hZ2VyKCk7XG4iLCAiaW1wb3J0IHsgU2F2ZVN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2lvbl9tYXRjaG1ha2VyX3NhdmVfdjEnO1xuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgdW5rbm93bj4oKTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZVN0YXRlID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBnZW1zOiAwLFxuICBoaWdoU2NvcmU6IDAsXG4gIHVubG9ja2VkRXhoaWJpdHM6IFtdLFxuICBzeW50aGVzaXplZEZvcm11bGFzOiBbXSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuZnVuY3Rpb24gc2FuaXRpemVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVTdGF0ZSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCB1bmxvY2tlZEV4aGliaXRzOiBbXSwgc3ludGhlc2l6ZWRGb3JtdWxhczogW10gfTtcbiAgfVxuICBjb25zdCBvYmogPSByYXcgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBnZW1zOiB0eXBlb2Ygb2JqLmdlbXMgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShvYmouZ2VtcykgJiYgb2JqLmdlbXMgPj0gMCA/IE1hdGguZmxvb3Iob2JqLmdlbXMpIDogMCxcbiAgICBoaWdoU2NvcmU6XG4gICAgICB0eXBlb2Ygb2JqLmhpZ2hTY29yZSA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai5oaWdoU2NvcmUpICYmIG9iai5oaWdoU2NvcmUgPj0gMFxuICAgICAgICA/IE1hdGguZmxvb3Iob2JqLmhpZ2hTY29yZSlcbiAgICAgICAgOiAwLFxuICAgIHVubG9ja2VkRXhoaWJpdHM6IEFycmF5LmlzQXJyYXkob2JqLnVubG9ja2VkRXhoaWJpdHMpXG4gICAgICA/IG9iai51bmxvY2tlZEV4aGliaXRzLmZpbHRlcigodik6IHYgaXMgc3RyaW5nID0+IHR5cGVvZiB2ID09PSAnc3RyaW5nJylcbiAgICAgIDogW10sXG4gICAgc3ludGhlc2l6ZWRGb3JtdWxhczogQXJyYXkuaXNBcnJheShvYmouc3ludGhlc2l6ZWRGb3JtdWxhcylcbiAgICAgID8gb2JqLnN5bnRoZXNpemVkRm9ybXVsYXMuZmlsdGVyKCh2KTogdiBpcyBzdHJpbmcgPT4gdHlwZW9mIHYgPT09ICdzdHJpbmcnKVxuICAgICAgOiBbXSxcbiAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVTdGF0ZSgpOiBQcm9taXNlPFNhdmVTdGF0ZT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0PFNhdmVTdGF0ZT4oU0FWRV9LRVksIG51bGwgYXMgdW5rbm93biBhcyBTYXZlU3RhdGUpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIHNhbml0aXplU2F2ZShsb2FkZWQpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIHNhbml0aXplU2F2ZShudWxsKTtcbiAgICB9XG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTQVZFX0tFWSk7XG4gICAgaWYgKHJhdykgcmV0dXJuIHNhbml0aXplU2F2ZShKU09OLnBhcnNlKHJhdykpO1xuICB9IGNhdGNoIHtcbiAgICBpZiAobWVtb3J5RmFsbGJhY2suaGFzKFNBVkVfS0VZKSkge1xuICAgICAgcmV0dXJuIHNhbml0aXplU2F2ZShtZW1vcnlGYWxsYmFjay5nZXQoU0FWRV9LRVkpKTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHNhbml0aXplU2F2ZShudWxsKTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RTYXZlU3RhdGUoc3RhdGU6IFNhdmVTdGF0ZSk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjbGVhbiA9IHNhbml0aXplU2F2ZShzdGF0ZSk7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgc3RvcmFnZS5zZXQoU0FWRV9LRVksIGNsZWFuKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBzdG9yYWdlIHF1b3RhIG9yIHRyYW5zaWVudCBJUEMgZmFpbHVyZXNcbiAgICB9XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgbWVtb3J5RmFsbGJhY2suc2V0KFNBVkVfS0VZLCBjbGVhbik7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNBVkVfS0VZLCBKU09OLnN0cmluZ2lmeShjbGVhbikpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBzYW5kYm94ZWQgaWZyYW1lIHdpdGhvdXQgbG9jYWxTdG9yYWdlXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0U3RhdGU6ICgpID0+IFNhdmVTdGF0ZSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIFtTQVZFX0tFWV06IHNhbml0aXplU2F2ZShnZXRTdGF0ZSgpKSxcbiAgICAgIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcbiAgfVxuICByZXR1cm4gKCkgPT4ge307XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB2aWJyYXRlTGlnaHQobXMgPSAxNCk6IHZvaWQge1xuICB0cnkge1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4obXMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyB1bnN1cHBvcnRlZFxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgc291bmRNYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgYnVpbGRPcmRlcixcbiAgYnVpbGRUcmF5Rm9yT3JkZXIsXG4gIGV2YWx1YXRlUGFkLFxuICBNSU5FUkFMX0VYSElCSVRTLFxufSBmcm9tICcuLi9kYXRhL2NoZW1pc3RyeSc7XG5pbXBvcnQgeyBwZXJzaXN0U2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCB2aWJyYXRlTGlnaHQgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBDb21wb3VuZE9yZGVyLCBJb25EZWYsIE1pbmVyYWxFeGhpYml0LCBTYXZlU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBHYWxsZXJ5TW9kYWwgfSBmcm9tICcuLi91aS9nYWxsZXJ5TW9kYWwnO1xuXG5pbnRlcmZhY2UgUGFkSW9uU2xvdCB7XG4gIGRlZjogSW9uRGVmO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNsb3RJbmRleDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgVHJheVRva2VuIHtcbiAgZGVmOiBJb25EZWY7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgaG9tZVg6IG51bWJlcjtcbiAgaG9tZVk6IG51bWJlcjtcbn1cblxuY29uc3QgTUFYX1BBRF9JT05TID0gNjtcblxuZXhwb3J0IGNsYXNzIFBsYXlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGFkITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBhZEF1cmEhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYXJjR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtYXRjaG1ha2VyITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSB3YW5kR2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBtYXRjaG1ha2VyU3BlZWNoITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gSFVEIHRleHQgJiBpbnRlcmFjdGl2ZSBidXR0b25zXG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3JkZXJUaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBvcmRlckRldGFpbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjaGFyZ2VCYWRnZUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNoYXJnZVZhbHVlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNoYXJnZUhpbnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBnYWxsZXJ5QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBnYWxsZXJ5QnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ2FsbGVyeUJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11dGVCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgYm9uZEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYm9uZEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJvbmRCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgY2xlYXJCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNsZWFyQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2xlYXJCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgc2tpcEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc2tpcEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNraXBCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgY2F0aW9uSGVhZGVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGFuaW9uSGVhZGVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEdhbWVwbGF5IHN0YXRlXG4gIHByaXZhdGUgc2F2ZVN0YXRlITogU2F2ZVN0YXRlO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIHJvdW5kSW5kZXggPSAwO1xuICBwcml2YXRlIGN1cnJlbnRPcmRlciE6IENvbXBvdW5kT3JkZXI7XG4gIHByaXZhdGUgdHJheUNhdGlvbnM6IElvbkRlZltdID0gW107XG4gIHByaXZhdGUgdHJheUFuaW9uczogSW9uRGVmW10gPSBbXTtcbiAgcHJpdmF0ZSB0cmF5VG9rZW5zOiBUcmF5VG9rZW5bXSA9IFtdO1xuICBwcml2YXRlIHBhZFNsb3RzOiBQYWRJb25TbG90W10gPSBbXTtcblxuICAvLyBEcmFnZ2luZyBzdGF0ZVxuICBwcml2YXRlIGRyYWdHaG9zdDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdnaW5nRGVmOiBJb25EZWYgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcblxuICAvLyBMYXlvdXQgbWV0cmljc1xuICBwcml2YXRlIHBhZFggPSAwO1xuICBwcml2YXRlIHBhZFkgPSAwO1xuICBwcml2YXRlIHBhZFJhZGl1cyA9IDEyMDtcbiAgcHJpdmF0ZSB0b2tlblNpemUgPSA2ODtcbiAgcHJpdmF0ZSBpc0NvbXBhY3QgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc1BvcnRyYWl0ID0gZmFsc2U7XG5cbiAgLy8gVGltZXJzICYganVpY2VcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBidXN5ID0gZmFsc2U7XG4gIHByaXZhdGUgc2hvY2tGbGFzaCA9IDA7XG4gIHByaXZhdGUgbmV1dHJhbEJlYW0gPSAwO1xuICBwcml2YXRlIGdhbGxlcnlNb2RhbCE6IEdhbGxlcnlNb2RhbDtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzcGFya0VtaXR0ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuUGFydGljbGVzLlBhcnRpY2xlRW1pdHRlcjtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1BsYXlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5yb3VuZEluZGV4ID0gMDtcbiAgICB0aGlzLnBhZFNsb3RzID0gW107XG4gICAgdGhpcy50cmF5VG9rZW5zID0gW107XG4gICAgdGhpcy5kcmFnR2hvc3QgPSBudWxsO1xuICAgIHRoaXMuZHJhZ2dpbmdEZWYgPSBudWxsO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5idXN5ID0gZmFsc2U7XG4gICAgdGhpcy5zaG9ja0ZsYXNoID0gMDtcbiAgICB0aGlzLm5ldXRyYWxCZWFtID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgZXhpc3RpbmdTYXZlID0gdGhpcy5yZWdpc3RyeS5nZXQoJ3NhdmVTdGF0ZScpIGFzIFNhdmVTdGF0ZSB8IHVuZGVmaW5lZDtcbiAgICB0aGlzLnNhdmVTdGF0ZSA9IGV4aXN0aW5nU2F2ZVxuICAgICAgPyB7XG4gICAgICAgICAgLi4uZXhpc3RpbmdTYXZlLFxuICAgICAgICAgIHVubG9ja2VkRXhoaWJpdHM6IFsuLi5leGlzdGluZ1NhdmUudW5sb2NrZWRFeGhpYml0c10sXG4gICAgICAgICAgc3ludGhlc2l6ZWRGb3JtdWxhczogWy4uLmV4aXN0aW5nU2F2ZS5zeW50aGVzaXplZEZvcm11bGFzXSxcbiAgICAgICAgfVxuICAgICAgOiB7XG4gICAgICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgICAgICBnZW1zOiAwLFxuICAgICAgICAgIGhpZ2hTY29yZTogMCxcbiAgICAgICAgICB1bmxvY2tlZEV4aGliaXRzOiBbXSxcbiAgICAgICAgICBzeW50aGVzaXplZEZvcm11bGFzOiBbXSxcbiAgICAgICAgICBtdXRlZDogZmFsc2UsXG4gICAgICAgIH07XG5cbiAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSh3IC8gMiwgaCAvIDIsICdjcnlzdGFsX2Zsb29yJykuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5odWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMucGFkQXVyYSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5wYWQgPSB0aGlzLmFkZC5pbWFnZSh3IC8gMiwgaCAvIDIsICdjcnlzdGFsX3BhZCcpLnNldERlcHRoKDQpO1xuICAgIHRoaXMuYXJjR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNSk7XG5cbiAgICAvLyBQYXJ0aWNsZSBidXJzdCBlbWl0dGVyIGZvciBnZW0gc3ludGhlc2lzICYgZWxlY3RybyBzaG9ja1xuICAgIHRoaXMuc3BhcmtFbWl0dGVyID0gdGhpcy5hZGRcbiAgICAgIC5wYXJ0aWNsZXMoMCwgMCwgJ3NwYXJrX2RvdCcsIHtcbiAgICAgICAgc3BlZWQ6IHsgbWluOiA2MCwgbWF4OiAyNjAgfSxcbiAgICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuNywgZW5kOiAwIH0sXG4gICAgICAgIGFscGhhOiB7IHN0YXJ0OiAxLCBlbmQ6IDAgfSxcbiAgICAgICAgbGlmZXNwYW46IDY1MCxcbiAgICAgICAgYmxlbmRNb2RlOiAnQUREJyxcbiAgICAgICAgZW1pdHRpbmc6IGZhbHNlLFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCgyNCk7XG5cbiAgICAvLyBDcnlzdGFsbGluZSBNYXRjaG1ha2VyIHNwcml0ZSArIHdhbmQgb3JiIGdsb3dcbiAgICB0aGlzLndhbmRHbG93ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnc3BhcmtfZG90JylcbiAgICAgIC5zZXREZXB0aCg2KVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAuc2V0VGludCgweGI1OGNmZik7XG5cbiAgICB0aGlzLm1hdGNobWFrZXIgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSgwLCAwLCAnbWF0Y2htYWtlcl9pZGxlJywgMClcbiAgICAgIC5zZXREZXB0aCg3KVxuICAgICAgLnBsYXkoJ21hdGNobWFrZXJfaG92ZXInKTtcblxuICAgIHRoaXMubWF0Y2htYWtlclNwZWVjaCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnVGFwIG9yIGRyYWcgaW9ucyEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y1ZjBmZicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzE5MTAzOGNjJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiA1IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gVG9wIEhVRCB0ZXh0c1xuICAgIHRoaXMuc2NvcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTQ09SRSAwIFx1MDBCNyBcdTAwRDcxJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmYyYmUnLFxuICAgICAgICBzdHJva2U6ICcjMTIwODI2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMub3JkZXJUaXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ09SREVSOiBTb2RpdW0gQ2hsb3JpZGUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTM4MicsXG4gICAgICAgIHN0cm9rZTogJyMxMjA4MjYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuXG4gICAgdGhpcy5vcmRlckRldGFpbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BhaXIgTmFcdTIwN0EgJiBDbFx1MjA3QiAgXHUwMEI3ICBCb251cyArMTUgXHUyNUM2Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNjOWVmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIC8vIENoYXJnZSBtZXRlciBwbGF0ZVxuICAgIHRoaXMuY2hhcmdlQmFkZ2VCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMuY2hhcmdlVmFsdWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdORVQgQ0hBUkdFOiAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE5cHgnLFxuICAgICAgICBjb2xvcjogJyNlNWRjZmYnLFxuICAgICAgICBzdHJva2U6ICcjMTAwNzIyJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMuY2hhcmdlSGludFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BsYWNlIG1ldGFsICgrKSBhbmQgbm9ubWV0YWwgKFx1MjIxMikgaW9ucyEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2M3YzBlOCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG5cbiAgICAvLyBUcmF5IHNlY3Rpb24gaGVhZGVyc1xuICAgIHRoaXMuY2F0aW9uSGVhZGVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTUVUQUwgQ0FUSU9OUyAoKyknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmYjA3YycsXG4gICAgICAgIHN0cm9rZTogJyMxMjA4MjYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuXG4gICAgdGhpcy5hbmlvbkhlYWRlclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ05PTk1FVEFMIEFOSU9OUyAoXHUyMjEyKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjN2VlYWZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzEyMDgyNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG5cbiAgICAvLyBHYWxsZXJ5IEJ1dHRvbiAoVG9wIFJpZ2h0KVxuICAgIHRoaXMuZ2FsbGVyeUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5nYWxsZXJ5QnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZ2FsbGVyeUJ0bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTI1QzYgMCAgR0FMTEVSWScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlNThmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5nYWxsZXJ5QnRuLmFkZChbdGhpcy5nYWxsZXJ5QnRuQmcsIHRoaXMuZ2FsbGVyeUJ0bkxhYmVsXSk7XG4gICAgdGhpcy5nYWxsZXJ5QnRuLnNldFNpemUoMTUwLCA0NCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuZ2FsbGVyeUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlbkdhbGxlcnkoKTtcbiAgICB9KTtcblxuICAgIC8vIE11dGUgQnV0dG9uIChUb3AgUmlnaHQpXG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLm11dGVCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tdXRlQnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgdGhpcy5zYXZlU3RhdGUubXV0ZWQgPyAnTVVURScgOiAnU0ZYJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNlNmRlZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm11dGVCdG4uYWRkKFt0aGlzLm11dGVCdG5CZywgdGhpcy5tdXRlQnRuTGFiZWxdKTtcbiAgICB0aGlzLm11dGVCdG4uc2V0U2l6ZSg1NiwgNDQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLm11dGVCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSBzb3VuZE1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zYXZlU3RhdGUubXV0ZWQgPSBtdXRlZDtcbiAgICAgIHRoaXMubXV0ZUJ0bkxhYmVsLnNldFRleHQobXV0ZWQgPyAnTVVURScgOiAnU0ZYJyk7XG4gICAgICB0aGlzLmRyYXdUb3BCdXR0b25zKCk7XG4gICAgICB2b2lkIHBlcnNpc3RTYXZlU3RhdGUodGhpcy5zYXZlU3RhdGUpO1xuICAgICAgaWYgKCFtdXRlZCkgc291bmRNYW5hZ2VyLnBsYXkoJ2NsaWNrJyk7XG4gICAgfSk7XG5cbiAgICAvLyBBY3Rpb24gQnV0dG9uczogQk9ORCwgQ0xFQVIsIFNLSVBcbiAgICB0aGlzLmJvbmRCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTQpO1xuICAgIHRoaXMuYm9uZEJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJvbmRCdG5MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQk9ORCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYm9uZEJ0bi5hZGQoW3RoaXMuYm9uZEJ0bkJnLCB0aGlzLmJvbmRCdG5MYWJlbF0pO1xuICAgIHRoaXMuYm9uZEJ0bi5zZXRTaXplKDEzNCwgNTIpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmJvbmRCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5hdHRlbXB0Qm9uZCgpKTtcblxuICAgIHRoaXMuY2xlYXJCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTQpO1xuICAgIHRoaXMuY2xlYXJCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5jbGVhckJ0bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdDTEVBUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZTBkNmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5jbGVhckJ0bi5hZGQoW3RoaXMuY2xlYXJCdG5CZywgdGhpcy5jbGVhckJ0bkxhYmVsXSk7XG4gICAgdGhpcy5jbGVhckJ0bi5zZXRTaXplKDEzNCwgNDQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmNsZWFyQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuY2xlYXJQYWQodHJ1ZSkpO1xuXG4gICAgdGhpcy5za2lwQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLnNraXBCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5za2lwQnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ05FVyBPUkRFUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjYjZlNmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5za2lwQnRuLmFkZChbdGhpcy5za2lwQnRuQmcsIHRoaXMuc2tpcEJ0bkxhYmVsXSk7XG4gICAgdGhpcy5za2lwQnRuLnNldFNpemUoMTM0LCA0NCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuc2tpcEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5idXN5KSByZXR1cm47XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xlYXJQYWQoZmFsc2UpO1xuICAgICAgdGhpcy5yb3VuZEluZGV4ICs9IDE7XG4gICAgICB0aGlzLmxvYWRSb3VuZCgpO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvYmFsIHBvaW50ZXIgaGFuZGxlcnMgZm9yIGRyYWctYW5kLWRyb3BcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIHRoaXMub25Qb2ludGVyTW92ZSwgdGhpcyk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgdGhpcy5vblBvaW50ZXJVcCwgdGhpcyk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgYWNjZXNzaWJpbGl0eVxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5hdHRlbXB0Qm9uZCgpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMuYXR0ZW1wdEJvbmQoKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tQkFDS1NQQUNFJywgKCkgPT4gdGhpcy5yZW1vdmVMYXN0SW9uKCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUMnLCAoKSA9PiB0aGlzLmNsZWFyUGFkKHRydWUpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1HJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuZ2FsbGVyeU1vZGFsLm9wZW5TdGF0ZSkgdGhpcy5nYWxsZXJ5TW9kYWwuY2xvc2UoKTtcbiAgICAgIGVsc2UgdGhpcy5vcGVuR2FsbGVyeSgpO1xuICAgIH0pO1xuXG4gICAgLy8gTWluZXJhbCBHYWxsZXJ5IE1vZGFsXG4gICAgdGhpcy5nYWxsZXJ5TW9kYWwgPSBuZXcgR2FsbGVyeU1vZGFsKHtcbiAgICAgIGdldFNhdmU6ICgpID0+IHRoaXMuc2F2ZVN0YXRlLFxuICAgICAgb25VbmxvY2s6IChleGhpYml0OiBNaW5lcmFsRXhoaWJpdCwgcGFpZENvc3Q6IG51bWJlcikgPT4ge1xuICAgICAgICB0aGlzLnNhdmVTdGF0ZS5nZW1zID0gTWF0aC5tYXgoMCwgdGhpcy5zYXZlU3RhdGUuZ2VtcyAtIHBhaWRDb3N0KTtcbiAgICAgICAgaWYgKCF0aGlzLnNhdmVTdGF0ZS51bmxvY2tlZEV4aGliaXRzLmluY2x1ZGVzKGV4aGliaXQuaWQpKSB7XG4gICAgICAgICAgdGhpcy5zYXZlU3RhdGUudW5sb2NrZWRFeGhpYml0cy5wdXNoKGV4aGliaXQuaWQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVnaXN0cnkuc2V0KCdzYXZlU3RhdGUnLCB0aGlzLnNhdmVTdGF0ZSk7XG4gICAgICAgIHZvaWQgcGVyc2lzdFNhdmVTdGF0ZSh0aGlzLnNhdmVTdGF0ZSk7XG4gICAgICAgIHRoaXMucmVmcmVzaEh1ZFRleHQoKTtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIH0sXG4gICAgICBvbkNsb3NlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgLy8gUmVnaXN0ZXIgYXV0by1zYXZlXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmVTdGF0ZSk7XG5cbiAgICAvLyBMb2FkIGZpcnN0IGNvbXBvdW5kIG9yZGVyICYgbGF5b3V0XG4gICAgdGhpcy5sb2FkUm91bmQoKTtcbiAgICB0aGlzLmxheW91dCh3LCBoKTtcblxuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgICB0aGlzLmlucHV0Lm9mZigncG9pbnRlcm1vdmUnLCB0aGlzLm9uUG9pbnRlck1vdmUsIHRoaXMpO1xuICAgICAgdGhpcy5pbnB1dC5vZmYoJ3BvaW50ZXJ1cCcsIHRoaXMub25Qb2ludGVyVXAsIHRoaXMpO1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlPy4oKTtcbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IG51bGw7XG4gICAgICB0aGlzLmdhbGxlcnlNb2RhbD8uY2xvc2UoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuR2FsbGVyeSgpOiB2b2lkIHtcbiAgICB0aGlzLmdhbGxlcnlNb2RhbC5vcGVuKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZFJvdW5kKCk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudE9yZGVyID0gYnVpbGRPcmRlcih0aGlzLnJvdW5kSW5kZXgpO1xuICAgIGNvbnN0IHRyYXkgPSBidWlsZFRyYXlGb3JPcmRlcih0aGlzLmN1cnJlbnRPcmRlcik7XG4gICAgdGhpcy50cmF5Q2F0aW9ucyA9IHRyYXkuY2F0aW9ucztcbiAgICB0aGlzLnRyYXlBbmlvbnMgPSB0cmF5LmFuaW9ucztcbiAgICB0aGlzLnJlYnVpbGRUcmF5VG9rZW5zKCk7XG4gICAgdGhpcy5yZWZyZXNoT3JkZXJCYW5uZXIoKTtcbiAgICB0aGlzLnJlZnJlc2hDaGFyZ2VVSSgpO1xuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkVHJheVRva2VucygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy50cmF5VG9rZW5zKSB7XG4gICAgICB0LmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMudHJheVRva2VucyA9IFtdO1xuXG4gICAgY29uc3QgYWxsRGVmcyA9IFsuLi50aGlzLnRyYXlDYXRpb25zLCAuLi50aGlzLnRyYXlBbmlvbnNdO1xuICAgIGZvciAoY29uc3QgZGVmIG9mIGFsbERlZnMpIHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuY3JlYXRlSW9uVG9rZW5Db250YWluZXIoZGVmLCB0aGlzLnRva2VuU2l6ZSwgdHJ1ZSk7XG4gICAgICBjb250YWluZXIuc2V0RGVwdGgoMTYpO1xuICAgICAgY29uc3QgaGl0UmFkaXVzID0gTWF0aC5tYXgoMzYsIHRoaXMudG9rZW5TaXplICogMC41Nik7XG4gICAgICBjb250YWluZXIuc2V0U2l6ZShoaXRSYWRpdXMgKiAyLCBoaXRSYWRpdXMgKiAyKTtcbiAgICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuYnVzeSB8fCB0aGlzLmdhbGxlcnlNb2RhbC5vcGVuU3RhdGUpIHJldHVybjtcbiAgICAgICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc3RhcnREcmFnZ2luZ0lvbihkZWYsIHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnRyYXlUb2tlbnMucHVzaCh7IGRlZiwgY29udGFpbmVyLCBob21lWDogMCwgaG9tZVk6IDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJb25Ub2tlbkNvbnRhaW5lcihcbiAgICBkZWY6IElvbkRlZixcbiAgICBzaXplOiBudW1iZXIsXG4gICAgc2hvd05hbWVDYXB0aW9uOiBib29sZWFuXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgZ2VtS2V5ID0gZGVmLmtpbmQgPT09ICdjYXRpb24nID8gJ2NhdGlvbl9nZW0nIDogJ2FuaW9uX2dlbSc7XG4gICAgY29uc3QgZ2VtID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgZ2VtS2V5KS5zZXREaXNwbGF5U2l6ZShzaXplLCBzaXplKTtcblxuICAgIGNvbnN0IHN5bUZvbnRTaXplID0gTWF0aC5yb3VuZChzaXplICogMC4zNCk7XG4gICAgY29uc3QgY2hnRm9udFNpemUgPSBNYXRoLnJvdW5kKHNpemUgKiAwLjIxKTtcblxuICAgIGNvbnN0IHN5bSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtc2l6ZSAqIDAuMDgsIHNpemUgKiAwLjA0LCBkZWYuc3ltYm9sLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBgJHtzeW1Gb250U2l6ZX1weGAsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMxNjA5MmMnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgY2hnID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHNpemUgKiAwLjIsIC1zaXplICogMC4xNiwgZGVmLmNoYXJnZUxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBgJHtjaGdGb250U2l6ZX1weGAsXG4gICAgICAgIGNvbG9yOiBkZWYua2luZCA9PT0gJ2NhdGlvbicgPyAnI2ZmZTg5YycgOiAnI2E4ZjlmZicsXG4gICAgICAgIHN0cm9rZTogJyMxNDA4MmEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYy5hZGQoW2dlbSwgc3ltLCBjaGddKTtcblxuICAgIGlmIChzaG93TmFtZUNhcHRpb24pIHtcbiAgICAgIGNvbnN0IGNhcHRpb24gPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCBzaXplICogMC41NCwgZGVmLm5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZTVkY2ZmJyxcbiAgICAgICAgICBzdHJva2U6ICcjMTAwNzIyJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwKTtcbiAgICAgIGNhcHRpb24uc2V0TmFtZSgnY2FwdGlvbicpO1xuICAgICAgYy5hZGQoY2FwdGlvbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0RHJhZ2dpbmdJb24oZGVmOiBJb25EZWYsIHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5kcmFnZ2luZ0RlZiA9IGRlZjtcbiAgICB0aGlzLmRyYWdTdGFydFggPSB4O1xuICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IHk7XG5cbiAgICBpZiAodGhpcy5kcmFnR2hvc3QpIHtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5kcmFnR2hvc3QgPSB0aGlzLmNyZWF0ZUlvblRva2VuQ29udGFpbmVyKGRlZiwgdGhpcy50b2tlblNpemUgKiAxLjA4LCBmYWxzZSlcbiAgICAgIC5zZXRQb3NpdGlvbih4LCB5KVxuICAgICAgLnNldERlcHRoKDMwKVxuICAgICAgLnNldEFscGhhKDAuOTUpO1xuICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbGljaycsIGRlZi5raW5kID09PSAnY2F0aW9uJyA/IDEuMDggOiAwLjk0KTtcbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyTW92ZShwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnR2hvc3QpIHJldHVybjtcbiAgICB0aGlzLmRyYWdHaG9zdC5zZXRQb3NpdGlvbihwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlclVwKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nRGVmIHx8ICF0aGlzLmRyYWdHaG9zdCkgcmV0dXJuO1xuICAgIGNvbnN0IGRlZiA9IHRoaXMuZHJhZ2dpbmdEZWY7XG4gICAgY29uc3QgZGlzdE1vdmVkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLmRyYWdTdGFydFgsIHRoaXMuZHJhZ1N0YXJ0WSwgcG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIGNvbnN0IGRpc3RUb1BhZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocG9pbnRlci54LCBwb2ludGVyLnksIHRoaXMucGFkWCwgdGhpcy5wYWRZKTtcblxuICAgIHRoaXMuZHJhZ0dob3N0LmRlc3Ryb3koKTtcbiAgICB0aGlzLmRyYWdHaG9zdCA9IG51bGw7XG4gICAgdGhpcy5kcmFnZ2luZ0RlZiA9IG51bGw7XG5cbiAgICAvLyBBY2NlcHQgZWl0aGVyIGEgcXVpY2sgdGFwL2NsaWNrICg8IDE2cHggbW92ZW1lbnQpIE9SIGRyb3BwaW5nIG5lYXIgdGhlIGNyeXN0YWwgcGFkXG4gICAgaWYgKGRpc3RNb3ZlZCA8IDE2IHx8IGRpc3RUb1BhZCA8PSB0aGlzLnBhZFJhZGl1cyAqIDEuNDUpIHtcbiAgICAgIHRoaXMuYWRkSW9uVG9QYWQoZGVmLCBwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZGRJb25Ub1BhZChkZWY6IElvbkRlZiwgc3RhcnRYOiBudW1iZXIsIHN0YXJ0WTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYnVzeSkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMucGFkU2xvdHMubGVuZ3RoID49IE1BWF9QQURfSU9OUykge1xuICAgICAgLy8gUGFkIGlzIGZ1bGwgJiB1bmJhbGFuY2VkIC0+IHRyaWdnZXIgRWxlY3RybyBTaG9jayFcbiAgICAgIHRoaXMudHJpZ2dlckVsZWN0cm9TaG9jaygnUGFkIG92ZXJsb2FkZWQhIE5ldCBjaGFyZ2Ugd2FzIG5vdCAwLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHNsb3RJbmRleCA9IHRoaXMucGFkU2xvdHMubGVuZ3RoO1xuICAgIGNvbnN0IGlvblNpemUgPSBNYXRoLm1heCg0NiwgTWF0aC5taW4oNzIsIHRoaXMucGFkUmFkaXVzICogMC41NikpO1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuY3JlYXRlSW9uVG9rZW5Db250YWluZXIoZGVmLCBpb25TaXplLCBmYWxzZSlcbiAgICAgIC5zZXRQb3NpdGlvbihzdGFydFgsIHN0YXJ0WSlcbiAgICAgIC5zZXREZXB0aCgxOClcbiAgICAgIC5zZXRTY2FsZSgwLjUpO1xuXG4gICAgY29udGFpbmVyLnNldFNpemUoaW9uU2l6ZSwgaW9uU2l6ZSkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgY29uc3Qgc2xvdE9iajogUGFkSW9uU2xvdCA9IHsgZGVmLCBjb250YWluZXIsIHNsb3RJbmRleCB9O1xuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5idXN5IHx8IHRoaXMuZ2FsbGVyeU1vZGFsLm9wZW5TdGF0ZSkgcmV0dXJuO1xuICAgICAgdGhpcy5yZW1vdmVQYWRTbG90KHNsb3RPYmopO1xuICAgIH0pO1xuXG4gICAgdGhpcy5wYWRTbG90cy5wdXNoKHNsb3RPYmopO1xuICAgIHRoaXMucmVwb3NpdGlvblBhZFNsb3RzKHRydWUpO1xuXG4gICAgc291bmRNYW5hZ2VyLnBsYXkoJ3BsYWNlJywgMC45MiArIHRoaXMucGFkU2xvdHMubGVuZ3RoICogMC4wNSk7XG4gICAgdmlicmF0ZUxpZ2h0KDEyKTtcblxuICAgIHRoaXMucmVmcmVzaENoYXJnZVVJKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVtb3ZlUGFkU2xvdCh0YXJnZXQ6IFBhZElvblNsb3QpOiB2b2lkIHtcbiAgICBjb25zdCBpZHggPSB0aGlzLnBhZFNsb3RzLmluZGV4T2YodGFyZ2V0KTtcbiAgICBpZiAoaWR4ID09PSAtMSkgcmV0dXJuO1xuICAgIHRoaXMucGFkU2xvdHMuc3BsaWNlKGlkeCwgMSk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGFyZ2V0LmNvbnRhaW5lcixcbiAgICAgIHNjYWxlOiAwLjIsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAxNDAsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0YXJnZXQuY29udGFpbmVyLmRlc3Ryb3koKSxcbiAgICB9KTtcblxuICAgIHNvdW5kTWFuYWdlci5wbGF5KCdyZW1vdmUnKTtcbiAgICB0aGlzLnJlcG9zaXRpb25QYWRTbG90cyh0cnVlKTtcbiAgICB0aGlzLnJlZnJlc2hDaGFyZ2VVSSgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbW92ZUxhc3RJb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYnVzeSB8fCB0aGlzLnBhZFNsb3RzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IGxhc3QgPSB0aGlzLnBhZFNsb3RzW3RoaXMucGFkU2xvdHMubGVuZ3RoIC0gMV07XG4gICAgdGhpcy5yZW1vdmVQYWRTbG90KGxhc3QpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclBhZChwbGF5U2Z4OiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYnVzeSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnBhZFNsb3RzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnBhZFNsb3RzKSB7XG4gICAgICBzLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMucGFkU2xvdHMgPSBbXTtcbiAgICBpZiAocGxheVNmeCkgc291bmRNYW5hZ2VyLnBsYXkoJ3JlbW92ZScpO1xuICAgIHRoaXMucmVmcmVzaENoYXJnZVVJKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVwb3NpdGlvblBhZFNsb3RzKGFuaW1hdGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjb3VudCA9IHRoaXMucGFkU2xvdHMubGVuZ3RoO1xuICAgIGNvbnN0IHJpbmdSID0gY291bnQgPD0gMSA/IDAgOiBNYXRoLm1pbih0aGlzLnBhZFJhZGl1cyAqIDAuNDgsIDM2ICsgY291bnQgKiA5KTtcblxuICAgIHRoaXMucGFkU2xvdHMuZm9yRWFjaCgoc2xvdCwgaSkgPT4ge1xuICAgICAgc2xvdC5zbG90SW5kZXggPSBpO1xuICAgICAgY29uc3QgYW5nbGUgPSBjb3VudCA9PT0gMiA/IGkgKiBNYXRoLlBJIDogLU1hdGguUEkgLyAyICsgKGkgLyBNYXRoLm1heCgxLCBjb3VudCkpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCB0eCA9IHRoaXMucGFkWCArIE1hdGguY29zKGFuZ2xlKSAqIHJpbmdSO1xuICAgICAgY29uc3QgdHkgPSB0aGlzLnBhZFkgKyBNYXRoLnNpbihhbmdsZSkgKiByaW5nUjtcblxuICAgICAgaWYgKGFuaW1hdGUpIHtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBzbG90LmNvbnRhaW5lcixcbiAgICAgICAgICB4OiB0eCxcbiAgICAgICAgICB5OiB0eSxcbiAgICAgICAgICBzY2FsZTogMSxcbiAgICAgICAgICBkdXJhdGlvbjogMjAwLFxuICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNsb3QuY29udGFpbmVyLnNldFBvc2l0aW9uKHR4LCB0eSkuc2V0U2NhbGUoMSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGF0dGVtcHRCb25kKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJ1c3kgfHwgdGhpcy5nYWxsZXJ5TW9kYWwub3BlblN0YXRlKSByZXR1cm47XG4gICAgaWYgKHRoaXMucGFkU2xvdHMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnNob3dGbG9hdGluZ0Jhbm5lcignUGxhY2UgaW9ucyBvbiB0aGUgcGFkIGZpcnN0IScsICcjZmZkNDY2Jyk7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgnY2xpY2snLCAwLjgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGV2YWxSZXMgPSBldmFsdWF0ZVBhZCh0aGlzLnBhZFNsb3RzLm1hcCgocykgPT4gcy5kZWYpKTtcbiAgICBpZiAoIWV2YWxSZXMuaXNWYWxpZE5ldXRyYWwpIHtcbiAgICAgIHRoaXMudHJpZ2dlckVsZWN0cm9TaG9jayhldmFsUmVzLnJlYXNvbik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gU1VDQ0VTU0ZVTCBORVVUUkFMIElPTklDIEJPTkQhXG4gICAgdGhpcy5idXN5ID0gdHJ1ZTtcbiAgICBzb3VuZE1hbmFnZXIucGxheSgnYm9uZCcpO1xuICAgIHZpYnJhdGVMaWdodCgyOCk7XG5cbiAgICBjb25zdCBpc09yZGVyTWF0Y2ggPSBldmFsUmVzLmZvcm11bGFQbGFpbiA9PT0gdGhpcy5jdXJyZW50T3JkZXIuZm9ybXVsYVBsYWluO1xuICAgIGNvbnN0IG1pbmVyYWxNYXRjaCA9IE1JTkVSQUxfRVhISUJJVFMuZmluZCgobSkgPT4gbS5mb3JtdWxhUGxhaW4gPT09IGV2YWxSZXMuZm9ybXVsYVBsYWluKTtcbiAgICBjb25zdCBpc05ld0Zvcm11bGEgPSAhdGhpcy5zYXZlU3RhdGUuc3ludGhlc2l6ZWRGb3JtdWxhcy5pbmNsdWRlcyhldmFsUmVzLmZvcm11bGFQbGFpbik7XG4gICAgaWYgKGlzTmV3Rm9ybXVsYSkge1xuICAgICAgdGhpcy5zYXZlU3RhdGUuc3ludGhlc2l6ZWRGb3JtdWxhcy5wdXNoKGV2YWxSZXMuZm9ybXVsYVBsYWluKTtcbiAgICB9XG5cbiAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgIGNvbnN0IGJhc2VQb2ludHMgPSA1MCArIChldmFsUmVzLmNhdGlvbkNvdW50ICsgZXZhbFJlcy5hbmlvbkNvdW50KSAqIDE1O1xuICAgIGNvbnN0IHN0cmVha0JvbnVzID0gTWF0aC5taW4odGhpcy5zdHJlYWssIDUpO1xuICAgIGNvbnN0IGdhaW5lZFNjb3JlID0gYmFzZVBvaW50cyAqIHN0cmVha0JvbnVzICsgKGlzT3JkZXJNYXRjaCA/IDEwMCA6IDApO1xuICAgIGNvbnN0IGJhc2VHZW1zID0gMTAgKyAoZXZhbFJlcy5jYXRpb25Db3VudCArIGV2YWxSZXMuYW5pb25Db3VudCkgKiAzO1xuICAgIGNvbnN0IGdhaW5lZEdlbXMgPSBiYXNlR2VtcyArIChpc09yZGVyTWF0Y2ggPyB0aGlzLmN1cnJlbnRPcmRlci5ib251c0dlbXMgOiAwKSArIChpc05ld0Zvcm11bGEgPyA1IDogMCk7XG5cbiAgICB0aGlzLnNjb3JlICs9IGdhaW5lZFNjb3JlO1xuICAgIHRoaXMuc2F2ZVN0YXRlLmdlbXMgKz0gZ2FpbmVkR2VtcztcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuc2F2ZVN0YXRlLmhpZ2hTY29yZSkge1xuICAgICAgdGhpcy5zYXZlU3RhdGUuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB9XG4gICAgdGhpcy5yZWdpc3RyeS5zZXQoJ3NhdmVTdGF0ZScsIHRoaXMuc2F2ZVN0YXRlKTtcbiAgICB2b2lkIHBlcnNpc3RTYXZlU3RhdGUodGhpcy5zYXZlU3RhdGUpO1xuXG4gICAgLy8gU3dpcmwgYWxsIHBhZCBpb25zIGludG8gdGhlIGNlbnRlciBhbmQgYnVyc3QgaW50byBjcnlzdGFsIHBhcnRpY2xlcyFcbiAgICBjb25zdCBzbG90c1RvQ2xlYXIgPSBbLi4udGhpcy5wYWRTbG90c107XG4gICAgZm9yIChjb25zdCBzIG9mIHNsb3RzVG9DbGVhcikge1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcy5jb250YWluZXIsXG4gICAgICAgIHg6IHRoaXMucGFkWCxcbiAgICAgICAgeTogdGhpcy5wYWRZLFxuICAgICAgICBzY2FsZTogMC4yNSxcbiAgICAgICAgYW5nbGU6IDE4MCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiAzNjAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW4nLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBzLmNvbnRhaW5lci5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy5wYWRTbG90cyA9IFtdO1xuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDI2MCwgKCkgPT4ge1xuICAgICAgdGhpcy5zcGFya0VtaXR0ZXIuc2V0UGFydGljbGVUaW50KFsweGZmZTU4ZiwgMHg3ZGZmY2UsIDB4N2VlYWZmLCAweGZmOWVmNV0pO1xuICAgICAgdGhpcy5zcGFya0VtaXR0ZXIuZXhwbG9kZSgzNiwgdGhpcy5wYWRYLCB0aGlzLnBhZFkpO1xuXG4gICAgICBjb25zdCBzdWJ0aXRsZSA9IGlzT3JkZXJNYXRjaFxuICAgICAgICA/IGBPUkRFUiBDT01QTEVURSEgICske2dhaW5lZEdlbXN9IFx1MjVDNmBcbiAgICAgICAgOiBgKyR7Z2FpbmVkR2Vtc30gXHUyNUM2ICAke2V2YWxSZXMuc2ltcGxpZmllZCA/ICcoU2ltcGxpZmllZCByYXRpbyEpJyA6ICcnfWA7XG4gICAgICB0aGlzLnNob3dGbG9hdGluZ0Jhbm5lcihgJHtldmFsUmVzLmZvcm11bGFEaXNwbGF5fSAgJHtldmFsUmVzLmNvbXBvdW5kTmFtZX1cXG4ke3N1YnRpdGxlfWAsICcjN2RmZmNlJyk7XG5cbiAgICAgIGlmIChtaW5lcmFsTWF0Y2ggJiYgIXRoaXMuc2F2ZVN0YXRlLnVubG9ja2VkRXhoaWJpdHMuaW5jbHVkZXMobWluZXJhbE1hdGNoLmlkKSkge1xuICAgICAgICB0aGlzLm1hdGNobWFrZXJTcGVlY2guc2V0VGV4dChgXHUyNjA1ICR7bWluZXJhbE1hdGNoLm1pbmVyYWxOYW1lfSA1MCUgb2ZmIGluIEdhbGxlcnkhYCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLm1hdGNobWFrZXJTcGVlY2guc2V0VGV4dChgU3BhcmtsaW5nICR7ZXZhbFJlcy5mb3JtdWxhRGlzcGxheX0hYCk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMucmVmcmVzaEh1ZFRleHQoKTtcbiAgICAgIHRoaXMucmVmcmVzaENoYXJnZVVJKCk7XG4gICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDkyMCwgKCkgPT4ge1xuICAgICAgdGhpcy5idXN5ID0gZmFsc2U7XG4gICAgICBpZiAoaXNPcmRlck1hdGNoKSB7XG4gICAgICAgIHRoaXMucm91bmRJbmRleCArPSAxO1xuICAgICAgICB0aGlzLmxvYWRSb3VuZCgpO1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckVsZWN0cm9TaG9jayhyZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYnVzeSA9IHRydWU7XG4gICAgdGhpcy5zaG9ja0ZsYXNoID0gMC40NTtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmUgLSAxMCk7XG5cbiAgICBzb3VuZE1hbmFnZXIucGxheSgnc2hvY2snKTtcbiAgICB2aWJyYXRlTGlnaHQoNDApO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIwMCwgMC4wMDkpO1xuXG4gICAgdGhpcy5zcGFya0VtaXR0ZXIuc2V0UGFydGljbGVUaW50KFsweGZmNWM4YSwgMHhmZmIzNDcsIDB4ZDk2NmZmXSk7XG4gICAgdGhpcy5zcGFya0VtaXR0ZXIuZXhwbG9kZSgyNCwgdGhpcy5wYWRYLCB0aGlzLnBhZFkpO1xuXG4gICAgLy8gUmVwZWwgYWxsIGlvbnMgb3V0d2FyZCBvZmYgdGhlIHBhZCFcbiAgICBjb25zdCBzbG90cyA9IFsuLi50aGlzLnBhZFNsb3RzXTtcbiAgICB0aGlzLnBhZFNsb3RzID0gW107XG4gICAgZm9yIChjb25zdCBzIG9mIHNsb3RzKSB7XG4gICAgICBjb25zdCBhbmcgPSBQaGFzZXIuTWF0aC5BbmdsZS5CZXR3ZWVuKHRoaXMucGFkWCwgdGhpcy5wYWRZLCBzLmNvbnRhaW5lci54LCBzLmNvbnRhaW5lci55KSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHMuY29udGFpbmVyLFxuICAgICAgICB4OiBzLmNvbnRhaW5lci54ICsgTWF0aC5jb3MoYW5nKSAqIDE0MCxcbiAgICAgICAgeTogcy5jb250YWluZXIueSArIE1hdGguc2luKGFuZykgKiAxNDAsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogMC4zLFxuICAgICAgICBkdXJhdGlvbjogMzIwLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcy5jb250YWluZXIuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5zaG93RmxvYXRpbmdCYW5uZXIoYFx1MjZBMSBFTEVDVFJPIFNIT0NLISAoXHUyMjEyMTApXFxuJHtyZWFzb259YCwgJyNmZjg1YTInKTtcbiAgICB0aGlzLm1hdGNobWFrZXJTcGVlY2guc2V0VGV4dCgnWnp6YXAhIEJhbGFuY2UgdG8gMCEnKTtcbiAgICB0aGlzLnJlZnJlc2hIdWRUZXh0KCk7XG4gICAgdGhpcy5yZWZyZXNoQ2hhcmdlVUkoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDQ2MCwgKCkgPT4ge1xuICAgICAgdGhpcy5idXN5ID0gZmFsc2U7XG4gICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RmxvYXRpbmdCYW5uZXIobWVzc2FnZTogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRoaXMucGFkWCwgdGhpcy5wYWRZIC0gdGhpcy5wYWRSYWRpdXMgKiAwLjIsIG1lc3NhZ2UsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IHRoaXMuaXNDb21wYWN0ID8gJzE4cHgnIDogJzI0cHgnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBzdHJva2U6ICcjMTIwNzI2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDI4KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0eHQsXG4gICAgICB5OiB0eHQueSAtIDU0LFxuICAgICAgYWxwaGE6IHsgZnJvbTogMSwgdG86IDAgfSxcbiAgICAgIGR1cmF0aW9uOiAxMjUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdHh0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaE9yZGVyQmFubmVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGMgPSB0aGlzLmN1cnJlbnRPcmRlci5jYXRpb25JZDtcbiAgICBjb25zdCBhID0gdGhpcy5jdXJyZW50T3JkZXIuYW5pb25JZDtcbiAgICBjb25zdCBjSW9uID0gdGhpcy50cmF5Q2F0aW9ucy5maW5kKCh4KSA9PiB4LmlkID09PSBjKTtcbiAgICBjb25zdCBhSW9uID0gdGhpcy50cmF5QW5pb25zLmZpbmQoKHgpID0+IHguaWQgPT09IGEpO1xuICAgIGNvbnN0IG1pbmVyYWwgPSB0aGlzLmN1cnJlbnRPcmRlci5taW5lcmFsSWRcbiAgICAgID8gTUlORVJBTF9FWEhJQklUUy5maW5kKChtKSA9PiBtLmlkID09PSB0aGlzLmN1cnJlbnRPcmRlci5taW5lcmFsSWQpXG4gICAgICA6IHVuZGVmaW5lZDtcblxuICAgIGNvbnN0IHRhZyA9IG1pbmVyYWwgPyBgIFx1MDBCNyBcdTI2MDUgJHttaW5lcmFsLm1pbmVyYWxOYW1lfWAgOiAnJztcbiAgICB0aGlzLm9yZGVyVGl0bGVUZXh0LnNldFRleHQoYE9SREVSOiAke3RoaXMuY3VycmVudE9yZGVyLmNvbXBvdW5kTmFtZX0ke3RhZ31gKTtcbiAgICB0aGlzLm9yZGVyRGV0YWlsVGV4dC5zZXRUZXh0KFxuICAgICAgYFBhaXIgJHtjSW9uPy5zeW1ib2wgPz8gY30ke2NJb24/LmNoYXJnZUxhYmVsID8/ICcrJ30gJiAke2FJb24/LnN5bWJvbCA/PyBhfSR7YUlvbj8uY2hhcmdlTGFiZWwgPz8gJ1x1MjIxMid9ICBcdTAwQjcgIEJvbnVzICske3RoaXMuY3VycmVudE9yZGVyLmJvbnVzR2Vtc30gXHUyNUM2YFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hIdWRUZXh0KCk6IHZvaWQge1xuICAgIGNvbnN0IG11bHQgPSBNYXRoLm1pbihNYXRoLm1heCgxLCB0aGlzLnN0cmVhayArIDEpLCA1KTtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9IFx1MDBCNyBcdTAwRDcke211bHR9YCk7XG4gICAgY29uc3QgdW5sb2NrZWRDb3VudCA9IHRoaXMuc2F2ZVN0YXRlLnVubG9ja2VkRXhoaWJpdHMubGVuZ3RoO1xuICAgIHRoaXMuZ2FsbGVyeUJ0bkxhYmVsLnNldFRleHQoYFx1MjVDNiAke3RoaXMuc2F2ZVN0YXRlLmdlbXN9ICBHQUxMRVJZICR7dW5sb2NrZWRDb3VudH0vJHtNSU5FUkFMX0VYSElCSVRTLmxlbmd0aH1gKTtcbiAgICB0aGlzLmRyYXdUb3BCdXR0b25zKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hDaGFyZ2VVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBldmFsUmVzID0gZXZhbHVhdGVQYWQodGhpcy5wYWRTbG90cy5tYXAoKHMpID0+IHMuZGVmKSk7XG4gICAgY29uc3QgY2hhcmdlU3RyID1cbiAgICAgIGV2YWxSZXMubmV0Q2hhcmdlID4gMCA/IGArJHtldmFsUmVzLm5ldENoYXJnZX1gIDogZXZhbFJlcy5uZXRDaGFyZ2UgPCAwID8gYFx1MjIxMiR7TWF0aC5hYnMoZXZhbFJlcy5uZXRDaGFyZ2UpfWAgOiAnMCc7XG5cbiAgICBpZiAodGhpcy5wYWRTbG90cy5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuY2hhcmdlVmFsdWVUZXh0LnNldFRleHQoJ05FVCBDSEFSR0U6IDAnKS5zZXRDb2xvcignI2Q5ZDBmZicpO1xuICAgICAgdGhpcy5jaGFyZ2VIaW50VGV4dC5zZXRUZXh0KCdUYXAgb3IgZHJhZyBjYXRpb25zICgrKSBhbmQgYW5pb25zIChcdTIyMTIpIG9udG8gdGhlIHBhZCcpLnNldENvbG9yKCcjYzJiOGU4Jyk7XG4gICAgICB0aGlzLndhbmRHbG93LnNldFRpbnQoMHhiNThjZmYpO1xuICAgICAgdGhpcy5tYXRjaG1ha2VyU3BlZWNoLnNldFRleHQoJ1JlYWR5IHRvIGJvbmQhJyk7XG4gICAgfSBlbHNlIGlmIChldmFsUmVzLmlzVmFsaWROZXV0cmFsKSB7XG4gICAgICB0aGlzLmNoYXJnZVZhbHVlVGV4dC5zZXRUZXh0KGBORVQgQ0hBUkdFOiAwIFx1MjcxMyAgKCR7ZXZhbFJlcy5mb3JtdWxhRGlzcGxheX0pYCkuc2V0Q29sb3IoJyM3ZGZmY2UnKTtcbiAgICAgIHRoaXMuY2hhcmdlSGludFRleHQuc2V0VGV4dChgJHtldmFsUmVzLmNvbXBvdW5kTmFtZX0gXHUyMDE0IFByZXNzIEJPTkQhYCkuc2V0Q29sb3IoJyNhOGZmZTAnKTtcbiAgICAgIHRoaXMud2FuZEdsb3cuc2V0VGludCgweDYzZmZiZCk7XG4gICAgICB0aGlzLm1hdGNobWFrZXJTcGVlY2guc2V0VGV4dChgUGVyZmVjdCAwISBCb25kICR7ZXZhbFJlcy5mb3JtdWxhRGlzcGxheX0hYCk7XG4gICAgfSBlbHNlIGlmIChldmFsUmVzLm5ldENoYXJnZSA+IDApIHtcbiAgICAgIHRoaXMuY2hhcmdlVmFsdWVUZXh0LnNldFRleHQoYE5FVCBDSEFSR0U6ICR7Y2hhcmdlU3RyfWApLnNldENvbG9yKCcjZmY5ZDc2Jyk7XG4gICAgICB0aGlzLmNoYXJnZUhpbnRUZXh0LnNldFRleHQoZXZhbFJlcy5yZWFzb24pLnNldENvbG9yKCcjZmZkNGI4Jyk7XG4gICAgICB0aGlzLndhbmRHbG93LnNldFRpbnQoMHhmZjdiNTQpO1xuICAgICAgdGhpcy5tYXRjaG1ha2VyU3BlZWNoLnNldFRleHQoYFRvbyBwb3NpdGl2ZSAoJHtjaGFyZ2VTdHJ9KSFgKTtcbiAgICB9IGVsc2UgaWYgKGV2YWxSZXMubmV0Q2hhcmdlIDwgMCkge1xuICAgICAgdGhpcy5jaGFyZ2VWYWx1ZVRleHQuc2V0VGV4dChgTkVUIENIQVJHRTogJHtjaGFyZ2VTdHJ9YCkuc2V0Q29sb3IoJyM3ZWU4ZmYnKTtcbiAgICAgIHRoaXMuY2hhcmdlSGludFRleHQuc2V0VGV4dChldmFsUmVzLnJlYXNvbikuc2V0Q29sb3IoJyNiZmVmZmYnKTtcbiAgICAgIHRoaXMud2FuZEdsb3cuc2V0VGludCgweDRkZDBlMSk7XG4gICAgICB0aGlzLm1hdGNobWFrZXJTcGVlY2guc2V0VGV4dChgVG9vIG5lZ2F0aXZlICgke2NoYXJnZVN0cn0pIWApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNoYXJnZVZhbHVlVGV4dC5zZXRUZXh0KCdORVQgQ0hBUkdFOiAwJykuc2V0Q29sb3IoJyNmZmQ0NjYnKTtcbiAgICAgIHRoaXMuY2hhcmdlSGludFRleHQuc2V0VGV4dChldmFsUmVzLnJlYXNvbikuc2V0Q29sb3IoJyNmZmU3YTgnKTtcbiAgICAgIHRoaXMud2FuZEdsb3cuc2V0VGludCgweGZmYzgzZCk7XG4gICAgICB0aGlzLm1hdGNobWFrZXJTcGVlY2guc2V0VGV4dCgnT25lIG1ldGFsICsgb25lIG5vbm1ldGFsIScpO1xuICAgIH1cblxuICAgIHRoaXMuZHJhd0FjdGlvbkJ1dHRvbnMoZXZhbFJlcy5pc1ZhbGlkTmV1dHJhbCwgdGhpcy5wYWRTbG90cy5sZW5ndGggPiAwKTtcbiAgICB0aGlzLmRyYXdDaGFyZ2VQbGF0ZShldmFsUmVzLmlzVmFsaWROZXV0cmFsLCBldmFsUmVzLm5ldENoYXJnZSwgdGhpcy5wYWRTbG90cy5sZW5ndGggPiAwKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RvcEJ1dHRvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgY2FuQWZmb3JkQW55ID0gTUlORVJBTF9FWEhJQklUUy5zb21lKChleCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2F2ZVN0YXRlLnVubG9ja2VkRXhoaWJpdHMuaW5jbHVkZXMoZXguaWQpKSByZXR1cm4gZmFsc2U7XG4gICAgICBjb25zdCBzeW4gPSB0aGlzLnNhdmVTdGF0ZS5zeW50aGVzaXplZEZvcm11bGFzLmluY2x1ZGVzKGV4LmZvcm11bGFQbGFpbik7XG4gICAgICBjb25zdCBjb3N0ID0gc3luID8gTWF0aC5jZWlsKGV4LmNvc3QgKiAwLjUpIDogZXguY29zdDtcbiAgICAgIHJldHVybiB0aGlzLnNhdmVTdGF0ZS5nZW1zID49IGNvc3Q7XG4gICAgfSk7XG5cbiAgICBjb25zdCBndyA9IHRoaXMuaXNDb21wYWN0ID8gMTU0IDogMTg4O1xuICAgIGNvbnN0IGdoID0gNDI7XG4gICAgdGhpcy5nYWxsZXJ5QnRuLnNldFNpemUoZ3csIGdoKTtcbiAgICB0aGlzLmdhbGxlcnlCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMuZ2FsbGVyeUJ0bkJnLmZpbGxTdHlsZShjYW5BZmZvcmRBbnkgPyAweDQ1MmI4NSA6IDB4MjQxNzRhLCAwLjk0KTtcbiAgICB0aGlzLmdhbGxlcnlCdG5CZy5maWxsUm91bmRlZFJlY3QoLWd3IC8gMiwgLWdoIC8gMiwgZ3csIGdoLCAxMik7XG4gICAgdGhpcy5nYWxsZXJ5QnRuQmcubGluZVN0eWxlKDIsIGNhbkFmZm9yZEFueSA/IDB4ZmZkNDY2IDogMHg5Yjc0ZmYsIDEpO1xuICAgIHRoaXMuZ2FsbGVyeUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1ndyAvIDIsIC1naCAvIDIsIGd3LCBnaCwgMTIpO1xuXG4gICAgY29uc3QgbXcgPSA1NDtcbiAgICBjb25zdCBtaCA9IDQyO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRTaXplKG13LCBtaCk7XG4gICAgdGhpcy5tdXRlQnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsU3R5bGUoMHgyMTE2NDQsIDAuOTIpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtbXcgLyAyLCAtbWggLyAyLCBtdywgbWgsIDEyKTtcbiAgICB0aGlzLm11dGVCdG5CZy5saW5lU3R5bGUoMS41LCAweDhmNmRlOCwgMC45KTtcbiAgICB0aGlzLm11dGVCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtbXcgLyAyLCAtbWggLyAyLCBtdywgbWgsIDEyKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0FjdGlvbkJ1dHRvbnMoaXNSZWFkeU5ldXRyYWw6IGJvb2xlYW4sIGhhc0lvbnM6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBidyA9IHRoaXMuaXNDb21wYWN0ID8gMTEyIDogMTM4O1xuICAgIGNvbnN0IGJoID0gdGhpcy5pc0NvbXBhY3QgPyA0NiA6IDUyO1xuICAgIGNvbnN0IHNoID0gdGhpcy5pc0NvbXBhY3QgPyAzOCA6IDQ0O1xuXG4gICAgdGhpcy5ib25kQnRuLnNldFNpemUoYncsIGJoKTtcbiAgICB0aGlzLmJvbmRCdG5CZy5jbGVhcigpO1xuICAgIGlmIChpc1JlYWR5TmV1dHJhbCkge1xuICAgICAgdGhpcy5ib25kQnRuQmcuZmlsbFN0eWxlKDB4MjhjOThlLCAxKTtcbiAgICAgIHRoaXMuYm9uZEJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDE0KTtcbiAgICAgIHRoaXMuYm9uZEJ0bkJnLmxpbmVTdHlsZSgzLCAweGI4ZmZkZiwgMSk7XG4gICAgICB0aGlzLmJvbmRCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDE0KTtcbiAgICAgIHRoaXMuYm9uZEJ0bkxhYmVsLnNldFRleHQoJ0JPTkQhJykuc2V0Q29sb3IoJyMwNzI2MWEnKTtcbiAgICB9IGVsc2UgaWYgKGhhc0lvbnMpIHtcbiAgICAgIHRoaXMuYm9uZEJ0bkJnLmZpbGxTdHlsZSgweDRiMmE3YSwgMC45NSk7XG4gICAgICB0aGlzLmJvbmRCdG5CZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxNCk7XG4gICAgICB0aGlzLmJvbmRCdG5CZy5saW5lU3R5bGUoMiwgMHhjNzhjZmYsIDAuOSk7XG4gICAgICB0aGlzLmJvbmRCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDE0KTtcbiAgICAgIHRoaXMuYm9uZEJ0bkxhYmVsLnNldFRleHQoJ0JPTkQnKS5zZXRDb2xvcignI2YwZTVmZicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJvbmRCdG5CZy5maWxsU3R5bGUoMHgyNDE5NDIsIDAuODUpO1xuICAgICAgdGhpcy5ib25kQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTQpO1xuICAgICAgdGhpcy5ib25kQnRuQmcubGluZVN0eWxlKDEuNSwgMHg2YjU2OWUsIDAuNyk7XG4gICAgICB0aGlzLmJvbmRCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDE0KTtcbiAgICAgIHRoaXMuYm9uZEJ0bkxhYmVsLnNldFRleHQoJ0JPTkQnKS5zZXRDb2xvcignIzkxODRiOCcpO1xuICAgIH1cblxuICAgIHRoaXMuY2xlYXJCdG4uc2V0U2l6ZShidywgc2gpO1xuICAgIHRoaXMuY2xlYXJCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMuY2xlYXJCdG5CZy5maWxsU3R5bGUoMHgyNDE3NDgsIDAuOTIpO1xuICAgIHRoaXMuY2xlYXJCdG5CZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLXNoIC8gMiwgYncsIHNoLCAxMik7XG4gICAgdGhpcy5jbGVhckJ0bkJnLmxpbmVTdHlsZSgxLjUsIDB4OWI3NGZmLCAwLjg1KTtcbiAgICB0aGlzLmNsZWFyQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ3IC8gMiwgLXNoIC8gMiwgYncsIHNoLCAxMik7XG5cbiAgICB0aGlzLnNraXBCdG4uc2V0U2l6ZShidywgc2gpO1xuICAgIHRoaXMuc2tpcEJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5za2lwQnRuQmcuZmlsbFN0eWxlKDB4MWIxYTQ2LCAwLjkyKTtcbiAgICB0aGlzLnNraXBCdG5CZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLXNoIC8gMiwgYncsIHNoLCAxMik7XG4gICAgdGhpcy5za2lwQnRuQmcubGluZVN0eWxlKDEuNSwgMHg2NmM0ZmYsIDAuODUpO1xuICAgIHRoaXMuc2tpcEJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1zaCAvIDIsIGJ3LCBzaCwgMTIpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2hhcmdlUGxhdGUoaXNOZXV0cmFsOiBib29sZWFuLCBuZXRDaGFyZ2U6IG51bWJlciwgaGFzSW9uczogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmNoYXJnZUJhZGdlQmc7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHBsYXRlVyA9IE1hdGgubWluKHRoaXMuc2NhbGUud2lkdGggLSAyOCwgdGhpcy5pc0NvbXBhY3QgPyAzNDAgOiA0MTApO1xuICAgIGNvbnN0IHBsYXRlSCA9IHRoaXMuaXNDb21wYWN0ID8gNDYgOiA1NDtcbiAgICBjb25zdCBjeCA9IHRoaXMuY2hhcmdlVmFsdWVUZXh0Lng7XG4gICAgY29uc3QgY3kgPSB0aGlzLmNoYXJnZVZhbHVlVGV4dC55ICsgKHRoaXMuaXNDb21wYWN0ID8gOCA6IDExKTtcblxuICAgIGNvbnN0IGJvcmRlckNvbG9yID0gIWhhc0lvbnNcbiAgICAgID8gMHg3YzVmZDFcbiAgICAgIDogaXNOZXV0cmFsXG4gICAgICA/IDB4NGRmMmIyXG4gICAgICA6IG5ldENoYXJnZSA+IDBcbiAgICAgID8gMHhmZjhhNWNcbiAgICAgIDogMHg0ZGQwZTE7XG5cbiAgICBnLmZpbGxTdHlsZSgweDEzMGMyZSwgMC45KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIHBsYXRlVyAvIDIsIGN5IC0gcGxhdGVIIC8gMiwgcGxhdGVXLCBwbGF0ZUgsIDE0KTtcbiAgICBnLmxpbmVTdHlsZSgyLCBib3JkZXJDb2xvciwgMC45NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIHBsYXRlVyAvIDIsIGN5IC0gcGxhdGVIIC8gMiwgcGxhdGVXLCBwbGF0ZUgsIDE0KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5pc0NvbXBhY3QgPSBoIDwgNTAwIHx8IHcgPCA3MDA7XG4gICAgdGhpcy5pc1BvcnRyYWl0ID0gaCA+IHcgKiAxLjA1O1xuXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gVG9wIGJhciBnZW9tZXRyeSAobGVhdmUgc2FmZSByb29tIGF0IHRvcC1sZWZ0IG9uIHBob25lIHZpZXdwb3J0cylcbiAgICBjb25zdCBsZWZ0U2FmZSA9IHcgPCA5MDAgJiYgaCA8IDUwMCA/IDU2IDogMTY7XG4gICAgY29uc3QgdG9wWSA9IHRoaXMuaXNDb21wYWN0ID8gMjYgOiAzNDtcblxuICAgIHRoaXMuc2NvcmVUZXh0LnNldEZvbnRTaXplKHRoaXMuaXNDb21wYWN0ID8gMTMgOiAxNikuc2V0UG9zaXRpb24obGVmdFNhZmUgKyAxMCwgdG9wWSk7XG5cbiAgICBjb25zdCBtdXRlVyA9IDU0O1xuICAgIGNvbnN0IGdhbFcgPSB0aGlzLmlzQ29tcGFjdCA/IDE1NCA6IDE4ODtcbiAgICB0aGlzLm11dGVCdG4uc2V0UG9zaXRpb24odyAtIDE0IC0gbXV0ZVcgLyAyLCB0b3BZKTtcbiAgICB0aGlzLmdhbGxlcnlCdG4uc2V0UG9zaXRpb24odGhpcy5tdXRlQnRuLnggLSBtdXRlVyAvIDIgLSA4IC0gZ2FsVyAvIDIsIHRvcFkpO1xuICAgIHRoaXMuZ2FsbGVyeUJ0bkxhYmVsLnNldEZvbnRTaXplKHRoaXMuaXNDb21wYWN0ID8gMTIgOiAxNCk7XG5cbiAgICAvLyBPcmRlciBiYW5uZXI6IGNlbnRlcmVkIGluIHRvcCBiYXIgd2hlbiB3aWRlIGVub3VnaCAoZGVza3RvcCAmIGxhbmRzY2FwZSBwaG9uZSksIHN0YWNrZWQgYmVsb3cgb24gbmFycm93IHNjcmVlbnNcbiAgICBjb25zdCBvcmRlckluVG9wQmFyID0gdyA+PSA3NDA7XG4gICAgY29uc3Qgb3JkZXJZID0gb3JkZXJJblRvcEJhciA/IHRvcFkgKyAyIDogdG9wWSArIDQ2O1xuICAgIGNvbnN0IG9yZGVyWCA9IG9yZGVySW5Ub3BCYXIgPyAobGVmdFNhZmUgKyAxNDUgKyAodGhpcy5nYWxsZXJ5QnRuLnggLSBnYWxXIC8gMikpIC8gMiA6IHcgLyAyO1xuICAgIHRoaXMub3JkZXJUaXRsZVRleHQuc2V0Rm9udFNpemUodGhpcy5pc0NvbXBhY3QgPyAxNCA6IDE4KS5zZXRQb3NpdGlvbihvcmRlclgsIG9yZGVyWSAtIDkpO1xuICAgIHRoaXMub3JkZXJEZXRhaWxUZXh0LnNldEZvbnRTaXplKHRoaXMuaXNDb21wYWN0ID8gMTEgOiAxMykuc2V0UG9zaXRpb24ob3JkZXJYLCBvcmRlclkgKyAxMCk7XG5cbiAgICAvLyBCb3R0b20gdHJheSByZWdpb25cbiAgICBjb25zdCB0cmF5SCA9IHRoaXMuaXNDb21wYWN0ID8gOTIgOiAxMjY7XG4gICAgY29uc3QgdHJheVRvcCA9IGggLSB0cmF5SDtcblxuICAgIC8vIENlbnRlciBhcmVuYSByZWdpb25cbiAgICBjb25zdCBhcmVuYVRvcCA9IG9yZGVyWSArICh0aGlzLmlzQ29tcGFjdCA/IDI2IDogMzIpO1xuICAgIGNvbnN0IGNoYXJnZUFyZWFIID0gdGhpcy5pc0NvbXBhY3QgPyA1MCA6IDY2O1xuICAgIGNvbnN0IGFyZW5hQm90dG9tID0gdHJheVRvcCAtIGNoYXJnZUFyZWFIO1xuICAgIGNvbnN0IGFyZW5hSCA9IE1hdGgubWF4KDEyMCwgYXJlbmFCb3R0b20gLSBhcmVuYVRvcCk7XG5cbiAgICB0aGlzLnBhZFggPSB3IC8gMjtcbiAgICB0aGlzLnBhZFkgPSBhcmVuYVRvcCArIGFyZW5hSCAqIDAuNTtcbiAgICBjb25zdCBwYWRTaXplID0gTWF0aC5taW4odyAqICh0aGlzLmlzUG9ydHJhaXQgPyAwLjU2IDogMC4zNCksIGFyZW5hSCAqIDAuOTYsIDI5MCk7XG4gICAgdGhpcy5wYWRSYWRpdXMgPSBwYWRTaXplICogMC41O1xuICAgIHRoaXMucGFkLnNldFBvc2l0aW9uKHRoaXMucGFkWCwgdGhpcy5wYWRZKS5zZXREaXNwbGF5U2l6ZShwYWRTaXplLCBwYWRTaXplKTtcblxuICAgIC8vIE1hdGNobWFrZXIgb24gdGhlIGxlZnQgb2YgdGhlIHBhZFxuICAgIGNvbnN0IG1tU2NhbGUgPSBNYXRoLm1heCgwLjI0LCBNYXRoLm1pbigwLjQ2LCAocGFkU2l6ZSAqIDAuODUpIC8gNTEyKSk7XG4gICAgY29uc3QgbW1YID0gdGhpcy5pc1BvcnRyYWl0XG4gICAgICA/IE1hdGgubWF4KDU4LCB0aGlzLnBhZFggLSB0aGlzLnBhZFJhZGl1cyAtIDMwKVxuICAgICAgOiBNYXRoLm1heCg5MiwgdGhpcy5wYWRYIC0gdGhpcy5wYWRSYWRpdXMgLSBNYXRoLm1pbigxMzAsIHcgKiAwLjEzKSk7XG4gICAgY29uc3QgbW1ZID0gdGhpcy5wYWRZO1xuICAgIHRoaXMubWF0Y2htYWtlci5zZXRQb3NpdGlvbihtbVgsIG1tWSkuc2V0U2NhbGUobW1TY2FsZSk7XG4gICAgdGhpcy53YW5kR2xvd1xuICAgICAgLnNldFBvc2l0aW9uKG1tWCAtIHBhZFNpemUgKiAwLjE0LCBtbVkgLSBwYWRTaXplICogMC4wNClcbiAgICAgIC5zZXREaXNwbGF5U2l6ZShwYWRTaXplICogMC4yNCwgcGFkU2l6ZSAqIDAuMjQpO1xuICAgIHRoaXMubWF0Y2htYWtlclNwZWVjaFxuICAgICAgLnNldFBvc2l0aW9uKG1tWCwgbW1ZICsgcGFkU2l6ZSAqIDAuNDQpXG4gICAgICAuc2V0Rm9udFNpemUodGhpcy5pc0NvbXBhY3QgPyAxMSA6IDEzKVxuICAgICAgLnNldFZpc2libGUoIXRoaXMuaXNQb3J0cmFpdCAmJiBoID49IDQyMCk7XG5cbiAgICAvLyBBY3Rpb24gYnV0dG9ucyBvbiB0aGUgcmlnaHQgb2YgdGhlIHBhZCAob3IgYmVsb3cgb24gcG9ydHJhaXQpXG4gICAgY29uc3QgcmlnaHRYID0gTWF0aC5taW4odyAtIDc2LCB0aGlzLnBhZFggKyB0aGlzLnBhZFJhZGl1cyArIE1hdGgubWluKDEzMCwgdyAqIDAuMTMpKTtcbiAgICBpZiAodGhpcy5pc1BvcnRyYWl0KSB7XG4gICAgICBjb25zdCBidG5ZID0gYXJlbmFCb3R0b20gKyA0O1xuICAgICAgdGhpcy5ib25kQnRuLnNldFBvc2l0aW9uKHcgLyAyLCBidG5ZKTtcbiAgICAgIHRoaXMuY2xlYXJCdG4uc2V0UG9zaXRpb24odyAvIDIgLSAxMjAsIGJ0blkpO1xuICAgICAgdGhpcy5za2lwQnRuLnNldFBvc2l0aW9uKHcgLyAyICsgMTIwLCBidG5ZKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ2FwID0gdGhpcy5pc0NvbXBhY3QgPyA0NiA6IDU2O1xuICAgICAgdGhpcy5ib25kQnRuLnNldFBvc2l0aW9uKHJpZ2h0WCwgdGhpcy5wYWRZIC0gZ2FwKTtcbiAgICAgIHRoaXMuY2xlYXJCdG4uc2V0UG9zaXRpb24ocmlnaHRYLCB0aGlzLnBhZFkpO1xuICAgICAgdGhpcy5za2lwQnRuLnNldFBvc2l0aW9uKHJpZ2h0WCwgdGhpcy5wYWRZICsgZ2FwKTtcbiAgICB9XG5cbiAgICAvLyBDaGFyZ2UgcGxhdGUgcmlnaHQgYmVsb3cgdGhlIHBhZFxuICAgIGNvbnN0IGNoYXJnZVkgPSB0aGlzLmlzUG9ydHJhaXQgPyB0aGlzLnBhZFkgKyB0aGlzLnBhZFJhZGl1cyArIDI0IDogYXJlbmFCb3R0b20gKyAodGhpcy5pc0NvbXBhY3QgPyAxNSA6IDIwKTtcbiAgICB0aGlzLmNoYXJnZVZhbHVlVGV4dC5zZXRGb250U2l6ZSh0aGlzLmlzQ29tcGFjdCA/IDE0IDogMTgpLnNldFBvc2l0aW9uKHRoaXMucGFkWCwgY2hhcmdlWSk7XG4gICAgdGhpcy5jaGFyZ2VIaW50VGV4dC5zZXRGb250U2l6ZSh0aGlzLmlzQ29tcGFjdCA/IDExIDogMTMpLnNldFBvc2l0aW9uKHRoaXMucGFkWCwgY2hhcmdlWSArICh0aGlzLmlzQ29tcGFjdCA/IDE2IDogMjEpKTtcblxuICAgIC8vIFRyYXkgbGF5b3V0OiAzIGNhdGlvbnMgb24gbGVmdCBoYWxmLCAzIGFuaW9ucyBvbiByaWdodCBoYWxmXG4gICAgY29uc3QgaGFsZlcgPSB3IC8gMjtcbiAgICB0aGlzLnRva2VuU2l6ZSA9IE1hdGgubWF4KDQ2LCBNYXRoLm1pbig2OCwgKGhhbGZXIC0gNDQpIC8gMy40LCB0cmF5SCAqIDAuNTYpKTtcbiAgICBjb25zdCB0cmF5Q2VudGVyWSA9IHRyYXlUb3AgKyAodGhpcy5pc0NvbXBhY3QgPyB0cmF5SCAqIDAuNTYgOiB0cmF5SCAqIDAuNTApO1xuXG4gICAgdGhpcy5jYXRpb25IZWFkZXJUZXh0LnNldFBvc2l0aW9uKHcgKiAwLjI1LCB0cmF5VG9wICsgMTMpLnNldEZvbnRTaXplKHRoaXMuaXNDb21wYWN0ID8gMTEgOiAxMyk7XG4gICAgdGhpcy5hbmlvbkhlYWRlclRleHQuc2V0UG9zaXRpb24odyAqIDAuNzUsIHRyYXlUb3AgKyAxMykuc2V0Rm9udFNpemUodGhpcy5pc0NvbXBhY3QgPyAxMSA6IDEzKTtcblxuICAgIGNvbnN0IHNwYWNpbmcgPSBNYXRoLm1pbig5MiwgKGhhbGZXIC0gMzYpIC8gMyk7XG4gICAgY29uc3QgY2F0U3RhcnQgPSB3ICogMC4yNSAtIHNwYWNpbmc7XG4gICAgY29uc3QgYW5pU3RhcnQgPSB3ICogMC43NSAtIHNwYWNpbmc7XG5cbiAgICBsZXQgY0lkeCA9IDA7XG4gICAgbGV0IGFJZHggPSAwO1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnRyYXlUb2tlbnMpIHtcbiAgICAgIGNvbnN0IHggPSB0LmRlZi5raW5kID09PSAnY2F0aW9uJyA/IGNhdFN0YXJ0ICsgY0lkeCsrICogc3BhY2luZyA6IGFuaVN0YXJ0ICsgYUlkeCsrICogc3BhY2luZztcbiAgICAgIHQuaG9tZVggPSB4O1xuICAgICAgdC5ob21lWSA9IHRyYXlDZW50ZXJZO1xuICAgICAgdC5jb250YWluZXIuc2V0UG9zaXRpb24oeCwgdHJheUNlbnRlclkpO1xuICAgICAgY29uc3Qgc2NhbGVGYWN0b3IgPSB0aGlzLnRva2VuU2l6ZSAvIDY4O1xuICAgICAgdC5jb250YWluZXIuc2V0U2NhbGUoc2NhbGVGYWN0b3IpO1xuICAgICAgY29uc3QgY2FwID0gdC5jb250YWluZXIuZ2V0QnlOYW1lKCdjYXB0aW9uJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCBudWxsO1xuICAgICAgaWYgKGNhcCkgY2FwLnNldFZpc2libGUoIXRoaXMuaXNDb21wYWN0KTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IGRpZWdldGljIEhVRCBwbGF0ZXMgKHRvcCBiYXIgKyBib3R0b20gdHJheSBkb2NrKVxuICAgIHRoaXMuaHVkR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBTY29yZSBiYWNraW5nIHBsYXRlXG4gICAgY29uc3Qgc2NvcmVQaWxsVyA9IHRoaXMuaXNDb21wYWN0ID8gMTI0IDogMTUwO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxTdHlsZSgweDE2MGUzNiwgMC44OCk7XG4gICAgdGhpcy5odWRHZnguZmlsbFJvdW5kZWRSZWN0KGxlZnRTYWZlLCB0b3BZIC0gMTksIHNjb3JlUGlsbFcsIDM4LCAxMik7XG4gICAgdGhpcy5odWRHZngubGluZVN0eWxlKDEuNSwgMHg5Yjc0ZmYsIDAuNzUpO1xuICAgIHRoaXMuaHVkR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGxlZnRTYWZlLCB0b3BZIC0gMTksIHNjb3JlUGlsbFcsIDM4LCAxMik7XG5cbiAgICAvLyBPcmRlciBiYW5uZXIgcGxhdGVcbiAgICBjb25zdCBtYXhPcmRlclcgPSBvcmRlckluVG9wQmFyXG4gICAgICA/IE1hdGgubWF4KDIwMCwgKHRoaXMuZ2FsbGVyeUJ0bi54IC0gZ2FsVyAvIDIpIC0gKGxlZnRTYWZlICsgc2NvcmVQaWxsVykgLSAyMClcbiAgICAgIDogdyAtIDI0O1xuICAgIGNvbnN0IGJhbm5lclcgPSBNYXRoLm1pbihtYXhPcmRlclcsIDQwMCk7XG4gICAgaWYgKGJhbm5lclcgPiAxODApIHtcbiAgICAgIHRoaXMuaHVkR2Z4LmZpbGxTdHlsZSgweDE2MGUzNiwgMC44OCk7XG4gICAgICB0aGlzLmh1ZEdmeC5maWxsUm91bmRlZFJlY3Qob3JkZXJYIC0gYmFubmVyVyAvIDIsIG9yZGVyWSAtIDIyLCBiYW5uZXJXLCA0NCwgMTQpO1xuICAgICAgdGhpcy5odWRHZngubGluZVN0eWxlKDEuNSwgMHhmZmQ0NjYsIDAuNzUpO1xuICAgICAgdGhpcy5odWRHZnguc3Ryb2tlUm91bmRlZFJlY3Qob3JkZXJYIC0gYmFubmVyVyAvIDIsIG9yZGVyWSAtIDIyLCBiYW5uZXJXLCA0NCwgMTQpO1xuICAgIH1cbiAgICAvLyBCb3R0b20gdHJheSBkb2NrXG4gICAgdGhpcy5odWRHZnguZmlsbFN0eWxlKDB4MTEwYTI5LCAwLjkpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxSb3VuZGVkUmVjdCgxMCwgdHJheVRvcCwgdyAtIDIwLCB0cmF5SCAtIDYsIDE2KTtcbiAgICB0aGlzLmh1ZEdmeC5saW5lU3R5bGUoMS41LCAweDhlNjdlOCwgMC42NSk7XG4gICAgdGhpcy5odWRHZnguc3Ryb2tlUm91bmRlZFJlY3QoMTAsIHRyYXlUb3AsIHcgLSAyMCwgdHJheUggLSA2LCAxNik7XG4gICAgLy8gQ2VudGVyIGRpdmlkZXIgaW4gdHJheVxuICAgIHRoaXMuaHVkR2Z4LmxpbmVTdHlsZSgxLCAweDcyNTZiOCwgMC41KTtcbiAgICB0aGlzLmh1ZEdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmh1ZEdmeC5tb3ZlVG8odyAvIDIsIHRyYXlUb3AgKyAxMik7XG4gICAgdGhpcy5odWRHZngubGluZVRvKHcgLyAyLCBoIC0gMTQpO1xuICAgIHRoaXMuaHVkR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIHRoaXMucmVwb3NpdGlvblBhZFNsb3RzKGZhbHNlKTtcbiAgICB0aGlzLnJlZnJlc2hIdWRUZXh0KCk7XG4gICAgdGhpcy5yZWZyZXNoQ2hhcmdlVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEsIDUwKSAvIDEwMDA7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuICAgIGlmICh0aGlzLnNob2NrRmxhc2ggPiAwKSB0aGlzLnNob2NrRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLnNob2NrRmxhc2ggLSBkdCk7XG5cbiAgICBjb25zdCBldmFsUmVzID0gZXZhbHVhdGVQYWQodGhpcy5wYWRTbG90cy5tYXAoKHMpID0+IHMuZGVmKSk7XG4gICAgdGhpcy5uZXV0cmFsQmVhbSA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLm5ldXRyYWxCZWFtLCBldmFsUmVzLmlzVmFsaWROZXV0cmFsID8gMSA6IDAsIGR0ICogNik7XG5cbiAgICAvLyBTdWJ0bGUgd2FuZCBnbG93IHB1bHNlXG4gICAgY29uc3QgZ2xvd1B1bHNlID0gMC42OCArIDAuMzIgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA1LjIpO1xuICAgIHRoaXMud2FuZEdsb3cuc2V0QWxwaGEoZ2xvd1B1bHNlKTtcblxuICAgIC8vIEdlbnRsZSBidXR0b24gcHVsc2Ugd2hlbiByZWFkeSB0byBib25kXG4gICAgaWYgKGV2YWxSZXMuaXNWYWxpZE5ldXRyYWwgJiYgIXRoaXMuYnVzeSkge1xuICAgICAgdGhpcy5ib25kQnRuLnNldFNjYWxlKDEgKyAwLjA0NSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDYuNSkpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJvbmRCdG4uc2V0U2NhbGUoMSk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBjcnlzdGFsIHBhZCBhdXJhICYgbGl2ZSBjcmFja2xpbmcgZWxlY3Ryb3N0YXRpYyBhcmNzXG4gICAgdGhpcy5wYWRBdXJhLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2hvY2tGbGFzaCA+IDApIHtcbiAgICAgIHRoaXMucGFkQXVyYS5saW5lU3R5bGUoNiwgMHhmZjRkNzksIHRoaXMuc2hvY2tGbGFzaCAqIDIpO1xuICAgICAgdGhpcy5wYWRBdXJhLnN0cm9rZUNpcmNsZSh0aGlzLnBhZFgsIHRoaXMucGFkWSwgdGhpcy5wYWRSYWRpdXMgKiAxLjA4KTtcbiAgICB9IGVsc2UgaWYgKGV2YWxSZXMuaXNWYWxpZE5ldXRyYWwpIHtcbiAgICAgIHRoaXMucGFkQXVyYS5saW5lU3R5bGUoNSwgMHg1ZWZmYzQsIDAuNTUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNykpO1xuICAgICAgdGhpcy5wYWRBdXJhLnN0cm9rZUNpcmNsZSh0aGlzLnBhZFgsIHRoaXMucGFkWSwgdGhpcy5wYWRSYWRpdXMgKiAxLjA1KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGFkU2xvdHMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgY29sID0gZXZhbFJlcy5uZXRDaGFyZ2UgPiAwID8gMHhmZjhhNWMgOiBldmFsUmVzLm5ldENoYXJnZSA8IDAgPyAweDRkZDBlMSA6IDB4ZmZkNDY2O1xuICAgICAgdGhpcy5wYWRBdXJhLmxpbmVTdHlsZSgzLCBjb2wsIDAuNCArIDAuMjUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA1KSk7XG4gICAgICB0aGlzLnBhZEF1cmEuc3Ryb2tlQ2lyY2xlKHRoaXMucGFkWCwgdGhpcy5wYWRZLCB0aGlzLnBhZFJhZGl1cyAqIDEuMDQpO1xuICAgIH1cblxuICAgIHRoaXMuYXJjR2Z4LmNsZWFyKCk7XG4gICAgLy8gRHJhdyBiZWFtIGZyb20gbWF0Y2htYWtlciB3YW5kIHRvIHBhZCB3aGVuIG5ldXRyYWxcbiAgICBpZiAodGhpcy5uZXV0cmFsQmVhbSA+IDAuMDUpIHtcbiAgICAgIHRoaXMuZHJhd0phZ2dlZEFyYyhcbiAgICAgICAgdGhpcy53YW5kR2xvdy54LFxuICAgICAgICB0aGlzLndhbmRHbG93LnksXG4gICAgICAgIHRoaXMucGFkWCxcbiAgICAgICAgdGhpcy5wYWRZLFxuICAgICAgICAweDdkZmZjZSxcbiAgICAgICAgMC41NSAqIHRoaXMubmV1dHJhbEJlYW0sXG4gICAgICAgIDNcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBlbGVjdHJvc3RhdGljIGFyY3MgYmV0d2VlbiBpb25zIG9uIHRoZSBwYWRcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMucGFkU2xvdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGZvciAobGV0IGogPSBpICsgMTsgaiA8IHRoaXMucGFkU2xvdHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgY29uc3QgYSA9IHRoaXMucGFkU2xvdHNbaV07XG4gICAgICAgIGNvbnN0IGIgPSB0aGlzLnBhZFNsb3RzW2pdO1xuICAgICAgICBpZiAoYS5kZWYua2luZCAhPT0gYi5kZWYua2luZCkge1xuICAgICAgICAgIGNvbnN0IGNvbCA9IGV2YWxSZXMuaXNWYWxpZE5ldXRyYWwgPyAweDllZmZkYiA6IDB4ODBlYWZmO1xuICAgICAgICAgIHRoaXMuZHJhd0phZ2dlZEFyYyhhLmNvbnRhaW5lci54LCBhLmNvbnRhaW5lci55LCBiLmNvbnRhaW5lci54LCBiLmNvbnRhaW5lci55LCBjb2wsIDAuNjUsIDIuMik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdKYWdnZWRBcmMoXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIGFscGhhOiBudW1iZXIsXG4gICAgd2lkdGg6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzZWdtZW50cyA9IDU7XG4gICAgdGhpcy5hcmNHZngubGluZVN0eWxlKHdpZHRoLCBjb2xvciwgYWxwaGEpO1xuICAgIHRoaXMuYXJjR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuYXJjR2Z4Lm1vdmVUbyh4MSwgeTEpO1xuICAgIGZvciAobGV0IHMgPSAxOyBzIDwgc2VnbWVudHM7IHMrKykge1xuICAgICAgY29uc3QgdCA9IHMgLyBzZWdtZW50cztcbiAgICAgIGNvbnN0IGppdHRlciA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDI4ICsgcyAqIDMuNyArIHgxICogMC4wNSkgKiA4O1xuICAgICAgY29uc3QgbXggPSBQaGFzZXIuTWF0aC5MaW5lYXIoeDEsIHgyLCB0KSArIGppdHRlcjtcbiAgICAgIGNvbnN0IG15ID0gUGhhc2VyLk1hdGguTGluZWFyKHkxLCB5MiwgdCkgLSBqaXR0ZXIgKiAwLjc7XG4gICAgICB0aGlzLmFyY0dmeC5saW5lVG8obXgsIG15KTtcbiAgICB9XG4gICAgdGhpcy5hcmNHZngubGluZVRvKHgyLCB5Mik7XG4gICAgdGhpcy5hcmNHZnguc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IGV2YWxSZXMgPSBldmFsdWF0ZVBhZCh0aGlzLnBhZFNsb3RzLm1hcCgocykgPT4gcy5kZWYpKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogJ3BsYXlpbmcnLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBnZW1zOiB0aGlzLnNhdmVTdGF0ZS5nZW1zLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIG5ldENoYXJnZTogZXZhbFJlcy5uZXRDaGFyZ2UsXG4gICAgICBwYWRDb3VudDogdGhpcy5wYWRTbG90cy5sZW5ndGgsXG4gICAgICB1bmxvY2tlZENvdW50OiB0aGlzLnNhdmVTdGF0ZS51bmxvY2tlZEV4aGliaXRzLmxlbmd0aCxcbiAgICAgIGdhbGxlcnlPcGVuOiB0aGlzLmdhbGxlcnlNb2RhbD8ub3BlblN0YXRlID8/IGZhbHNlLFxuICAgICAgdGFyZ2V0Rm9ybXVsYTogdGhpcy5jdXJyZW50T3JkZXI/LmZvcm11bGFQbGFpbiA/PyAnJyxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQodGhpcy5tYXRjaG1ha2VyLngpLCB5OiBNYXRoLnJvdW5kKHRoaXMubWF0Y2htYWtlci55KSB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDb21wb3VuZE9yZGVyLCBJb25EZWYsIE1pbmVyYWxFeGhpYml0IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgSU9OUzogUmVjb3JkPHN0cmluZywgSW9uRGVmPiA9IHtcbiAgTmE6IHsgaWQ6ICdOYScsIHN5bWJvbDogJ05hJywgbmFtZTogJ1NvZGl1bScsIGNoYXJnZTogMSwgY2hhcmdlTGFiZWw6ICdcdTIwN0EnLCBraW5kOiAnY2F0aW9uJywgdGludDogMHhmZjliNTQgfSxcbiAgSzogIHsgaWQ6ICdLJywgIHN5bWJvbDogJ0snLCAgbmFtZTogJ1BvdGFzc2l1bScsIGNoYXJnZTogMSwgY2hhcmdlTGFiZWw6ICdcdTIwN0EnLCBraW5kOiAnY2F0aW9uJywgdGludDogMHhmZjdiN2IgfSxcbiAgTGk6IHsgaWQ6ICdMaScsIHN5bWJvbDogJ0xpJywgbmFtZTogJ0xpdGhpdW0nLCBjaGFyZ2U6IDEsIGNoYXJnZUxhYmVsOiAnXHUyMDdBJywga2luZDogJ2NhdGlvbicsIHRpbnQ6IDB4ZmY4ZmEzIH0sXG4gIENhOiB7IGlkOiAnQ2EnLCBzeW1ib2w6ICdDYScsIG5hbWU6ICdDYWxjaXVtJywgY2hhcmdlOiAyLCBjaGFyZ2VMYWJlbDogJ1x1MDBCMlx1MjA3QScsIGtpbmQ6ICdjYXRpb24nLCB0aW50OiAweGZmYjc0ZCB9LFxuICBNZzogeyBpZDogJ01nJywgc3ltYm9sOiAnTWcnLCBuYW1lOiAnTWFnbmVzaXVtJywgY2hhcmdlOiAyLCBjaGFyZ2VMYWJlbDogJ1x1MDBCMlx1MjA3QScsIGtpbmQ6ICdjYXRpb24nLCB0aW50OiAweGZmYTA2YiB9LFxuICBBbDogeyBpZDogJ0FsJywgc3ltYm9sOiAnQWwnLCBuYW1lOiAnQWx1bWludW0nLCBjaGFyZ2U6IDMsIGNoYXJnZUxhYmVsOiAnXHUwMEIzXHUyMDdBJywga2luZDogJ2NhdGlvbicsIHRpbnQ6IDB4ZmY2YjhiIH0sXG4gIEZlOiB7IGlkOiAnRmUnLCBzeW1ib2w6ICdGZScsIG5hbWU6ICdJcm9uKElJSSknLCBjaGFyZ2U6IDMsIGNoYXJnZUxhYmVsOiAnXHUwMEIzXHUyMDdBJywga2luZDogJ2NhdGlvbicsIHRpbnQ6IDB4ZmY3MDQzIH0sXG5cbiAgQ2w6IHsgaWQ6ICdDbCcsIHN5bWJvbDogJ0NsJywgbmFtZTogJ0NobG9yaWRlJywgY2hhcmdlOiAtMSwgY2hhcmdlTGFiZWw6ICdcdTIwN0InLCBraW5kOiAnYW5pb24nLCB0aW50OiAweDRkZDBlMSB9LFxuICBGOiAgeyBpZDogJ0YnLCAgc3ltYm9sOiAnRicsICBuYW1lOiAnRmx1b3JpZGUnLCBjaGFyZ2U6IC0xLCBjaGFyZ2VMYWJlbDogJ1x1MjA3QicsIGtpbmQ6ICdhbmlvbicsIHRpbnQ6IDB4NjRmZmRhIH0sXG4gIEJyOiB7IGlkOiAnQnInLCBzeW1ib2w6ICdCcicsIG5hbWU6ICdCcm9taWRlJywgY2hhcmdlOiAtMSwgY2hhcmdlTGFiZWw6ICdcdTIwN0InLCBraW5kOiAnYW5pb24nLCB0aW50OiAweDU2Y2NmMiB9LFxuICBPOiAgeyBpZDogJ08nLCAgc3ltYm9sOiAnTycsICBuYW1lOiAnT3hpZGUnLCBjaGFyZ2U6IC0yLCBjaGFyZ2VMYWJlbDogJ1x1MDBCMlx1MjA3QicsIGtpbmQ6ICdhbmlvbicsIHRpbnQ6IDB4NDBjNGZmIH0sXG4gIFM6ICB7IGlkOiAnUycsICBzeW1ib2w6ICdTJywgIG5hbWU6ICdTdWxmaWRlJywgY2hhcmdlOiAtMiwgY2hhcmdlTGFiZWw6ICdcdTAwQjJcdTIwN0InLCBraW5kOiAnYW5pb24nLCB0aW50OiAweDdjOWVmZiB9LFxuICBOOiAgeyBpZDogJ04nLCAgc3ltYm9sOiAnTicsICBuYW1lOiAnTml0cmlkZScsIGNoYXJnZTogLTMsIGNoYXJnZUxhYmVsOiAnXHUwMEIzXHUyMDdCJywga2luZDogJ2FuaW9uJywgdGludDogMHg4MmIxZmYgfSxcbiAgUDogIHsgaWQ6ICdQJywgIHN5bWJvbDogJ1AnLCAgbmFtZTogJ1Bob3NwaGlkZScsIGNoYXJnZTogLTMsIGNoYXJnZUxhYmVsOiAnXHUwMEIzXHUyMDdCJywga2luZDogJ2FuaW9uJywgdGludDogMHg2NGI1ZjYgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBDQVRJT05fSURTID0gWydOYScsICdLJywgJ0xpJywgJ0NhJywgJ01nJywgJ0FsJywgJ0ZlJ10gYXMgY29uc3Q7XG5leHBvcnQgY29uc3QgQU5JT05fSURTID0gWydDbCcsICdGJywgJ0JyJywgJ08nLCAnUycsICdOJywgJ1AnXSBhcyBjb25zdDtcblxuY29uc3QgU1VCU0NSSVBUUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgJzAnOiAnXHUyMDgwJyxcbiAgJzEnOiAnXHUyMDgxJyxcbiAgJzInOiAnXHUyMDgyJyxcbiAgJzMnOiAnXHUyMDgzJyxcbiAgJzQnOiAnXHUyMDg0JyxcbiAgJzUnOiAnXHUyMDg1JyxcbiAgJzYnOiAnXHUyMDg2JyxcbiAgJzcnOiAnXHUyMDg3JyxcbiAgJzgnOiAnXHUyMDg4JyxcbiAgJzknOiAnXHUyMDg5Jyxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiB0b1N1YnNjcmlwdChuOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAobiA8PSAxKSByZXR1cm4gJyc7XG4gIHJldHVybiBTdHJpbmcobilcbiAgICAuc3BsaXQoJycpXG4gICAgLm1hcCgoY2gpID0+IFNVQlNDUklQVFNbY2hdID8/IGNoKVxuICAgIC5qb2luKCcnKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdjZChhOiBudW1iZXIsIGI6IG51bWJlcik6IG51bWJlciB7XG4gIGxldCB4ID0gTWF0aC5hYnMoYSk7XG4gIGxldCB5ID0gTWF0aC5hYnMoYik7XG4gIHdoaWxlICh5ICE9PSAwKSB7XG4gICAgY29uc3QgdCA9IHk7XG4gICAgeSA9IHggJSB5O1xuICAgIHggPSB0O1xuICB9XG4gIHJldHVybiB4IHx8IDE7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRGb3JtdWxhKGNhdGlvbjogSW9uRGVmLCBjQ291bnQ6IG51bWJlciwgYW5pb246IElvbkRlZiwgYUNvdW50OiBudW1iZXIpOiB7XG4gIHBsYWluOiBzdHJpbmc7XG4gIGRpc3BsYXk6IHN0cmluZztcbiAgc2ltcGxpZmllZDogYm9vbGVhbjtcbn0ge1xuICBjb25zdCBnID0gZ2NkKGNDb3VudCwgYUNvdW50KTtcbiAgY29uc3QgcmMgPSBjQ291bnQgLyBnO1xuICBjb25zdCByYSA9IGFDb3VudCAvIGc7XG4gIGNvbnN0IHBsYWluID0gYCR7Y2F0aW9uLnN5bWJvbH0ke3JjID4gMSA/IHJjIDogJyd9JHthbmlvbi5zeW1ib2x9JHtyYSA+IDEgPyByYSA6ICcnfWA7XG4gIGNvbnN0IGRpc3BsYXkgPSBgJHtjYXRpb24uc3ltYm9sfSR7dG9TdWJzY3JpcHQocmMpfSR7YW5pb24uc3ltYm9sfSR7dG9TdWJzY3JpcHQocmEpfWA7XG4gIHJldHVybiB7IHBsYWluLCBkaXNwbGF5LCBzaW1wbGlmaWVkOiBnID4gMSB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Q29tcG91bmROYW1lKGNhdGlvbjogSW9uRGVmLCBhbmlvbjogSW9uRGVmKTogc3RyaW5nIHtcbiAgcmV0dXJuIGAke2NhdGlvbi5uYW1lfSAke2FuaW9uLm5hbWV9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEVtcGlyaWNhbFJhdGlvKGNhdGlvbjogSW9uRGVmLCBhbmlvbjogSW9uRGVmKTogeyBjQ291bnQ6IG51bWJlcjsgYUNvdW50OiBudW1iZXIgfSB7XG4gIGNvbnN0IHBvcyA9IE1hdGguYWJzKGNhdGlvbi5jaGFyZ2UpO1xuICBjb25zdCBuZWcgPSBNYXRoLmFicyhhbmlvbi5jaGFyZ2UpO1xuICBjb25zdCBnID0gZ2NkKHBvcywgbmVnKTtcbiAgcmV0dXJuIHsgY0NvdW50OiBuZWcgLyBnLCBhQ291bnQ6IHBvcyAvIGcgfTtcbn1cblxuZXhwb3J0IGNvbnN0IE1JTkVSQUxfRVhISUJJVFM6IE1pbmVyYWxFeGhpYml0W10gPSBbXG4gIHtcbiAgICBpZDogJ2hhbGl0ZScsXG4gICAgbWluZXJhbE5hbWU6ICdIYWxpdGUnLFxuICAgIGNvbXBvdW5kTmFtZTogJ1NvZGl1bSBDaGxvcmlkZScsXG4gICAgY2F0aW9uSWQ6ICdOYScsXG4gICAgYW5pb25JZDogJ0NsJyxcbiAgICBmb3JtdWxhUGxhaW46ICdOYUNsJyxcbiAgICBmb3JtdWxhRGlzcGxheTogJ05hQ2wnLFxuICAgIGZhY3Q6ICdDdWJpYyByb2NrIHNhbHQgY3J5c3RhbHMgZm9ybWVkIGJ5IDE6MSBOYVx1MjA3QSBhbmQgQ2xcdTIwN0IgbGF0dGljZXMuJyxcbiAgICBjb3N0OiAzMCxcbiAgICBzaGVldEtleTogJ21pbmVyYWxfZ2Vtc18xJyxcbiAgICBzaGVldFVybDogJ2Fzc2V0cy9zcHJpdGVzL21pbmVyYWxfZ2Vtc180eDEucG5nJyxcbiAgICBmcmFtZUluZGV4OiAwLFxuICAgIGFjY2VudEhleDogJyNkOWY0ZmYnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzeWx2aXRlJyxcbiAgICBtaW5lcmFsTmFtZTogJ1N5bHZpdGUnLFxuICAgIGNvbXBvdW5kTmFtZTogJ1BvdGFzc2l1bSBDaGxvcmlkZScsXG4gICAgY2F0aW9uSWQ6ICdLJyxcbiAgICBhbmlvbklkOiAnQ2wnLFxuICAgIGZvcm11bGFQbGFpbjogJ0tDbCcsXG4gICAgZm9ybXVsYURpc3BsYXk6ICdLQ2wnLFxuICAgIGZhY3Q6ICdMdW1pbm91cyBldmFwb3JpdGUgcHJpc20gcHJpemVkIGZvciBpdHMgY3Jpc3AgY3ViaWMgY2xlYXZhZ2UuJyxcbiAgICBjb3N0OiA0MCxcbiAgICBzaGVldEtleTogJ21pbmVyYWxfZ2Vtc18yJyxcbiAgICBzaGVldFVybDogJ2Fzc2V0cy9zcHJpdGVzL21pbmVyYWxfZ2Vtc18yXzR4MS5wbmcnLFxuICAgIGZyYW1lSW5kZXg6IDEsXG4gICAgYWNjZW50SGV4OiAnIzY2ZjJmZicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZsdW9yaXRlJyxcbiAgICBtaW5lcmFsTmFtZTogJ0ZsdW9yaXRlJyxcbiAgICBjb21wb3VuZE5hbWU6ICdDYWxjaXVtIEZsdW9yaWRlJyxcbiAgICBjYXRpb25JZDogJ0NhJyxcbiAgICBhbmlvbklkOiAnRicsXG4gICAgZm9ybXVsYVBsYWluOiAnQ2FGMicsXG4gICAgZm9ybXVsYURpc3BsYXk6ICdDYUZcdTIwODInLFxuICAgIGZhY3Q6ICdHbG93cyB2aW9sZXQtZ3JlZW4gdW5kZXIgVVYgbGlnaHQ7IENhXHUwMEIyXHUyMDdBIGJhbGFuY2VzIHR3byBGXHUyMDdCIGlvbnMuJyxcbiAgICBjb3N0OiA0NSxcbiAgICBzaGVldEtleTogJ21pbmVyYWxfZ2Vtc18xJyxcbiAgICBzaGVldFVybDogJ2Fzc2V0cy9zcHJpdGVzL21pbmVyYWxfZ2Vtc180eDEucG5nJyxcbiAgICBmcmFtZUluZGV4OiAxLFxuICAgIGFjY2VudEhleDogJyNiODdkZmYnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwZXJpY2xhc2UnLFxuICAgIG1pbmVyYWxOYW1lOiAnUGVyaWNsYXNlJyxcbiAgICBjb21wb3VuZE5hbWU6ICdNYWduZXNpdW0gT3hpZGUnLFxuICAgIGNhdGlvbklkOiAnTWcnLFxuICAgIGFuaW9uSWQ6ICdPJyxcbiAgICBmb3JtdWxhUGxhaW46ICdNZ08nLFxuICAgIGZvcm11bGFEaXNwbGF5OiAnTWdPJyxcbiAgICBmYWN0OiAnSGlnaC1tZWx0aW5nIHJlZnJhY3RvcnkgbWluZXJhbCBiYWxhbmNpbmcgTWdcdTAwQjJcdTIwN0Egd2l0aCBPXHUwMEIyXHUyMDdCLicsXG4gICAgY29zdDogNTAsXG4gICAgc2hlZXRLZXk6ICdtaW5lcmFsX2dlbXNfMicsXG4gICAgc2hlZXRVcmw6ICdhc3NldHMvc3ByaXRlcy9taW5lcmFsX2dlbXNfMl80eDEucG5nJyxcbiAgICBmcmFtZUluZGV4OiAwLFxuICAgIGFjY2VudEhleDogJyM2M2ZmOWMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdvbGRoYW1pdGUnLFxuICAgIG1pbmVyYWxOYW1lOiAnT2xkaGFtaXRlJyxcbiAgICBjb21wb3VuZE5hbWU6ICdDYWxjaXVtIFN1bGZpZGUnLFxuICAgIGNhdGlvbklkOiAnQ2EnLFxuICAgIGFuaW9uSWQ6ICdTJyxcbiAgICBmb3JtdWxhUGxhaW46ICdDYVMnLFxuICAgIGZvcm11bGFEaXNwbGF5OiAnQ2FTJyxcbiAgICBmYWN0OiAnUmFyZSBnb2xkZW4tYW1iZXIgbWV0ZW9yaXRlIG1pbmVyYWwgcGFpcmluZyBDYVx1MDBCMlx1MjA3QSBhbmQgU1x1MDBCMlx1MjA3Qi4nLFxuICAgIGNvc3Q6IDYwLFxuICAgIHNoZWV0S2V5OiAnbWluZXJhbF9nZW1zXzEnLFxuICAgIHNoZWV0VXJsOiAnYXNzZXRzL3Nwcml0ZXMvbWluZXJhbF9nZW1zXzR4MS5wbmcnLFxuICAgIGZyYW1lSW5kZXg6IDMsXG4gICAgYWNjZW50SGV4OiAnI2ZmZDE2NicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FsdW1pbml0ZScsXG4gICAgbWluZXJhbE5hbWU6ICdOaXRyaWRlIEdlb2RlJyxcbiAgICBjb21wb3VuZE5hbWU6ICdBbHVtaW51bSBOaXRyaWRlJyxcbiAgICBjYXRpb25JZDogJ0FsJyxcbiAgICBhbmlvbklkOiAnTicsXG4gICAgZm9ybXVsYVBsYWluOiAnQWxOJyxcbiAgICBmb3JtdWxhRGlzcGxheTogJ0FsTicsXG4gICAgZmFjdDogJ1VsdHJhLWhhcmQgdmlvbGV0IGNlcmFtaWMgY3J5c3RhbCB3aGVyZSBBbFx1MDBCM1x1MjA3QSBsb2NrcyAxOjEgd2l0aCBOXHUwMEIzXHUyMDdCLicsXG4gICAgY29zdDogNjUsXG4gICAgc2hlZXRLZXk6ICdtaW5lcmFsX2dlbXNfMicsXG4gICAgc2hlZXRVcmw6ICdhc3NldHMvc3ByaXRlcy9taW5lcmFsX2dlbXNfMl80eDEucG5nJyxcbiAgICBmcmFtZUluZGV4OiAyLFxuICAgIGFjY2VudEhleDogJyNjNzhjZmYnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb3J1bmR1bScsXG4gICAgbWluZXJhbE5hbWU6ICdSdWJ5IENvcnVuZHVtJyxcbiAgICBjb21wb3VuZE5hbWU6ICdBbHVtaW51bSBPeGlkZScsXG4gICAgY2F0aW9uSWQ6ICdBbCcsXG4gICAgYW5pb25JZDogJ08nLFxuICAgIGZvcm11bGFQbGFpbjogJ0FsMk8zJyxcbiAgICBmb3JtdWxhRGlzcGxheTogJ0FsXHUyMDgyT1x1MjA4MycsXG4gICAgZmFjdDogJ0NyaW1zb24gZ2Vtc3RvbmUgc3BpcmU6IHR3byBBbFx1MDBCM1x1MjA3QSAoKzYpIG1hdGNoIHRocmVlIE9cdTAwQjJcdTIwN0IgKFx1MjIxMjYpIScsXG4gICAgY29zdDogNzUsXG4gICAgc2hlZXRLZXk6ICdtaW5lcmFsX2dlbXNfMScsXG4gICAgc2hlZXRVcmw6ICdhc3NldHMvc3ByaXRlcy9taW5lcmFsX2dlbXNfNHgxLnBuZycsXG4gICAgZnJhbWVJbmRleDogMixcbiAgICBhY2NlbnRIZXg6ICcjZmY1YzhhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FsY25pdHJpZGUnLFxuICAgIG1pbmVyYWxOYW1lOiAnU3RhciBQcmlzbScsXG4gICAgY29tcG91bmROYW1lOiAnQ2FsY2l1bSBOaXRyaWRlJyxcbiAgICBjYXRpb25JZDogJ0NhJyxcbiAgICBhbmlvbklkOiAnTicsXG4gICAgZm9ybXVsYVBsYWluOiAnQ2EzTjInLFxuICAgIGZvcm11bGFEaXNwbGF5OiAnQ2FcdTIwODNOXHUyMDgyJyxcbiAgICBmYWN0OiAnTWFzdGVyLXRpZXIgaW9uaWMgbGF0dGljZTogdGhyZWUgQ2FcdTAwQjJcdTIwN0EgKCs2KSBtZWV0IHR3byBOXHUwMEIzXHUyMDdCIChcdTIyMTI2KS4nLFxuICAgIGNvc3Q6IDkwLFxuICAgIHNoZWV0S2V5OiAnbWluZXJhbF9nZW1zXzInLFxuICAgIHNoZWV0VXJsOiAnYXNzZXRzL3Nwcml0ZXMvbWluZXJhbF9nZW1zXzJfNHgxLnBuZycsXG4gICAgZnJhbWVJbmRleDogMyxcbiAgICBhY2NlbnRIZXg6ICcjZWVmOGZmJyxcbiAgfSxcbl07XG5cbi8vIEN1cmF0ZWQgcHJvZ3Jlc3Npb24gbGFkZGVyIG9mIG9yZGVycyBmcm9tIHNpbXBsZSAxOjEgdG8gMjozIHJhdGlvc1xuY29uc3QgT1JERVJfU0VRVUVOQ0U6IEFycmF5PHsgYzogc3RyaW5nOyBhOiBzdHJpbmc7IGJvbnVzOiBudW1iZXIgfT4gPSBbXG4gIHsgYzogJ05hJywgYTogJ0NsJywgYm9udXM6IDE1IH0sIC8vIE5hQ2wgKDE6MSlcbiAgeyBjOiAnQ2EnLCBhOiAnQ2wnLCBib251czogMjAgfSwgLy8gQ2FDbDIgKDE6MilcbiAgeyBjOiAnTWcnLCBhOiAnTycsICBib251czogMjAgfSwgLy8gTWdPICgxOjEsIDIrLzItKVxuICB7IGM6ICdDYScsIGE6ICdGJywgIGJvbnVzOiAyNSB9LCAvLyBDYUYyICgxOjIpXG4gIHsgYzogJ05hJywgYTogJ08nLCAgYm9udXM6IDI1IH0sIC8vIE5hMk8gKDI6MSlcbiAgeyBjOiAnQWwnLCBhOiAnQ2wnLCBib251czogMzAgfSwgLy8gQWxDbDMgKDE6MylcbiAgeyBjOiAnSycsICBhOiAnUycsICBib251czogMjUgfSwgLy8gSzJTICgyOjEpXG4gIHsgYzogJ0FsJywgYTogJ08nLCAgYm9udXM6IDQwIH0sIC8vIEFsMk8zICgyOjMpXG4gIHsgYzogJ0NhJywgYTogJ1MnLCAgYm9udXM6IDI1IH0sIC8vIENhUyAoMToxKVxuICB7IGM6ICdBbCcsIGE6ICdOJywgIGJvbnVzOiAzMCB9LCAvLyBBbE4gKDE6MSwgMysvMy0pXG4gIHsgYzogJ01nJywgYTogJ0JyJywgYm9udXM6IDI1IH0sIC8vIE1nQnIyICgxOjIpXG4gIHsgYzogJ0NhJywgYTogJ04nLCAgYm9udXM6IDQ1IH0sIC8vIENhM04yICgzOjIpXG4gIHsgYzogJ0ZlJywgYTogJ08nLCAgYm9udXM6IDQwIH0sIC8vIEZlMk8zICgyOjMpXG4gIHsgYzogJ0snLCAgYTogJ0NsJywgYm9udXM6IDIwIH0sIC8vIEtDbCAoMToxKVxuICB7IGM6ICdMaScsIGE6ICdOJywgIGJvbnVzOiAzNSB9LCAvLyBMaTNOICgzOjEpXG4gIHsgYzogJ01nJywgYTogJ1AnLCAgYm9udXM6IDQ1IH0sIC8vIE1nM1AyICgzOjIpXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRPcmRlcihyb3VuZEluZGV4OiBudW1iZXIpOiBDb21wb3VuZE9yZGVyIHtcbiAgY29uc3QgZW50cnkgPSBPUkRFUl9TRVFVRU5DRVtyb3VuZEluZGV4ICUgT1JERVJfU0VRVUVOQ0UubGVuZ3RoXTtcbiAgY29uc3QgY2F0aW9uID0gSU9OU1tlbnRyeS5jXTtcbiAgY29uc3QgYW5pb24gPSBJT05TW2VudHJ5LmFdO1xuICBjb25zdCByYXRpbyA9IGdldEVtcGlyaWNhbFJhdGlvKGNhdGlvbiwgYW5pb24pO1xuICBjb25zdCB7IHBsYWluLCBkaXNwbGF5IH0gPSBmb3JtYXRGb3JtdWxhKGNhdGlvbiwgcmF0aW8uY0NvdW50LCBhbmlvbiwgcmF0aW8uYUNvdW50KTtcbiAgY29uc3QgbWluZXJhbCA9IE1JTkVSQUxfRVhISUJJVFMuZmluZCgobSkgPT4gbS5mb3JtdWxhUGxhaW4gPT09IHBsYWluKTtcbiAgcmV0dXJuIHtcbiAgICBjYXRpb25JZDogY2F0aW9uLmlkLFxuICAgIGFuaW9uSWQ6IGFuaW9uLmlkLFxuICAgIGNvbXBvdW5kTmFtZTogZ2V0Q29tcG91bmROYW1lKGNhdGlvbiwgYW5pb24pLFxuICAgIGZvcm11bGFEaXNwbGF5OiBkaXNwbGF5LFxuICAgIGZvcm11bGFQbGFpbjogcGxhaW4sXG4gICAgYm9udXNHZW1zOiBlbnRyeS5ib251cyxcbiAgICBtaW5lcmFsSWQ6IG1pbmVyYWw/LmlkLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRUcmF5Rm9yT3JkZXIob3JkZXI6IENvbXBvdW5kT3JkZXIpOiB7IGNhdGlvbnM6IElvbkRlZltdOyBhbmlvbnM6IElvbkRlZltdIH0ge1xuICBjb25zdCB0YXJnZXRDID0gSU9OU1tvcmRlci5jYXRpb25JZF07XG4gIGNvbnN0IHRhcmdldEEgPSBJT05TW29yZGVyLmFuaW9uSWRdO1xuXG4gIGNvbnN0IG90aGVyQ2F0aW9ucyA9IENBVElPTl9JRFMuZmlsdGVyKChpZCkgPT4gaWQgIT09IG9yZGVyLmNhdGlvbklkKS5tYXAoKGlkKSA9PiBJT05TW2lkXSk7XG4gIGNvbnN0IG90aGVyQW5pb25zID0gQU5JT05fSURTLmZpbHRlcigoaWQpID0+IGlkICE9PSBvcmRlci5hbmlvbklkKS5tYXAoKGlkKSA9PiBJT05TW2lkXSk7XG5cbiAgLy8gUGljayAyIGRpc3RpbmN0IGV4dHJhIGNhdGlvbnMgd2l0aCB2YXJpZWQgY2hhcmdlc1xuICBjb25zdCBwaWNrZWRDOiBJb25EZWZbXSA9IFt0YXJnZXRDXTtcbiAgZm9yIChjb25zdCBjIG9mIHNodWZmbGVDb3B5KG90aGVyQ2F0aW9ucykpIHtcbiAgICBpZiAocGlja2VkQy5sZW5ndGggPj0gMykgYnJlYWs7XG4gICAgaWYgKCFwaWNrZWRDLnNvbWUoKHgpID0+IHguY2hhcmdlID09PSBjLmNoYXJnZSkgfHwgcGlja2VkQy5sZW5ndGggPT09IDIpIHtcbiAgICAgIHBpY2tlZEMucHVzaChjKTtcbiAgICB9XG4gIH1cbiAgd2hpbGUgKHBpY2tlZEMubGVuZ3RoIDwgMykge1xuICAgIGNvbnN0IG5leHQgPSBvdGhlckNhdGlvbnMuZmluZCgoYykgPT4gIXBpY2tlZEMuaW5jbHVkZXMoYykpO1xuICAgIGlmICghbmV4dCkgYnJlYWs7XG4gICAgcGlja2VkQy5wdXNoKG5leHQpO1xuICB9XG5cbiAgLy8gUGljayAyIGRpc3RpbmN0IGV4dHJhIGFuaW9ucyB3aXRoIHZhcmllZCBjaGFyZ2VzXG4gIGNvbnN0IHBpY2tlZEE6IElvbkRlZltdID0gW3RhcmdldEFdO1xuICBmb3IgKGNvbnN0IGEgb2Ygc2h1ZmZsZUNvcHkob3RoZXJBbmlvbnMpKSB7XG4gICAgaWYgKHBpY2tlZEEubGVuZ3RoID49IDMpIGJyZWFrO1xuICAgIGlmICghcGlja2VkQS5zb21lKCh4KSA9PiB4LmNoYXJnZSA9PT0gYS5jaGFyZ2UpIHx8IHBpY2tlZEEubGVuZ3RoID09PSAyKSB7XG4gICAgICBwaWNrZWRBLnB1c2goYSk7XG4gICAgfVxuICB9XG4gIHdoaWxlIChwaWNrZWRBLmxlbmd0aCA8IDMpIHtcbiAgICBjb25zdCBuZXh0ID0gb3RoZXJBbmlvbnMuZmluZCgoYSkgPT4gIXBpY2tlZEEuaW5jbHVkZXMoYSkpO1xuICAgIGlmICghbmV4dCkgYnJlYWs7XG4gICAgcGlja2VkQS5wdXNoKG5leHQpO1xuICB9XG5cbiAgLy8gU29ydCBuZWF0bHkgYnkgY2hhcmdlIG1hZ25pdHVkZVxuICBwaWNrZWRDLnNvcnQoKGEsIGIpID0+IGEuY2hhcmdlIC0gYi5jaGFyZ2UgfHwgYS5zeW1ib2wubG9jYWxlQ29tcGFyZShiLnN5bWJvbCkpO1xuICBwaWNrZWRBLnNvcnQoKGEsIGIpID0+IGIuY2hhcmdlIC0gYS5jaGFyZ2UgfHwgYS5zeW1ib2wubG9jYWxlQ29tcGFyZShiLnN5bWJvbCkpO1xuXG4gIHJldHVybiB7IGNhdGlvbnM6IHBpY2tlZEMsIGFuaW9uczogcGlja2VkQSB9O1xufVxuXG5mdW5jdGlvbiBzaHVmZmxlQ29weTxUPihhcnI6IHJlYWRvbmx5IFRbXSk6IFRbXSB7XG4gIGNvbnN0IG91dCA9IFsuLi5hcnJdO1xuICBmb3IgKGxldCBpID0gb3V0Lmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgW291dFtpXSwgb3V0W2pdXSA9IFtvdXRbal0sIG91dFtpXV07XG4gIH1cbiAgcmV0dXJuIG91dDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlUGFkKGlvbnM6IElvbkRlZltdKToge1xuICBuZXRDaGFyZ2U6IG51bWJlcjtcbiAgY2F0aW9uVHlwZXM6IElvbkRlZltdO1xuICBhbmlvblR5cGVzOiBJb25EZWZbXTtcbiAgY2F0aW9uQ291bnQ6IG51bWJlcjtcbiAgYW5pb25Db3VudDogbnVtYmVyO1xuICBpc1ZhbGlkTmV1dHJhbDogYm9vbGVhbjtcbiAgcmVhc29uOiBzdHJpbmc7XG4gIGZvcm11bGFQbGFpbjogc3RyaW5nO1xuICBmb3JtdWxhRGlzcGxheTogc3RyaW5nO1xuICBjb21wb3VuZE5hbWU6IHN0cmluZztcbiAgc2ltcGxpZmllZDogYm9vbGVhbjtcbn0ge1xuICBsZXQgbmV0Q2hhcmdlID0gMDtcbiAgY29uc3QgY2F0aW9uTWFwID0gbmV3IE1hcDxzdHJpbmcsIHsgZGVmOiBJb25EZWY7IGNvdW50OiBudW1iZXIgfT4oKTtcbiAgY29uc3QgYW5pb25NYXAgPSBuZXcgTWFwPHN0cmluZywgeyBkZWY6IElvbkRlZjsgY291bnQ6IG51bWJlciB9PigpO1xuXG4gIGZvciAoY29uc3QgaW9uIG9mIGlvbnMpIHtcbiAgICBuZXRDaGFyZ2UgKz0gaW9uLmNoYXJnZTtcbiAgICBpZiAoaW9uLmtpbmQgPT09ICdjYXRpb24nKSB7XG4gICAgICBjb25zdCBwcmV2ID0gY2F0aW9uTWFwLmdldChpb24uaWQpO1xuICAgICAgY2F0aW9uTWFwLnNldChpb24uaWQsIHsgZGVmOiBpb24sIGNvdW50OiAocHJldj8uY291bnQgPz8gMCkgKyAxIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBwcmV2ID0gYW5pb25NYXAuZ2V0KGlvbi5pZCk7XG4gICAgICBhbmlvbk1hcC5zZXQoaW9uLmlkLCB7IGRlZjogaW9uLCBjb3VudDogKHByZXY/LmNvdW50ID8/IDApICsgMSB9KTtcbiAgICB9XG4gIH1cblxuICBjb25zdCBjYXRpb25UeXBlcyA9IFsuLi5jYXRpb25NYXAudmFsdWVzKCldLm1hcCgodikgPT4gdi5kZWYpO1xuICBjb25zdCBhbmlvblR5cGVzID0gWy4uLmFuaW9uTWFwLnZhbHVlcygpXS5tYXAoKHYpID0+IHYuZGVmKTtcbiAgY29uc3QgY2F0aW9uQ291bnQgPSBbLi4uY2F0aW9uTWFwLnZhbHVlcygpXS5yZWR1Y2UoKHMsIHYpID0+IHMgKyB2LmNvdW50LCAwKTtcbiAgY29uc3QgYW5pb25Db3VudCA9IFsuLi5hbmlvbk1hcC52YWx1ZXMoKV0ucmVkdWNlKChzLCB2KSA9PiBzICsgdi5jb3VudCwgMCk7XG5cbiAgaWYgKGlvbnMubGVuZ3RoID09PSAwKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIG5ldENoYXJnZTogMCxcbiAgICAgIGNhdGlvblR5cGVzLFxuICAgICAgYW5pb25UeXBlcyxcbiAgICAgIGNhdGlvbkNvdW50LFxuICAgICAgYW5pb25Db3VudCxcbiAgICAgIGlzVmFsaWROZXV0cmFsOiBmYWxzZSxcbiAgICAgIHJlYXNvbjogJ1BsYWNlIG1ldGFsICgrKSBhbmQgbm9ubWV0YWwgKFx1MjIxMikgaW9ucyEnLFxuICAgICAgZm9ybXVsYVBsYWluOiAnJyxcbiAgICAgIGZvcm11bGFEaXNwbGF5OiAnJyxcbiAgICAgIGNvbXBvdW5kTmFtZTogJycsXG4gICAgICBzaW1wbGlmaWVkOiBmYWxzZSxcbiAgICB9O1xuICB9XG5cbiAgaWYgKGNhdGlvblR5cGVzLmxlbmd0aCA+IDEgfHwgYW5pb25UeXBlcy5sZW5ndGggPiAxKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIG5ldENoYXJnZSxcbiAgICAgIGNhdGlvblR5cGVzLFxuICAgICAgYW5pb25UeXBlcyxcbiAgICAgIGNhdGlvbkNvdW50LFxuICAgICAgYW5pb25Db3VudCxcbiAgICAgIGlzVmFsaWROZXV0cmFsOiBmYWxzZSxcbiAgICAgIHJlYXNvbjogJ1BhaXIgb25lIG1ldGFsIHR5cGUgd2l0aCBvbmUgbm9ubWV0YWwgdHlwZSEnLFxuICAgICAgZm9ybXVsYVBsYWluOiAnJyxcbiAgICAgIGZvcm11bGFEaXNwbGF5OiAnJyxcbiAgICAgIGNvbXBvdW5kTmFtZTogJycsXG4gICAgICBzaW1wbGlmaWVkOiBmYWxzZSxcbiAgICB9O1xuICB9XG5cbiAgaWYgKGNhdGlvblR5cGVzLmxlbmd0aCA9PT0gMCkge1xuICAgIHJldHVybiB7XG4gICAgICBuZXRDaGFyZ2UsXG4gICAgICBjYXRpb25UeXBlcyxcbiAgICAgIGFuaW9uVHlwZXMsXG4gICAgICBjYXRpb25Db3VudCxcbiAgICAgIGFuaW9uQ291bnQsXG4gICAgICBpc1ZhbGlkTmV1dHJhbDogZmFsc2UsXG4gICAgICByZWFzb246ICdBZGQgYSBwb3NpdGl2ZSBtZXRhbCBjYXRpb24gKCspIScsXG4gICAgICBmb3JtdWxhUGxhaW46ICcnLFxuICAgICAgZm9ybXVsYURpc3BsYXk6ICcnLFxuICAgICAgY29tcG91bmROYW1lOiAnJyxcbiAgICAgIHNpbXBsaWZpZWQ6IGZhbHNlLFxuICAgIH07XG4gIH1cblxuICBpZiAoYW5pb25UeXBlcy5sZW5ndGggPT09IDApIHtcbiAgICByZXR1cm4ge1xuICAgICAgbmV0Q2hhcmdlLFxuICAgICAgY2F0aW9uVHlwZXMsXG4gICAgICBhbmlvblR5cGVzLFxuICAgICAgY2F0aW9uQ291bnQsXG4gICAgICBhbmlvbkNvdW50LFxuICAgICAgaXNWYWxpZE5ldXRyYWw6IGZhbHNlLFxuICAgICAgcmVhc29uOiAnQWRkIGEgbmVnYXRpdmUgbm9ubWV0YWwgYW5pb24gKFx1MjIxMikhJyxcbiAgICAgIGZvcm11bGFQbGFpbjogJycsXG4gICAgICBmb3JtdWxhRGlzcGxheTogJycsXG4gICAgICBjb21wb3VuZE5hbWU6ICcnLFxuICAgICAgc2ltcGxpZmllZDogZmFsc2UsXG4gICAgfTtcbiAgfVxuXG4gIGlmIChuZXRDaGFyZ2UgIT09IDApIHtcbiAgICBjb25zdCBzaWduU3RyID0gbmV0Q2hhcmdlID4gMCA/IGArJHtuZXRDaGFyZ2V9YCA6IGAke25ldENoYXJnZX1gO1xuICAgIGNvbnN0IG5lZWRTdHIgPSBuZXRDaGFyZ2UgPiAwID8gYFx1MjIxMiR7bmV0Q2hhcmdlfWAgOiBgKyR7TWF0aC5hYnMobmV0Q2hhcmdlKX1gO1xuICAgIHJldHVybiB7XG4gICAgICBuZXRDaGFyZ2UsXG4gICAgICBjYXRpb25UeXBlcyxcbiAgICAgIGFuaW9uVHlwZXMsXG4gICAgICBjYXRpb25Db3VudCxcbiAgICAgIGFuaW9uQ291bnQsXG4gICAgICBpc1ZhbGlkTmV1dHJhbDogZmFsc2UsXG4gICAgICByZWFzb246IGBOZXQgY2hhcmdlICR7c2lnblN0cn0gXHUyMDE0IG5lZWRzICR7bmVlZFN0cn0gdG8gcmVhY2ggMCFgLFxuICAgICAgZm9ybXVsYVBsYWluOiAnJyxcbiAgICAgIGZvcm11bGFEaXNwbGF5OiAnJyxcbiAgICAgIGNvbXBvdW5kTmFtZTogJycsXG4gICAgICBzaW1wbGlmaWVkOiBmYWxzZSxcbiAgICB9O1xuICB9XG5cbiAgY29uc3QgY0RlZiA9IGNhdGlvblR5cGVzWzBdO1xuICBjb25zdCBhRGVmID0gYW5pb25UeXBlc1swXTtcbiAgY29uc3QgZm10ID0gZm9ybWF0Rm9ybXVsYShjRGVmLCBjYXRpb25Db3VudCwgYURlZiwgYW5pb25Db3VudCk7XG4gIHJldHVybiB7XG4gICAgbmV0Q2hhcmdlOiAwLFxuICAgIGNhdGlvblR5cGVzLFxuICAgIGFuaW9uVHlwZXMsXG4gICAgY2F0aW9uQ291bnQsXG4gICAgYW5pb25Db3VudCxcbiAgICBpc1ZhbGlkTmV1dHJhbDogdHJ1ZSxcbiAgICByZWFzb246ICdCYWxhbmNlZCEgUmVhZHkgdG8gYm9uZCEnLFxuICAgIGZvcm11bGFQbGFpbjogZm10LnBsYWluLFxuICAgIGZvcm11bGFEaXNwbGF5OiBmbXQuZGlzcGxheSxcbiAgICBjb21wb3VuZE5hbWU6IGdldENvbXBvdW5kTmFtZShjRGVmLCBhRGVmKSxcbiAgICBzaW1wbGlmaWVkOiBmbXQuc2ltcGxpZmllZCxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBNSU5FUkFMX0VYSElCSVRTIH0gZnJvbSAnLi4vZGF0YS9jaGVtaXN0cnknO1xuaW1wb3J0IHsgc291bmRNYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgTWluZXJhbEV4aGliaXQsIFNhdmVTdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBHYWxsZXJ5Q2FsbGJhY2tzIHtcbiAgZ2V0U2F2ZTogKCkgPT4gU2F2ZVN0YXRlO1xuICBvblVubG9jazogKGV4aGliaXQ6IE1pbmVyYWxFeGhpYml0LCBwYWlkQ29zdDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkNsb3NlOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FsbGVyeU1vZGFsIHtcbiAgcHJpdmF0ZSBvdmVybGF5OiBIVE1MRWxlbWVudCB8IG51bGw7XG4gIHByaXZhdGUgZ3JpZDogSFRNTEVsZW1lbnQgfCBudWxsO1xuICBwcml2YXRlIGdlbXNFbDogSFRNTEVsZW1lbnQgfCBudWxsO1xuICBwcml2YXRlIHByb2dyZXNzRWw6IEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgcHJpdmF0ZSBjbG9zZUJ0bjogSFRNTEVsZW1lbnQgfCBudWxsO1xuICBwcml2YXRlIGNhbGxiYWNrczogR2FsbGVyeUNhbGxiYWNrcztcbiAgcHJpdmF0ZSBpc09wZW4gPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IEdhbGxlcnlDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLm92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FsbGVyeS1vdmVybGF5Jyk7XG4gICAgdGhpcy5ncmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbGxlcnktZ3JpZCcpO1xuICAgIHRoaXMuZ2Vtc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbGxlcnktZ2Vtcy1jb3VudCcpO1xuICAgIHRoaXMucHJvZ3Jlc3NFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYWxsZXJ5LXByb2dyZXNzLXRleHQnKTtcbiAgICB0aGlzLmNsb3NlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbGxlcnktY2xvc2UtYnRuJyk7XG5cbiAgICB0aGlzLmNsb3NlQnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5vdmVybGF5Py5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMub3ZlcmxheSkge1xuICAgICAgICBzb3VuZE1hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5jbG9zZSgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG9wZW4oKTogdm9pZCB7XG4gICAgdGhpcy5pc09wZW4gPSB0cnVlO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gICAgdGhpcy5vdmVybGF5Py5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2UoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmlzT3BlbikgcmV0dXJuO1xuICAgIHRoaXMuaXNPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5vdmVybGF5Py5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25DbG9zZSgpO1xuICB9XG5cbiAgcHVibGljIGdldCBvcGVuU3RhdGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuaXNPcGVuO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZ3JpZCB8fCAhdGhpcy5nZW1zRWwgfHwgIXRoaXMucHJvZ3Jlc3NFbCkgcmV0dXJuO1xuICAgIGNvbnN0IHNhdmUgPSB0aGlzLmNhbGxiYWNrcy5nZXRTYXZlKCk7XG4gICAgdGhpcy5nZW1zRWwudGV4dENvbnRlbnQgPSBgXHUyNUM2ICR7c2F2ZS5nZW1zfWA7XG4gICAgdGhpcy5wcm9ncmVzc0VsLnRleHRDb250ZW50ID0gYCR7c2F2ZS51bmxvY2tlZEV4aGliaXRzLmxlbmd0aH0gLyAke01JTkVSQUxfRVhISUJJVFMubGVuZ3RofSBFeGhpYml0c2A7XG5cbiAgICB0aGlzLmdyaWQuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IGV4IG9mIE1JTkVSQUxfRVhISUJJVFMpIHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gc2F2ZS51bmxvY2tlZEV4aGliaXRzLmluY2x1ZGVzKGV4LmlkKTtcbiAgICAgIGNvbnN0IHN5bnRoZXNpemVkID0gc2F2ZS5zeW50aGVzaXplZEZvcm11bGFzLmluY2x1ZGVzKGV4LmZvcm11bGFQbGFpbik7XG4gICAgICBjb25zdCBmaW5hbENvc3QgPSBzeW50aGVzaXplZCA/IE1hdGguY2VpbChleC5jb3N0ICogMC41KSA6IGV4LmNvc3Q7XG4gICAgICBjb25zdCBjYW5BZmZvcmQgPSBzYXZlLmdlbXMgPj0gZmluYWxDb3N0O1xuXG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGBleGhpYml0LWNhcmQgJHt1bmxvY2tlZCA/ICd1bmxvY2tlZCcgOiAnbG9ja2VkJ31gO1xuXG4gICAgICBjb25zdCBzcHJpdGVCb3ggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHNwcml0ZUJveC5jbGFzc05hbWUgPSAnZXhoaWJpdC1zcHJpdGUtYm94JztcblxuICAgICAgY29uc3Qgc3ByaXRlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBzcHJpdGUuY2xhc3NOYW1lID0gJ2V4aGliaXQtc3ByaXRlJztcbiAgICAgIC8vIDR4MSBob3Jpem9udGFsIHNwcml0ZXNoZWV0OiBiYWNrZ3JvdW5kLXNpemUgNDAwJSAxMDAlLCBwb3NpdGlvbiBmcmFtZUluZGV4ICogMzMuMzMzJVxuICAgICAgY29uc3QgYmdQb3NYID0gZXguZnJhbWVJbmRleCA9PT0gMCA/ICcwJScgOiBgJHsoZXguZnJhbWVJbmRleCAvIDMpICogMTAwfSVgO1xuICAgICAgc3ByaXRlLnN0eWxlLmJhY2tncm91bmRJbWFnZSA9IGB1cmwoJyR7ZXguc2hlZXRVcmx9JylgO1xuICAgICAgc3ByaXRlLnN0eWxlLmJhY2tncm91bmRTaXplID0gJzQwMCUgMTAwJSc7XG4gICAgICBzcHJpdGUuc3R5bGUuYmFja2dyb3VuZFBvc2l0aW9uID0gYCR7YmdQb3NYfSA1MCVgO1xuICAgICAgc3ByaXRlQm94LmFwcGVuZENoaWxkKHNwcml0ZSk7XG5cbiAgICAgIGNvbnN0IG5hbWVFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgbmFtZUVsLmNsYXNzTmFtZSA9ICdleGhpYml0LW5hbWUnO1xuICAgICAgbmFtZUVsLnRleHRDb250ZW50ID0gZXgubWluZXJhbE5hbWU7XG5cbiAgICAgIGNvbnN0IGZvcm11bGFFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZm9ybXVsYUVsLmNsYXNzTmFtZSA9ICdleGhpYml0LWZvcm11bGEnO1xuICAgICAgZm9ybXVsYUVsLnRleHRDb250ZW50ID0gYCR7ZXguZm9ybXVsYURpc3BsYXl9IFx1MDBCNyAke2V4LmNvbXBvdW5kTmFtZX1gO1xuXG4gICAgICBjb25zdCBjaGVtRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNoZW1FbC5jbGFzc05hbWUgPSAnZXhoaWJpdC1jaGVtJztcbiAgICAgIGNoZW1FbC50ZXh0Q29udGVudCA9IGV4LmZhY3Q7XG5cbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoc3ByaXRlQm94KTtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQobmFtZUVsKTtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoZm9ybXVsYUVsKTtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoY2hlbUVsKTtcblxuICAgICAgaWYgKHVubG9ja2VkKSB7XG4gICAgICAgIGNvbnN0IHRhZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICB0YWcuY2xhc3NOYW1lID0gJ2V4aGliaXQtdW5sb2NrZWQtdGFnJztcbiAgICAgICAgdGFnLnRleHRDb250ZW50ID0gJ1x1MjYwNSBPTiBESVNQTEFZJztcbiAgICAgICAgY2FyZC5hcHBlbmRDaGlsZCh0YWcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgaWYgKHN5bnRoZXNpemVkKSB7XG4gICAgICAgICAgY29uc3Qgbm90ZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICAgIG5vdGUuY2xhc3NOYW1lID0gJ2V4aGliaXQtZGlzY291bnQtbm90ZSc7XG4gICAgICAgICAgbm90ZS50ZXh0Q29udGVudCA9ICdTeW50aGVzaXplZCEgNTAlIE9mZic7XG4gICAgICAgICAgY2FyZC5hcHBlbmRDaGlsZChub3RlKTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdleGhpYml0LWFjdGlvbi1idG4nO1xuICAgICAgICBidG4uZGlzYWJsZWQgPSAhY2FuQWZmb3JkO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBjYW5BZmZvcmQgPyBgVU5MT0NLIFx1MjVDNiAke2ZpbmFsQ29zdH1gIDogYE5FRUQgXHUyNUM2ICR7ZmluYWxDb3N0fWA7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBpZiAoc2F2ZS5nZW1zIDwgZmluYWxDb3N0KSByZXR1cm47XG4gICAgICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ3VubG9jaycpO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVW5sb2NrKGV4LCBmaW5hbENvc3QpO1xuICAgICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICAgIH0pO1xuICAgICAgICBjYXJkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZ3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBzb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBNSU5FUkFMX0VYSElCSVRTIH0gZnJvbSAnLi4vZGF0YS9jaGVtaXN0cnknO1xuaW1wb3J0IHsgU2F2ZVN0YXRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgVGl0bGVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGFkITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG1hdGNobWFrZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIHdhbmRHbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGFyY0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmbG9hdGluZ0lvbnM6IEFycmF5PHtcbiAgICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gICAgYmFzZUFuZ2xlOiBudW1iZXI7XG4gICAgcmFkaXVzOiBudW1iZXI7XG4gICAgc3BlZWQ6IG51bWJlcjtcbiAgfT4gPSBbXTtcbiAgcHJpdmF0ZSB0aXRsZUdyb3VwITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0aXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdWJ0aXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwbGF5QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBwbGF5QnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGxheUJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmFkZ2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGl0bGVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuZmxvYXRpbmdJb25zID0gW107XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSh3IC8gMiwgaCAvIDIsICdjcnlzdGFsX2Zsb29yJykuc2V0RGVwdGgoMCk7XG4gICAgLy8gU3VidGxlIGRhcmsgcmFkaWFsIHZpZ25ldHRlIG92ZXJsYXkgZm9yIGNyeXN0YWwgY2xhcml0eVxuICAgIHRoaXMuYXJjR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcblxuICAgIHRoaXMucGFkID0gdGhpcy5hZGQuaW1hZ2UodyAvIDIsIGggKiAwLjU2LCAnY3J5c3RhbF9wYWQnKS5zZXREZXB0aCgyKS5zZXRBbHBoYSgwLjkyKTtcblxuICAgIC8vIEZsb2F0aW5nIHNob3djYXNlIGlvbiBiYWRnZXMgb3JiaXRpbmcgdGhlIHBhZFxuICAgIGNvbnN0IHNob3djYXNlID0gW1xuICAgICAgeyBsYWJlbDogJ05hXHUyMDdBJywga2luZDogJ2NhdGlvbicgYXMgY29uc3QgfSxcbiAgICAgIHsgbGFiZWw6ICdDbFx1MjA3QicsIGtpbmQ6ICdhbmlvbicgYXMgY29uc3QgfSxcbiAgICAgIHsgbGFiZWw6ICdDYVx1MDBCMlx1MjA3QScsIGtpbmQ6ICdjYXRpb24nIGFzIGNvbnN0IH0sXG4gICAgICB7IGxhYmVsOiAnT1x1MDBCMlx1MjA3QicsIGtpbmQ6ICdhbmlvbicgYXMgY29uc3QgfSxcbiAgICAgIHsgbGFiZWw6ICdBbFx1MDBCM1x1MjA3QScsIGtpbmQ6ICdjYXRpb24nIGFzIGNvbnN0IH0sXG4gICAgICB7IGxhYmVsOiAnTlx1MDBCM1x1MjA3QicsIGtpbmQ6ICdhbmlvbicgYXMgY29uc3QgfSxcbiAgICBdO1xuXG4gICAgc2hvd2Nhc2UuZm9yRWFjaCgoaXRlbSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKHcgLyAyLCBoIC8gMikuc2V0RGVwdGgoNSk7XG4gICAgICBjb25zdCBnZW0gPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgaXRlbS5raW5kID09PSAnY2F0aW9uJyA/ICdjYXRpb25fZ2VtJyA6ICdhbmlvbl9nZW0nKVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoNjQsIDY0KTtcbiAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMSwgaXRlbS5sYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcyMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICAgIHN0cm9rZTogJyMxMjA4MjYnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgYy5hZGQoW2dlbSwgYmFkZ2VdKTtcbiAgICAgIHRoaXMuZmxvYXRpbmdJb25zLnB1c2goe1xuICAgICAgICBjb250YWluZXI6IGMsXG4gICAgICAgIGJhc2VBbmdsZTogKGlkeCAvIHNob3djYXNlLmxlbmd0aCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgcmFkaXVzOiAxNzAsXG4gICAgICAgIHNwZWVkOiAwLjQ1LFxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLndhbmRHbG93ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh3IC8gMiwgaCAvIDIsICdzcGFya19kb3QnKVxuICAgICAgLnNldERlcHRoKDYpXG4gICAgICAuc2V0VGludCgweDdkZjlmZilcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldEFscGhhKDAuODUpO1xuXG4gICAgdGhpcy5tYXRjaG1ha2VyID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUodyAvIDIsIGggKiAwLjU0LCAnbWF0Y2htYWtlcl9pZGxlJywgMClcbiAgICAgIC5zZXREZXB0aCg3KVxuICAgICAgLnBsYXkoJ21hdGNobWFrZXJfaG92ZXInKTtcblxuICAgIC8vIFRpdGxlICYgQ1RBIGNvbnRhaW5lclxuICAgIHRoaXMudGl0bGVHcm91cCA9IHRoaXMuYWRkLmNvbnRhaW5lcih3IC8gMiwgaCAvIDIpLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMudGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdJT04gTUFUQ0hNQUtFUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc1NHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlNThmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzFiMGQzOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMTAsXG4gICAgICAgIHNoYWRvdzogeyBvZmZzZXRYOiAwLCBvZmZzZXRZOiA1LCBjb2xvcjogJyMwOTA0MTQnLCBibHVyOiAxMCwgZmlsbDogdHJ1ZSB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc3VidGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdCYWxhbmNlIENhdGlvbnMgKCspICYgQW5pb25zIChcdTIyMTIpIHRvIFplcm8gQ2hhcmdlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNlNWRjZmYnLFxuICAgICAgICBzdHJva2U6ICcjMTIwODI2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHNhdmUgPSB0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZVN0YXRlJykgYXMgU2F2ZVN0YXRlIHwgdW5kZWZpbmVkO1xuICAgIGNvbnN0IHVubG9ja2VkID0gc2F2ZT8udW5sb2NrZWRFeGhpYml0cz8ubGVuZ3RoID8/IDA7XG4gICAgY29uc3QgZ2VtcyA9IHNhdmU/LmdlbXMgPz8gMDtcbiAgICB0aGlzLmJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgMCxcbiAgICAgICAgdW5sb2NrZWQgPiAwIHx8IGdlbXMgPiAwXG4gICAgICAgICAgPyBgXHUyNUM2ICR7Z2Vtc30gR2VtcyAgXHUwMEI3ICAke3VubG9ja2VkfS8ke01JTkVSQUxfRVhISUJJVFMubGVuZ3RofSBNaW5lcmFsIEV4aGliaXRzYFxuICAgICAgICAgIDogJ1N5bnRoZXNpemUgTmV1dHJhbCBDb21wb3VuZHMgXHUwMEI3IFVubG9jayBSYXJlIE1pbmVyYWwgRXhoaWJpdHMnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzhlZWVmZicsXG4gICAgICAgICAgc3Ryb2tlOiAnIzEwMDcyMicsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBUYWN0aWxlIEpld2VsIFBsYXkgQnV0dG9uXG4gICAgdGhpcy5wbGF5QnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMucGxheUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmRyYXdQbGF5QnV0dG9uKGZhbHNlKTtcbiAgICB0aGlzLnBsYXlCdG5MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUExBWScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyOHB4JyxcbiAgICAgICAgY29sb3I6ICcjMWYxMDA1JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5wbGF5QnRuLmFkZChbdGhpcy5wbGF5QnRuQmcsIHRoaXMucGxheUJ0bkxhYmVsXSk7XG4gICAgdGhpcy5wbGF5QnRuLnNldFNpemUoMjIwLCA2Mik7XG4gICAgdGhpcy5wbGF5QnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMucGxheUJ0bi5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICB0aGlzLmRyYXdQbGF5QnV0dG9uKHRydWUpO1xuICAgICAgdGhpcy5wbGF5QnRuLnNldFNjYWxlKDEuMDUpO1xuICAgIH0pO1xuICAgIHRoaXMucGxheUJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhd1BsYXlCdXR0b24oZmFsc2UpO1xuICAgICAgdGhpcy5wbGF5QnRuLnNldFNjYWxlKDEpO1xuICAgIH0pO1xuICAgIHRoaXMucGxheUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50aXRsZUdyb3VwLmFkZChbdGhpcy50aXRsZVRleHQsIHRoaXMuc3VidGl0bGVUZXh0LCB0aGlzLnBsYXlCdG4sIHRoaXMuYmFkZ2VUZXh0XSk7XG5cbiAgICAvLyBBbHNvIGFsbG93IEVudGVyL1NwYWNlIHRvIHN0YXJ0XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuXG4gICAgdGhpcy5sYXlvdXQodywgaCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQbGF5QnV0dG9uKGhvdmVyOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucGxheUJ0bkJnO1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCB3ID0gMjIwO1xuICAgIGNvbnN0IGggPSA2MjtcbiAgICBnLmZpbGxTdHlsZShob3ZlciA/IDB4ZmZlMDY2IDogMHhmZmM4M2QsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxNik7XG4gICAgZy5saW5lU3R5bGUoMywgMHhmZmY1YzIsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE2KTtcbiAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC4yNSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyICsgOCwgLWggLyAyICsgNSwgdyAtIDE2LCBoICogMC4zOCwgMTApO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhcnRlZCkgcmV0dXJuO1xuICAgIHRoaXMuc3RhcnRlZCA9IHRydWU7XG4gICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgc291bmRNYW5hZ2VyLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnUGxheVNjZW5lJyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNTYwO1xuICAgIGNvbnN0IHBhZFNpemUgPSBNYXRoLm1pbih3ICogMC40MiwgaCAqIChjb21wYWN0ID8gMC40NCA6IDAuNDYpLCAzMTApO1xuICAgIGNvbnN0IGNlbnRlclkgPSBjb21wYWN0ID8gaCAqIDAuNDkgOiBoICogMC41MTtcbiAgICB0aGlzLnBhZC5zZXRQb3NpdGlvbih3IC8gMiwgY2VudGVyWSkuc2V0RGlzcGxheVNpemUocGFkU2l6ZSwgcGFkU2l6ZSk7XG5cbiAgICBjb25zdCBtbVNjYWxlID0gKHBhZFNpemUgKiAwLjcyKSAvIDUxMjtcbiAgICB0aGlzLm1hdGNobWFrZXIuc2V0UG9zaXRpb24odyAvIDIsIGNlbnRlclkgLSBwYWRTaXplICogMC4wMykuc2V0U2NhbGUobW1TY2FsZSk7XG4gICAgdGhpcy53YW5kR2xvdy5zZXRQb3NpdGlvbihcbiAgICAgIHRoaXMubWF0Y2htYWtlci54IC0gcGFkU2l6ZSAqIDAuMTYsXG4gICAgICB0aGlzLm1hdGNobWFrZXIueSAtIHBhZFNpemUgKiAwLjA0XG4gICAgKTtcbiAgICB0aGlzLndhbmRHbG93LnNldERpc3BsYXlTaXplKHBhZFNpemUgKiAwLjIyLCBwYWRTaXplICogMC4yMik7XG5cbiAgICBjb25zdCBvcmJpdFIgPSBwYWRTaXplICogKGNvbXBhY3QgPyAwLjU4IDogMC42Mik7XG4gICAgY29uc3QgaW9uU2NhbGUgPSBNYXRoLm1heCgwLjYyLCBNYXRoLm1pbigxLjAyLCBwYWRTaXplIC8gMjkwKSk7XG4gICAgZm9yIChjb25zdCBmaSBvZiB0aGlzLmZsb2F0aW5nSW9ucykge1xuICAgICAgZmkucmFkaXVzID0gb3JiaXRSO1xuICAgICAgZmkuY29udGFpbmVyLnNldFNjYWxlKGlvblNjYWxlKTtcbiAgICB9XG5cbiAgICB0aGlzLnRpdGxlR3JvdXAuc2V0UG9zaXRpb24odyAvIDIsIDApO1xuICAgIGNvbnN0IHRpdGxlU2l6ZSA9IGNvbXBhY3QgPyBNYXRoLm1heCgyNiwgTWF0aC5taW4oMzYsIHcgKiAwLjA1NSkpIDogTWF0aC5tYXgoMzgsIE1hdGgubWluKDU4LCB3ICogMC4wNTUpKTtcbiAgICB0aGlzLnRpdGxlVGV4dC5zZXRGb250U2l6ZSh0aXRsZVNpemUpO1xuICAgIHRoaXMudGl0bGVUZXh0LnNldFBvc2l0aW9uKDAsIGNvbXBhY3QgPyBoICogMC4xIDogaCAqIDAuMTMpO1xuXG4gICAgdGhpcy5zdWJ0aXRsZVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEzIDogMTgpO1xuICAgIHRoaXMuc3VidGl0bGVUZXh0LnNldFdvcmRXcmFwV2lkdGgodyAtIDQwKTtcbiAgICB0aGlzLnN1YnRpdGxlVGV4dC5zZXRQb3NpdGlvbigwLCB0aGlzLnRpdGxlVGV4dC55ICsgKGNvbXBhY3QgPyAzOCA6IDQ4KSk7XG5cbiAgICB0aGlzLnBsYXlCdG4uc2V0UG9zaXRpb24oMCwgY29tcGFjdCA/IGggKiAwLjg0IDogaCAqIDAuODQpO1xuICAgIHRoaXMucGxheUJ0bi5zZXRTY2FsZShjb21wYWN0ID8gMC44MiA6IDEpO1xuXG4gICAgdGhpcy5iYWRnZVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/IDExIDogMTQpO1xuICAgIHRoaXMuYmFkZ2VUZXh0LnNldFBvc2l0aW9uKDAsIHRoaXMucGxheUJ0bi55ICsgKGNvbXBhY3QgPyAzMiA6IDQ4KSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIGNvbnN0IGN4ID0gdGhpcy5wYWQueDtcbiAgICBjb25zdCBjeSA9IHRoaXMucGFkLnk7XG5cbiAgICB0aGlzLnBhZC5yb3RhdGlvbiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuNCkgKiAwLjA2O1xuXG4gICAgZm9yIChjb25zdCBmaSBvZiB0aGlzLmZsb2F0aW5nSW9ucykge1xuICAgICAgY29uc3QgYSA9IGZpLmJhc2VBbmdsZSArIHRoaXMuZWxhcHNlZCAqIGZpLnNwZWVkO1xuICAgICAgZmkuY29udGFpbmVyLnNldFBvc2l0aW9uKGN4ICsgTWF0aC5jb3MoYSkgKiBmaS5yYWRpdXMsIGN5ICsgTWF0aC5zaW4oYSkgKiBmaS5yYWRpdXMgKiAwLjcyKTtcbiAgICB9XG5cbiAgICBjb25zdCBnbG93UHVsc2UgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQuNSk7XG4gICAgdGhpcy53YW5kR2xvdy5zZXRBbHBoYShnbG93UHVsc2UpO1xuXG4gICAgLy8gU3VidGxlIGVsZWN0cm9zdGF0aWMgc2hpbW1lciBhcmNzIGJldHdlZW4gb3Bwb3NpdGUtY2hhcmdlZCBzaG93Y2FzZSBpb25zXG4gICAgdGhpcy5hcmNHZnguY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZmxvYXRpbmdJb25zLmxlbmd0aDsgaSArPSAyKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy5mbG9hdGluZ0lvbnNbaV0uY29udGFpbmVyO1xuICAgICAgY29uc3QgYiA9IHRoaXMuZmxvYXRpbmdJb25zW2kgKyAxXS5jb250YWluZXI7XG4gICAgICB0aGlzLmFyY0dmeC5saW5lU3R5bGUoMiwgMHg5OWYyZmYsIDAuMjUgKyAwLjE1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNSArIGkpKTtcbiAgICAgIHRoaXMuYXJjR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5hcmNHZngubW92ZVRvKGEueCwgYS55KTtcbiAgICAgIGNvbnN0IG1pZFggPSAoYS54ICsgYi54KSAvIDIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxMiArIGkpICogMTA7XG4gICAgICBjb25zdCBtaWRZID0gKGEueSArIGIueSkgLyAyICsgTWF0aC5jb3ModGhpcy5lbGFwc2VkICogMTEgKyBpKSAqIDEwO1xuICAgICAgdGhpcy5hcmNHZngubGluZVRvKG1pZFgsIG1pZFkpO1xuICAgICAgdGhpcy5hcmNHZngubGluZVRvKGIueCwgYi55KTtcbiAgICAgIHRoaXMuYXJjR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMucmVnaXN0cnkuZ2V0KCdzYXZlU3RhdGUnKSBhcyBTYXZlU3RhdGUgfCB1bmRlZmluZWQ7XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGdlbXM6IHNhdmU/LmdlbXMgPz8gMCxcbiAgICAgIHN0cmVhazogMCxcbiAgICAgIG5ldENoYXJnZTogMCxcbiAgICAgIHBhZENvdW50OiAwLFxuICAgICAgdW5sb2NrZWRDb3VudDogc2F2ZT8udW5sb2NrZWRFeGhpYml0cz8ubGVuZ3RoID8/IDAsXG4gICAgICBnYWxsZXJ5T3BlbjogZmFsc2UsXG4gICAgICB0YXJnZXRGb3JtdWxhOiAnJyxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQodGhpcy5tYXRjaG1ha2VyLngpLCB5OiBNYXRoLnJvdW5kKHRoaXMubWF0Y2htYWtlci55KSB9LFxuICAgIH07XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFVQSxPQUFDLFdBQVc7QUFFVjtBQVNBLFlBQUlBLGdCQUFlLFdBQVc7QUFDNUIsZUFBSyxLQUFLO0FBQUEsUUFDWjtBQUNBLFFBQUFBLGNBQWEsWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFLdkIsTUFBTSxXQUFXO0FBQ2YsZ0JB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QUFJLE1BQU0sUUFBUSxNQUFNLE1BQU0sWUFBWSxRQUFRLEdBQUcsYUFBYSxjQUFNLE1BQU0sVUFBVSxNQUFNLFNBQVM7QUFBQSxJQUM3RyxJQUFJLEVBQUUsSUFBSSxNQUFNLFFBQVEsTUFBTSxNQUFNLGFBQWEsUUFBUSxHQUFHLGFBQWEsY0FBTSxNQUFNLFVBQVUsTUFBTSxTQUFTO0FBQUEsSUFFOUcsSUFBSSxFQUFFLElBQUksTUFBTSxRQUFRLE1BQU0sTUFBTSxZQUFZLFFBQVEsSUFBSSxhQUFhLFVBQUssTUFBTSxTQUFTLE1BQU0sUUFBUztBQUFBLElBQzVHLEdBQUksRUFBRSxJQUFJLEtBQU0sUUFBUSxLQUFNLE1BQU0sWUFBWSxRQUFRLElBQUksYUFBYSxVQUFLLE1BQU0sU0FBUyxNQUFNLFFBQVM7QUFBQSxJQUM1RyxJQUFJLEVBQUUsSUFBSSxNQUFNLFFBQVEsTUFBTSxNQUFNLFdBQVcsUUFBUSxJQUFJLGFBQWEsVUFBSyxNQUFNLFNBQVMsTUFBTSxRQUFTO0FBQUEsSUFDM0csR0FBSSxFQUFFLElBQUksS0FBTSxRQUFRLEtBQU0sTUFBTSxTQUFTLFFBQVEsSUFBSSxhQUFhLGNBQU0sTUFBTSxTQUFTLE1BQU0sUUFBUztBQUFBLElBQzFHLEdBQUksRUFBRSxJQUFJLEtBQU0sUUFBUSxLQUFNLE1BQU0sV0FBVyxRQUFRLElBQUksYUFBYSxjQUFNLE1BQU0sU0FBUyxNQUFNLFFBQVM7QUFBQSxJQUM1RyxHQUFJLEVBQUUsSUFBSSxLQUFNLFFBQVEsS0FBTSxNQUFNLFdBQVcsUUFBUSxJQUFJLGFBQWEsY0FBTSxNQUFNLFNBQVMsTUFBTSxRQUFTO0FBQUEsSUFDNUcsR0FBSSxFQUFFLElBQUksS0FBTSxRQUFRLEtBQU0sTUFBTSxhQUFhLFFBQVEsSUFBSSxhQUFhLGNBQU0sTUFBTSxTQUFTLE1BQU0sUUFBUztBQUFBLEVBQ2hIO0FBRU8sTUFBTSxhQUFhLENBQUMsTUFBTSxLQUFLLE1BQU0sTUFBTSxNQUFNLE1BQU0sSUFBSTtBQUMzRCxNQUFNLFlBQVksQ0FBQyxNQUFNLEtBQUssTUFBTSxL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QUFXLENBQUMsRUFBRTtBQUFBLE1BQy9FO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBUGhTQSxNQUFNLFNBQXVDO0FBQUEsSUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixPQUFPLE9BQU87QUFBQSxJQUNkLFFBQVEsT0FBTztBQUFBLElBQ2YsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLElBQzNCO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxjQUFjO0FBQUEsTUFDZCxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0EsT0FBTyxDQUFDLFdBQVcsWUFBWSxTQUFTO0FBQUEsRUFDMUM7QUFFQSxNQUFNLGFBQWEsSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUd6QyxhQUFXLE9BQU8sS0FBSyxlQUFBQSxRQUFPLEtBQUssT0FBTyxPQUFPLE1BQU07QUFDckQsVUFBTSxTQUFTLFdBQVc7QUFDMUIsUUFBSSxRQUFRO0FBQ1YsYUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxVQUFFLGVBQWU7QUFBQSxNQUNuQixDQUFDO0FBQUEsSUFDSDtBQUFBLEVBQ0YsQ0FBQztBQUdELFNBQU8sT0FBTztBQUFBLElBQ1osT0FBTztBQUFBLE1BQ0wsUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLE1BQ1YsZUFBZTtBQUFBLE1BQ2YsYUFBYTtBQUFBLE1BQ2IsZUFBZTtBQUFBLE1BQ2YsT0FBTztBQUFBLE1BQ1AsUUFBUSxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxJQUN2QjtBQUFBLElBQ0EsSUFBSSxTQUF1QjtBQUN6QixZQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELFlBQU0sS0FBTSxVQUFVLE1BQVE7QUFDOUIsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsbUJBQVcsS0FBSyxZQUFZLElBQUksSUFBSSxJQUFJLElBQUksRUFBRTtBQUFBLE1BQ2hEO0FBQUEsSUFDRjtBQUFBLElBQ0EsUUFBYztBQUNaLGlCQUFXLEtBQUssTUFBTTtBQUFBLElBQ3hCO0FBQUEsSUFDQSxTQUFlO0FBQ2IsaUJBQVcsS0FBSyxLQUFLO0FBQUEsSUFDdkI7QUFBQSxFQUNGOyIsCiAgIm5hbWVzIjogWyJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgImUiLCAiaSIsICJIb3dsIiwgIlNvdW5kIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
