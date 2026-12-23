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

  // ../tmp/pf-build-phaser-shim-3Prmt4/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-3Prmt4/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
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
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var AudioManager = class {
    bgm = null;
    sfx = {};
    muted = false;
    unlocked = false;
    constructor() {
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/lab_bgm.mp3"],
        loop: true,
        volume: 0.28,
        preload: true
      });
      const sfxConfigs = {
        draw: { file: "assets/audio/sfx_draw.wav", volume: 0.52 },
        drop: { file: "assets/audio/sfx_drop.wav", volume: 0.55 },
        precipitate: { file: "assets/audio/sfx_precipitate.wav", volume: 0.65 },
        clear_nr: { file: "assets/audio/sfx_clear_nr.wav", volume: 0.45 },
        chime_correct: { file: "assets/audio/sfx_chime_correct.wav", volume: 0.72 },
        error: { file: "assets/audio/sfx_error.wav", volume: 0.55 },
        restock: { file: "assets/audio/sfx_restock.wav", volume: 0.58 },
        click: { file: "assets/audio/sfx_click.wav", volume: 0.36 }
      };
      Object.keys(sfxConfigs).forEach((key) => {
        const cfg = sfxConfigs[key];
        this.sfx[key] = new import_howler.Howl({
          src: [cfg.file],
          volume: cfg.volume,
          preload: true
        });
      });
    }
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          import_howler.Howler.ctx.resume().catch(() => {
          });
        }
        if (!this.muted && this.bgm && !this.bgm.playing()) {
          this.bgm.play();
        }
      } catch {
      }
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(muted);
      if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    play(name) {
      if (this.muted) return;
      if (!this.unlocked) {
        this.unlock();
      }
      try {
        this.sfx[name]?.play();
      } catch {
      }
    }
  };

  // src/chemistry.ts
  var TUBE_LABELS = ["A", "B", "C", "D", "E", "F"];
  var COMPOUND_POOL = {
    AgNO3: {
      id: "AgNO3",
      formula: "AgNO\u2083",
      name: "Silver nitrate",
      cation: "Ag+",
      anion: "NO3-"
    },
    NaCl: {
      id: "NaCl",
      formula: "NaCl",
      name: "Sodium chloride",
      cation: "Na+",
      anion: "Cl-"
    },
    PbNO3_2: {
      id: "PbNO3_2",
      formula: "Pb(NO\u2083)\u2082",
      name: "Lead(II) nitrate",
      cation: "Pb2+",
      anion: "NO3-"
    },
    KI: {
      id: "KI",
      formula: "KI",
      name: "Potassium iodide",
      cation: "K+",
      anion: "I-"
    },
    CuSO4: {
      id: "CuSO4",
      formula: "CuSO\u2084",
      name: "Copper(II) sulfate",
      cation: "Cu2+",
      anion: "SO4_2-"
    },
    NaOH: {
      id: "NaOH",
      formula: "NaOH",
      name: "Sodium hydroxide",
      cation: "Na+",
      anion: "OH-"
    },
    BaCl2: {
      id: "BaCl2",
      formula: "BaCl\u2082",
      name: "Barium chloride",
      cation: "Ba2+",
      anion: "Cl-"
    },
    Na2SO4: {
      id: "Na2SO4",
      formula: "Na\u2082SO\u2084",
      name: "Sodium sulfate",
      cation: "Na+",
      anion: "SO4_2-"
    },
    Na2CO3: {
      id: "Na2CO3",
      formula: "Na\u2082CO\u2083",
      name: "Sodium carbonate",
      cation: "Na+",
      anion: "CO3_2-"
    },
    CaCl2: {
      id: "CaCl2",
      formula: "CaCl\u2082",
      name: "Calcium chloride",
      cation: "Ca2+",
      anion: "Cl-"
    },
    CuNO3_2: {
      id: "CuNO3_2",
      formula: "Cu(NO\u2083)\u2082",
      name: "Copper(II) nitrate",
      cation: "Cu2+",
      anion: "NO3-"
    }
  };
  var INSOLUBLE_PRODUCTS = {
    // Halides (Cl-, I-) with Ag+, Pb2+
    "Ag+|Cl-": { formula: "AgCl(s)", color: "WHITE" },
    "Pb2+|Cl-": { formula: "PbCl\u2082(s)", color: "WHITE" },
    "Pb2+|I-": { formula: "PbI\u2082(s)", color: "YELLOW" },
    "Ag+|I-": { formula: "AgI(s)", color: "YELLOW" },
    // Sulfates (SO4 2-) with Ba2+, Pb2+, Ca2+
    "Ba2+|SO4_2-": { formula: "BaSO\u2084(s)", color: "WHITE" },
    "Pb2+|SO4_2-": { formula: "PbSO\u2084(s)", color: "WHITE" },
    "Ca2+|SO4_2-": { formula: "CaSO\u2084(s)", color: "WHITE" },
    // Hydroxides (OH-) insoluble except Na+, K+, Ba2+
    "Cu2+|OH-": { formula: "Cu(OH)\u2082(s)", color: "BLUE" },
    "Pb2+|OH-": { formula: "Pb(OH)\u2082(s)", color: "WHITE" },
    "Ca2+|OH-": { formula: "Ca(OH)\u2082(s)", color: "WHITE" },
    "Ag+|OH-": { formula: "Ag\u2082O(s)", color: "BROWN" },
    // Carbonates (CO3 2-) insoluble except Na+, K+
    "Ca2+|CO3_2-": { formula: "CaCO\u2083(s)", color: "WHITE" },
    "Ba2+|CO3_2-": { formula: "BaCO\u2083(s)", color: "WHITE" },
    "Pb2+|CO3_2-": { formula: "PbCO\u2083(s)", color: "WHITE" },
    "Ag+|CO3_2-": { formula: "Ag\u2082CO\u2083(s)", color: "YELLOW" },
    "Cu2+|CO3_2-": { formula: "CuCO\u2083(s)", color: "BLUE" }
  };
  var COLOR_META = {
    NR: {
      label: "No Reaction (Clear)",
      shortCode: "NR",
      tintHex: 9741240,
      cssColor: "rgba(148, 163, 184, 0.35)"
    },
    WHITE: {
      label: "White Precipitate",
      shortCode: "W",
      tintHex: 16317180,
      cssColor: "#f8fafc"
    },
    YELLOW: {
      label: "Bright Yellow Precipitate",
      shortCode: "Y",
      tintHex: 16436245,
      cssColor: "#facc15"
    },
    BLUE: {
      label: "Deep Blue Precipitate",
      shortCode: "B",
      tintHex: 2450411,
      cssColor: "#2563eb"
    },
    BROWN: {
      label: "Dark Brown Precipitate",
      shortCode: "Br",
      tintHex: 9584654,
      cssColor: "#b45309"
    }
  };
  function mixCompounds(idA, idB) {
    const a = COMPOUND_POOL[idA];
    const b = COMPOUND_POOL[idB];
    if (!a || !b || idA === idB) {
      const meta2 = COLOR_META.NR;
      return {
        hasPrecipitate: false,
        color: "NR",
        precipitateFormula: "",
        colorLabel: meta2.label,
        shortCode: meta2.shortCode,
        tintHex: meta2.tintHex,
        cssColor: meta2.cssColor
      };
    }
    const p1 = INSOLUBLE_PRODUCTS[`${a.cation}|${b.anion}`];
    const p2 = INSOLUBLE_PRODUCTS[`${b.cation}|${a.anion}`];
    const found = [];
    if (p1) found.push(p1);
    if (p2) found.push(p2);
    if (found.length === 0) {
      const meta2 = COLOR_META.NR;
      return {
        hasPrecipitate: false,
        color: "NR",
        precipitateFormula: "",
        colorLabel: meta2.label,
        shortCode: meta2.shortCode,
        tintHex: meta2.tintHex,
        cssColor: meta2.cssColor
      };
    }
    const priority = {
      NR: 0,
      WHITE: 1,
      BROWN: 2,
      BLUE: 3,
      YELLOW: 4
    };
    found.sort((x, y) => priority[y.color] - priority[x.color]);
    const dominant = found[0];
    const formulas = found.map((f) => f.formula).join(" + ");
    const meta = COLOR_META[dominant.color];
    return {
      hasPrecipitate: true,
      color: dominant.color,
      precipitateFormula: formulas,
      colorLabel: meta.label,
      shortCode: meta.shortCode,
      tintHex: meta.tintHex,
      cssColor: meta.cssColor
    };
  }
  var PERMUTATIONS_6 = (() => {
    const result = [];
    const perm = (arr, l) => {
      if (l === arr.length) {
        result.push(arr.slice());
        return;
      }
      for (let i = l; i < arr.length; i++) {
        [arr[l], arr[i]] = [arr[i], arr[l]];
        perm(arr, l + 1);
        [arr[l], arr[i]] = [arr[i], arr[l]];
      }
    };
    perm([0, 1, 2, 3, 4, 5], 0);
    return result;
  })();
  function isUniquelySolvable(compoundIds) {
    if (compoundIds.length !== 6) return false;
    const matrix = Array.from(
      { length: 6 },
      (_, i) => Array.from(
        { length: 6 },
        (_2, j) => i === j ? "NR" : mixCompounds(compoundIds[i], compoundIds[j]).color
      )
    );
    let automorphisms = 0;
    for (let pIdx = 0; pIdx < PERMUTATIONS_6.length; pIdx++) {
      const p = PERMUTATIONS_6[pIdx];
      let matches = true;
      for (let i = 0; i < 6 && matches; i++) {
        for (let j = i + 1; j < 6; j++) {
          if (matrix[i][j] !== matrix[p[i]][p[j]]) {
            matches = false;
            break;
          }
        }
      }
      if (matches) {
        automorphisms++;
        if (automorphisms > 1) return false;
      }
    }
    return automorphisms === 1;
  }
  var CURATED_CASES = [
    {
      caseNumber: 1,
      title: "The Iconic Six",
      compoundIds: ["AgNO3", "NaCl", "PbNO3_2", "KI", "CuSO4", "NaOH"]
    },
    {
      caseNumber: 2,
      title: "Sulfate Trail",
      compoundIds: ["AgNO3", "BaCl2", "CuSO4", "NaOH", "KI", "Na2SO4"]
    },
    {
      caseNumber: 3,
      title: "Heavy Metal Panel",
      compoundIds: ["PbNO3_2", "BaCl2", "Na2SO4", "KI", "CuNO3_2", "NaOH"]
    },
    {
      caseNumber: 4,
      title: "Carbonate Evidence",
      compoundIds: ["AgNO3", "Na2CO3", "CaCl2", "CuSO4", "KI", "NaOH"]
    },
    {
      caseNumber: 5,
      title: "Crime-Lab Finale",
      compoundIds: ["PbNO3_2", "AgNO3", "BaCl2", "CuSO4", "Na2CO3", "KI"]
    }
  ];
  var ALL_COMPOUND_IDS = Object.keys(COMPOUND_POOL);
  function shuffleArray(items) {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function generateRandomCase(caseNumber) {
    const titles = [
      "Cold-Case Reagent Rack",
      "Evidence Locker Audit",
      "Unlabeled Assay",
      "Forensic Blind Test",
      "Toxicology Sweep",
      "Trace Ion Mystery"
    ];
    const title = titles[(caseNumber - 1) % titles.length];
    for (let attempt = 0; attempt < 200; attempt++) {
      const picked = shuffleArray(ALL_COMPOUND_IDS).slice(0, 6);
      if (!isUniquelySolvable(picked)) continue;
      const colors = /* @__PURE__ */ new Set();
      for (let i = 0; i < 6; i++) {
        for (let j = i + 1; j < 6; j++) {
          const c = mixCompounds(picked[i], picked[j]).color;
          if (c !== "NR") colors.add(c);
        }
      }
      if (colors.size >= 2) {
        return { caseNumber, title, compoundIds: picked };
      }
    }
    return {
      caseNumber,
      title,
      compoundIds: CURATED_CASES[0].compoundIds.slice()
    };
  }
  function getCaseDefinition(caseNumber, isEndless) {
    if (!isEndless && caseNumber >= 1 && caseNumber <= CURATED_CASES.length) {
      const base = CURATED_CASES[caseNumber - 1];
      if (isUniquelySolvable(base.compoundIds)) {
        return { ...base, compoundIds: base.compoundIds.slice() };
      }
    }
    return generateRandomCase(caseNumber);
  }

  // src/platform.ts
  var STORAGE_KEY = "precipitate_detective_records_v1";
  var DEFAULT_RECORDS = {
    schemaVersion: 1,
    casesSolvedTotal: 0,
    bestCaseScore: 0,
    bestEndlessScore: 0,
    endlessBestStreak: 0,
    muted: false
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function safeLocalGet(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return memoryFallback.get(key) ?? null;
    }
  }
  function safeLocalSet(key, value) {
    memoryFallback.set(key, value);
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  function sanitizeRecords(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_RECORDS };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      casesSolvedTotal: Number.isFinite(obj.casesSolvedTotal) ? Math.max(0, Number(obj.casesSolvedTotal)) : 0,
      bestCaseScore: Number.isFinite(obj.bestCaseScore) ? Math.max(0, Number(obj.bestCaseScore)) : 0,
      bestEndlessScore: Number.isFinite(obj.bestEndlessScore) ? Math.max(0, Number(obj.bestEndlessScore)) : 0,
      endlessBestStreak: Number.isFinite(obj.endlessBestStreak) ? Math.max(0, Number(obj.endlessBestStreak)) : 0,
      muted: Boolean(obj.muted)
    };
  }
  var PlatformAdapter = class {
    records = { ...DEFAULT_RECORDS };
    unsubscribeAutoSave = null;
    getRecords() {
      return { ...this.records };
    }
    async hydrate() {
      try {
        const storage = window.pillowfort?.storage;
        if (storage) {
          const loaded = await Promise.race([
            storage.get(STORAGE_KEY, DEFAULT_RECORDS),
            new Promise((resolve) => setTimeout(() => resolve(null), 1200))
          ]);
          this.records = sanitizeRecords(loaded);
        } else {
          this.records = sanitizeRecords(safeLocalGet(STORAGE_KEY));
        }
      } catch {
        this.records = { ...DEFAULT_RECORDS };
      }
      return this.getRecords();
    }
    registerAutoSave() {
      const storage = window.pillowfort?.storage;
      if (storage?.onAutoSave && !this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave = storage.onAutoSave(
          () => ({ [STORAGE_KEY]: this.records }),
          { intervalMs: 15e3 }
        );
      }
    }
    async saveRecords(patch) {
      this.records = sanitizeRecords({ ...this.records, ...patch });
      try {
        const storage = window.pillowfort?.storage;
        if (storage) {
          await storage.set(STORAGE_KEY, this.records);
        } else {
          safeLocalSet(STORAGE_KEY, this.records);
        }
      } catch {
      }
      return this.getRecords();
    }
    destroy() {
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    }
  };

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var LabScene = class extends import_phaser.default.Scene {
    eventsBus;
    bgImage;
    benchGraphics;
    flashOverlay;
    rackBg;
    plateBg;
    headerTexts = [];
    mirrorZones = [];
    tubeVisuals = [];
    wellVisuals = /* @__PURE__ */ new Map();
    pipetteContainer;
    pipetteSprite;
    pipetteDropBead;
    pipetteTag;
    tubes = [];
    wells = /* @__PURE__ */ new Map();
    assignments = [null, null, null, null, null, null];
    selectedTube = null;
    isPlaying = false;
    isAnimatingQuickMix = false;
    // Layout cache
    benchRect = { x: 0, y: 0, w: 800, h: 600 };
    tubePositions = [];
    wellCellSize = 56;
    vialSize = 64;
    // Pointer tracking for smooth pipette glide
    pointerTarget = { x: 400, y: 300 };
    pointerActive = false;
    constructor() {
      super({ key: "LabScene" });
    }
    init(data) {
      if (data?.bus) {
        this.eventsBus = data.bus;
      }
      this.selectedTube = null;
      this.isAnimatingQuickMix = false;
      this.pointerActive = false;
    }
    preload() {
      this.load.image("lab_bench", "assets/backgrounds/lab_bench.png");
      this.load.image("test_tube_vial", "assets/sprites/test_tube_vial.png");
      this.load.image("micropipette", "assets/sprites/micropipette.png");
      this.load.image("spot_plate_well", "assets/sprites/spot_plate_well.png");
      this.load.image("precipitate_cloud", "assets/sprites/precipitate_cloud.png");
    }
    create() {
      if (!this.textures.exists("spark_dot")) {
        const g = this.add.graphics();
        g.fillStyle(16777215, 1);
        g.fillCircle(8, 8, 7);
        g.generateTexture("spark_dot", 16, 16);
        g.destroy();
      }
      this.bgImage = this.add.image(0, 0, "lab_bench").setOrigin(0.5).setDepth(0);
      this.benchGraphics = this.add.graphics().setDepth(1);
      this.rackBg = this.add.graphics().setDepth(2);
      this.plateBg = this.add.graphics().setDepth(2);
      this.createTubeVisuals();
      this.createWellVisuals();
      this.createPipetteVisual();
      this.flashOverlay = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 3718648, 0).setOrigin(0, 0).setDepth(50);
      this.input.on("pointermove", (pointer) => {
        if (!this.isPlaying || this.isAnimatingQuickMix) return;
        if (pointer.x < this.benchRect.x + this.benchRect.w + 10) {
          this.pointerActive = true;
          this.pointerTarget.x = pointer.x;
          this.pointerTarget.y = pointer.y;
        }
      });
      this.input.keyboard?.on("keydown", (ev) => {
        if (!this.isPlaying || this.isAnimatingQuickMix) return;
        const key = ev.key.toUpperCase();
        const idx = key >= "1" && key <= "6" ? Number(key) - 1 : TUBE_LABELS.indexOf(key);
        if (idx >= 0 && idx < 6) {
          this.handleTubeClick(idx);
        } else if (key === "ESCAPE") {
          this.selectTube(null);
        }
      });
      this.layoutBench(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.eventsBus?.emit("scene:ready");
    }
    handleResize(gameSize) {
      if (!this.scene || !this.bgImage) return;
      this.layoutBench(gameSize.width, gameSize.height);
    }
    createTubeVisuals() {
      this.tubeVisuals = [];
      for (let i = 0; i < 6; i++) {
        const container = this.add.container(0, 0).setDepth(10);
        const glowRing = this.add.circle(0, 0, 38, 3718648, 0).setStrokeStyle(3, 3718648, 0);
        const vialSprite = this.add.image(0, 0, "test_tube_vial").setOrigin(0.5);
        const letterBg = this.add.circle(0, 0, 14, 988970, 0.88).setStrokeStyle(1.5, 9741240, 0.9);
        const letterText = this.add.text(0, 0, TUBE_LABELS[i], {
          fontFamily: "Chakra Petch, sans-serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#f8fafc"
        }).setOrigin(0.5);
        const pips = [];
        for (let p = 0; p < 5; p++) {
          const pip = this.add.circle(0, 0, 3.2, 3718648, 1);
          pips.push(pip);
        }
        const assignedTag = this.add.text(0, 0, "", {
          fontFamily: "Space Mono, monospace",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#e0f2fe",
          backgroundColor: "#0e7490",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5).setVisible(false);
        const hitZone = this.add.zone(0, 0, 74, 88).setOrigin(0.5).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", () => this.handleTubeClick(i));
        hitZone.on("pointerover", () => {
          if (this.isPlaying) {
            this.tweens.add({
              targets: vialSprite,
              scale: this.vialSize / 256 * 1.07,
              duration: 90,
              ease: "Quad.easeOut"
            });
          }
        });
        hitZone.on("pointerout", () => {
          this.tweens.add({
            targets: vialSprite,
            scale: this.vialSize / 256,
            duration: 100,
            ease: "Quad.easeOut"
          });
        });
        container.add([glowRing, vialSprite, letterBg, letterText, ...pips, assignedTag, hitZone]);
        this.tubeVisuals.push({
          index: i,
          container,
          glowRing,
          vialSprite,
          letterBg,
          letterText,
          pips,
          assignedTag,
          hitZone
        });
      }
    }
    createWellVisuals() {
      this.wellVisuals.clear();
      for (let r = 0; r < 6; r++) {
        for (let c = r + 1; c < 6; c++) {
          const key = `${r}-${c}`;
          const container = this.add.container(0, 0).setDepth(8);
          const wellSprite = this.add.image(0, 0, "spot_plate_well").setOrigin(0.5).setTint(6588582).setAlpha(0.62);
          const rimHighlight = this.add.circle(0, 0, 24, 3718648, 0).setStrokeStyle(2.5, 3718648, 0);
          const liquidDisc = this.add.circle(0, 0, 15, 3718648, 0);
          const cloudSprite = this.add.image(0, 0, "precipitate_cloud").setOrigin(0.5).setAlpha(0).setScale(0.01);
          const badgeText = this.add.text(0, 0, `${TUBE_LABELS[r]}${TUBE_LABELS[c]}`, {
            fontFamily: "Space Mono, monospace",
            fontSize: "11px",
            fontStyle: "bold",
            color: "#94a3b8",
            stroke: "#0b131e",
            strokeThickness: 3
          }).setOrigin(0.5);
          const hitZone = this.add.zone(0, 0, 52, 52).setOrigin(0.5).setInteractive({ useHandCursor: true });
          hitZone.on("pointerdown", () => this.handleWellClick(r, c));
          hitZone.on("pointerover", () => {
            if (this.isPlaying) {
              rimHighlight.setStrokeStyle(2.5, 3718648, 0.85);
            }
          });
          hitZone.on("pointerout", () => {
            this.refreshWellVisual(r, c);
          });
          container.add([wellSprite, rimHighlight, liquidDisc, cloudSprite, badgeText, hitZone]);
          this.wellVisuals.set(key, {
            row: r,
            col: c,
            x: 0,
            y: 0,
            container,
            wellSprite,
            rimHighlight,
            liquidDisc,
            cloudSprite,
            badgeText,
            hitZone
          });
        }
      }
    }
    createPipetteVisual() {
      this.pipetteContainer = this.add.container(300, 220).setDepth(35);
      this.pipetteSprite = this.add.image(0, 0, "micropipette").setOrigin(0.04, 0.96).setScale(0.46);
      this.pipetteDropBead = this.add.circle(2, -2, 5, 3718648, 0).setStrokeStyle(1.5, 14742270, 0);
      this.pipetteTag = this.add.text(22, -24, "", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#0b131e",
        backgroundColor: "#38bdf8",
        padding: { x: 5, y: 1 }
      }).setOrigin(0.5).setVisible(false);
      this.pipetteContainer.add([this.pipetteSprite, this.pipetteDropBead, this.pipetteTag]);
    }
    layoutBench(width, height) {
      if (this.bgImage) {
        const bgScale = Math.max(width / 2048, height / 1024);
        this.bgImage.setPosition(width / 2, height / 2).setScale(bgScale);
      }
      if (this.flashOverlay) {
        this.flashOverlay.setSize(width, height);
      }
      const dockWidth = width <= 960 ? 296 : 368;
      const topMargin = width <= 960 ? 48 : 62;
      const bottomMargin = width <= 960 ? 44 : 62;
      const leftMargin = width <= 960 ? 12 : 20;
      const rightMargin = dockWidth + 14;
      const availW = Math.max(260, width - leftMargin - rightMargin);
      const availH = Math.max(220, height - topMargin - bottomMargin);
      this.benchRect = { x: leftMargin, y: topMargin, w: availW, h: availH };
      const rackH = Math.max(72, Math.min(114, availH * 0.24));
      const rackCenterY = topMargin + rackH * 0.48;
      const rackW = Math.min(availW - 12, 620);
      const rackLeft = leftMargin + (availW - rackW) / 2;
      this.vialSize = Math.max(40, Math.min(68, Math.min(rackW / 6.8, rackH * 0.68)));
      this.rackBg.clear();
      this.rackBg.fillStyle(1253422, 0.86);
      this.rackBg.fillRoundedRect(rackLeft, rackCenterY - rackH * 0.44, rackW, rackH * 0.92, 10);
      this.rackBg.lineStyle(1.5, 6583435, 0.5);
      this.rackBg.strokeRoundedRect(rackLeft, rackCenterY - rackH * 0.44, rackW, rackH * 0.92, 10);
      this.tubePositions = [];
      const tubeSpacing = rackW / 6;
      for (let i = 0; i < 6; i++) {
        const tx = rackLeft + tubeSpacing * (i + 0.5);
        const ty = rackCenterY - 4;
        this.tubePositions.push({ x: tx, y: ty });
        const tv = this.tubeVisuals[i];
        if (!tv) continue;
        tv.container.setPosition(tx, ty);
        tv.vialSprite.setScale(this.vialSize / 256);
        tv.glowRing.setRadius(this.vialSize * 0.54);
        tv.letterBg.setRadius(Math.max(10, this.vialSize * 0.22));
        tv.letterText.setFontSize(`${Math.max(11, Math.round(this.vialSize * 0.24))}px`);
        const pipY = this.vialSize * 0.56 + 4;
        const pipGap = Math.max(7, this.vialSize * 0.14);
        tv.pips.forEach((pip, idx) => {
          pip.setPosition((idx - 2) * pipGap, pipY);
          pip.setRadius(Math.max(2.3, this.vialSize * 0.048));
        });
        tv.assignedTag.setPosition(0, -this.vialSize * 0.56 - 4);
        tv.assignedTag.setFontSize(`${width <= 960 ? 9 : 11}px`);
        tv.hitZone.setSize(tubeSpacing * 0.92, rackH * 0.9);
      }
      const plateTop = topMargin + rackH + (width <= 960 ? 6 : 12);
      const plateAvailH = Math.max(160, topMargin + availH - plateTop);
      const plateAvailW = availW - 12;
      const gridCols = 6.75;
      const gridRows = 6.65;
      this.wellCellSize = Math.max(
        28,
        Math.min(72, Math.floor(Math.min(plateAvailW / gridCols, plateAvailH / gridRows)))
      );
      const headerOffset = this.wellCellSize * 0.62;
      const plateW = headerOffset + this.wellCellSize * 6 + 18;
      const plateH = headerOffset + this.wellCellSize * 6 + 14;
      const plateLeft = leftMargin + (availW - plateW) / 2;
      const plateStartY = plateTop + (plateAvailH - plateH) / 2;
      this.headerTexts.forEach((t) => t.destroy());
      this.headerTexts = [];
      this.mirrorZones.forEach((z) => z.destroy());
      this.mirrorZones = [];
      this.plateBg.clear();
      this.plateBg.fillStyle(1055784, 0.84);
      this.plateBg.fillRoundedRect(plateLeft, plateStartY, plateW, plateH, 12);
      this.plateBg.lineStyle(2, 8246268, 0.32);
      this.plateBg.strokeRoundedRect(plateLeft, plateStartY, plateW, plateH, 12);
      const gridOriginX = plateLeft + headerOffset + 8;
      const gridOriginY = plateStartY + headerOffset + 6;
      const headerFontSize = `${Math.max(11, Math.round(this.wellCellSize * 0.28))}px`;
      for (let i = 0; i < 6; i++) {
        const cx = gridOriginX + (i + 0.5) * this.wellCellSize;
        const cy = gridOriginY + (i + 0.5) * this.wellCellSize;
        const colHdr = this.add.text(cx, plateStartY + headerOffset * 0.56, TUBE_LABELS[i], {
          fontFamily: "Chakra Petch, sans-serif",
          fontSize: headerFontSize,
          fontStyle: "bold",
          color: "#7dd3fc"
        }).setOrigin(0.5).setDepth(6);
        const rowHdr = this.add.text(plateLeft + headerOffset * 0.56, cy, TUBE_LABELS[i], {
          fontFamily: "Chakra Petch, sans-serif",
          fontSize: headerFontSize,
          fontStyle: "bold",
          color: "#7dd3fc"
        }).setOrigin(0.5).setDepth(6);
        this.headerTexts.push(colHdr, rowHdr);
        for (let j = 0; j < 6; j++) {
          const cellX = gridOriginX + (j + 0.5) * this.wellCellSize;
          const cellY = gridOriginY + (i + 0.5) * this.wellCellSize;
          if (i === j) {
            this.plateBg.fillStyle(1976635, 0.55);
            this.plateBg.fillCircle(cellX, cellY, this.wellCellSize * 0.16);
          } else if (i > j) {
            this.plateBg.lineStyle(1, 4674921, 0.3);
            this.plateBg.strokeCircle(cellX, cellY, this.wellCellSize * 0.24);
            const mZone = this.add.zone(cellX, cellY, this.wellCellSize * 0.85, this.wellCellSize * 0.85).setOrigin(0.5).setDepth(7).setInteractive({ useHandCursor: true });
            const canonR = j;
            const canonC = i;
            mZone.on("pointerdown", () => this.handleWellClick(canonR, canonC));
            this.mirrorZones.push(mZone);
          }
        }
      }
      const wellSpriteScale = this.wellCellSize * 0.9 / 256;
      const badgeFontSize = `${Math.max(9, Math.round(this.wellCellSize * 0.22))}px`;
      this.wellVisuals.forEach((wv) => {
        const wx = gridOriginX + (wv.col + 0.5) * this.wellCellSize;
        const wy = gridOriginY + (wv.row + 0.5) * this.wellCellSize;
        wv.x = wx;
        wv.y = wy;
        wv.container.setPosition(wx, wy);
        wv.wellSprite.setScale(wellSpriteScale);
        wv.rimHighlight.setRadius(this.wellCellSize * 0.43);
        wv.liquidDisc.setRadius(this.wellCellSize * 0.27);
        wv.badgeText.setFontSize(badgeFontSize);
        wv.hitZone.setSize(this.wellCellSize * 0.92, this.wellCellSize * 0.92);
        const state = this.wells.get(`${wv.row}-${wv.col}`);
        if (state?.result?.hasPrecipitate) {
          wv.cloudSprite.setScale(this.wellCellSize * 0.66 / 256);
        }
      });
      if (this.pipetteSprite) {
        const pipScale = Math.max(0.28, Math.min(0.46, this.wellCellSize / 128));
        this.pipetteSprite.setScale(pipScale);
        if (!this.pointerActive) {
          this.pointerTarget.x = plateLeft + plateW * 0.82;
          this.pointerTarget.y = plateStartY + plateH * 0.78;
          this.pipetteContainer.setPosition(this.pointerTarget.x, this.pointerTarget.y);
        }
      }
    }
    startNewCase(tubes) {
      this.tubes = tubes;
      this.wells.clear();
      for (let r = 0; r < 6; r++) {
        for (let c = r + 1; c < 6; c++) {
          this.wells.set(`${r}-${c}`, { row: r, col: c, drops: [], result: null });
        }
      }
      this.assignments = [null, null, null, null, null, null];
      this.selectedTube = null;
      this.isPlaying = true;
      this.isAnimatingQuickMix = false;
      this.refreshAllVisuals();
    }
    setPlaying(active) {
      this.isPlaying = active;
      if (!active) {
        this.selectTube(null);
      }
    }
    updateAssignments(assignments) {
      this.assignments = assignments.slice();
      this.refreshTubeVisuals();
    }
    restockAllVials() {
      this.tubes.forEach((t) => {
        t.dropsRemaining = t.maxDrops;
      });
      this.refreshTubeVisuals();
      this.triggerFlash(3718648, 0.16);
    }
    washPlate() {
      this.wells.forEach((w) => {
        w.drops = [];
        w.result = null;
      });
      this.wellVisuals.forEach((wv) => {
        if (wv.cloudTween) {
          wv.cloudTween.stop();
          wv.cloudTween = void 0;
        }
        wv.cloudSprite.setAlpha(0).setScale(0.01);
      });
      this.refreshAllVisuals();
      this.triggerFlash(8246268, 0.12);
    }
    getPipettePosition() {
      return {
        x: Math.round(this.pipetteContainer?.x ?? 0),
        y: Math.round(this.pipetteContainer?.y ?? 0)
      };
    }
    getSelectedTube() {
      return this.selectedTube;
    }
    getWellResults() {
      return Array.from(this.wells.values());
    }
    selectTube(index) {
      this.selectedTube = index;
      this.refreshTubeVisuals();
      if (index !== null && this.tubes[index]) {
        this.pipetteDropBead.setFillStyle(3718648, 0.95).setStrokeStyle(1.5, 14742270, 0.95);
        this.pipetteTag.setText(TUBE_LABELS[index]).setVisible(true);
      } else {
        this.pipetteDropBead.setFillStyle(3718648, 0).setStrokeStyle(1.5, 14742270, 0);
        this.pipetteTag.setVisible(false);
      }
      this.eventsBus?.emit("tube:selected", index);
    }
    handleTubeClick(index) {
      if (!this.isPlaying || this.isAnimatingQuickMix) return;
      const tube = this.tubes[index];
      if (!tube) return;
      if (tube.dropsRemaining <= 0) {
        this.eventsBus?.emit("vial:empty", index);
        this.triggerFlash(16478597, 0.14);
        return;
      }
      const pos = this.tubePositions[index];
      if (pos) {
        this.pointerTarget.x = pos.x;
        this.pointerTarget.y = pos.y;
        this.tweens.add({
          targets: this.pipetteContainer,
          x: pos.x,
          y: pos.y,
          duration: 110,
          ease: "Quad.easeOut"
        });
      }
      if (this.selectedTube === index) {
        this.selectTube(null);
        return;
      }
      this.selectTube(index);
      this.eventsBus?.emit("sfx:play", "draw");
      const tv = this.tubeVisuals[index];
      if (tv) {
        this.tweens.add({
          targets: tv.vialSprite,
          scale: this.vialSize / 256 * 1.12,
          yoyo: true,
          duration: 110,
          ease: "Quad.easeOut"
        });
      }
    }
    handleWellClick(r, c) {
      if (!this.isPlaying || this.isAnimatingQuickMix) return;
      const key = `${r}-${c}`;
      const well = this.wells.get(key);
      const wv = this.wellVisuals.get(key);
      if (!well || !wv) return;
      if (well.result) {
        this.eventsBus?.emit("well:inspect", { row: r, col: c, result: well.result });
        this.eventsBus?.emit("sfx:play", "click");
        return;
      }
      if (this.selectedTube !== null && (this.selectedTube === r || this.selectedTube === c)) {
        if (well.drops.includes(this.selectedTube)) {
          const partner = this.selectedTube === r ? c : r;
          this.eventsBus?.emit("well:hint", {
            message: `Well ${TUBE_LABELS[r]}+${TUBE_LABELS[c]} already has Tube ${TUBE_LABELS[this.selectedTube]}. Add Tube ${TUBE_LABELS[partner]}!`
          });
          return;
        }
        const tube = this.tubes[this.selectedTube];
        if (!tube || tube.dropsRemaining <= 0) {
          this.eventsBus?.emit("vial:empty", this.selectedTube);
          this.triggerFlash(16478597, 0.14);
          return;
        }
        this.dispenseDropIntoWell(this.selectedTube, r, c);
        return;
      }
      const needed = [];
      if (!well.drops.includes(r)) needed.push(r);
      if (!well.drops.includes(c)) needed.push(c);
      for (const tid of needed) {
        if (!this.tubes[tid] || this.tubes[tid].dropsRemaining <= 0) {
          this.eventsBus?.emit("vial:empty", tid);
          this.triggerFlash(16478597, 0.14);
          return;
        }
      }
      this.runQuickMixSequence(needed, r, c);
    }
    runQuickMixSequence(neededTubes, r, c) {
      const wv = this.wellVisuals.get(`${r}-${c}`);
      if (!wv || neededTubes.length === 0) return;
      this.isAnimatingQuickMix = true;
      this.selectTube(null);
      const stepNext = (stepIdx) => {
        if (stepIdx >= neededTubes.length || !this.isPlaying) {
          this.isAnimatingQuickMix = false;
          this.selectTube(null);
          return;
        }
        const tid = neededTubes[stepIdx];
        const tPos = this.tubePositions[tid];
        if (!tPos) {
          this.isAnimatingQuickMix = false;
          return;
        }
        this.tweens.add({
          targets: this.pipetteContainer,
          x: tPos.x,
          y: tPos.y,
          duration: 115,
          ease: "Quad.easeOut",
          onComplete: () => {
            if (!this.isPlaying) {
              this.isAnimatingQuickMix = false;
              return;
            }
            this.selectTube(tid);
            this.eventsBus?.emit("sfx:play", "draw");
            this.tweens.add({
              targets: this.pipetteContainer,
              x: wv.x,
              y: wv.y,
              duration: 130,
              ease: "Quad.easeInOut",
              onComplete: () => {
                this.pointerTarget.x = wv.x;
                this.pointerTarget.y = wv.y;
                this.dispenseDropIntoWell(tid, r, c);
                this.time.delayedCall(90, () => stepNext(stepIdx + 1));
              }
            });
          }
        });
      };
      stepNext(0);
    }
    dispenseDropIntoWell(tubeIndex, r, c) {
      const key = `${r}-${c}`;
      const well = this.wells.get(key);
      const wv = this.wellVisuals.get(key);
      const tube = this.tubes[tubeIndex];
      if (!well || !wv || !tube || tube.dropsRemaining <= 0) return;
      tube.dropsRemaining -= 1;
      well.drops.push(tubeIndex);
      this.eventsBus?.emit("drop:dispensed", { tubeIndex, row: r, col: c });
      this.eventsBus?.emit("sfx:play", "drop");
      this.tweens.add({
        targets: this.pipetteContainer,
        y: wv.y - 6,
        duration: 65,
        yoyo: true,
        ease: "Quad.easeOut"
      });
      this.selectTube(null);
      this.refreshTubeVisuals();
      if (well.drops.length === 2) {
        const compA = this.tubes[r].compoundId;
        const compB = this.tubes[c].compoundId;
        const reaction = mixCompounds(compA, compB);
        well.result = reaction;
        this.playReactionAnimation(r, c, reaction);
        this.eventsBus?.emit("well:reacted", { row: r, col: c, result: reaction });
      } else {
        this.refreshWellVisual(r, c);
      }
    }
    playReactionAnimation(r, c, result) {
      const wv = this.wellVisuals.get(`${r}-${c}`);
      if (!wv) return;
      this.refreshWellVisual(r, c);
      if (result.hasPrecipitate) {
        this.eventsBus?.emit("sfx:play", "precipitate");
        this.triggerFlash(result.tintHex, 0.14);
        const targetScale = this.wellCellSize * 0.66 / 256;
        wv.cloudSprite.setTint(result.tintHex).setAlpha(0.95).setScale(targetScale * 0.18).setAngle(import_phaser.default.Math.Between(0, 359));
        this.tweens.add({
          targets: wv.cloudSprite,
          scale: targetScale,
          duration: 340,
          ease: "Back.easeOut"
        });
        if (wv.cloudTween) wv.cloudTween.stop();
        wv.cloudTween = this.tweens.add({
          targets: wv.cloudSprite,
          angle: wv.cloudSprite.angle + 360,
          duration: 18e3,
          repeat: -1,
          ease: "Linear"
        });
        const emitter = this.add.particles(wv.x, wv.y, "spark_dot", {
          speed: { min: 18, max: 65 },
          scale: { start: 0.55, end: 0 },
          alpha: { start: 0.95, end: 0 },
          lifespan: 460,
          tint: result.tintHex,
          quantity: 14,
          emitting: false
        });
        emitter.setDepth(20);
        emitter.explode(14);
        this.time.delayedCall(520, () => emitter.destroy());
      } else {
        this.eventsBus?.emit("sfx:play", "clear_nr");
        const ripple = this.add.circle(wv.x, wv.y, this.wellCellSize * 0.18, 9741240, 0).setStrokeStyle(2, 9741240, 0.7).setDepth(18);
        this.tweens.add({
          targets: ripple,
          scale: 2.1,
          alpha: 0,
          duration: 360,
          ease: "Quad.easeOut",
          onComplete: () => ripple.destroy()
        });
      }
    }
    playVictoryCelebration() {
      this.triggerFlash(3462041, 0.24);
      const cx = this.benchRect.x + this.benchRect.w * 0.5;
      const cy = this.benchRect.y + this.benchRect.h * 0.45;
      const emitter = this.add.particles(cx, cy, "spark_dot", {
        speed: { min: 70, max: 220 },
        scale: { start: 0.8, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 950,
        tint: [3462041, 3718648, 16436245, 16317180],
        emitting: false
      });
      emitter.setDepth(45);
      emitter.explode(38);
      this.time.delayedCall(1050, () => emitter.destroy());
    }
    triggerFlash(colorHex, peakAlpha = 0.16) {
      if (!this.flashOverlay) return;
      this.flashOverlay.setFillStyle(colorHex, peakAlpha);
      this.tweens.killTweensOf(this.flashOverlay);
      this.tweens.add({
        targets: this.flashOverlay,
        alpha: 0,
        duration: 340,
        ease: "Quad.easeOut"
      });
    }
    refreshAllVisuals() {
      this.refreshTubeVisuals();
      for (let r = 0; r < 6; r++) {
        for (let c = r + 1; c < 6; c++) {
          this.refreshWellVisual(r, c);
        }
      }
    }
    refreshTubeVisuals() {
      for (let i = 0; i < 6; i++) {
        const tv = this.tubeVisuals[i];
        const tube = this.tubes[i];
        if (!tv || !tube) continue;
        const isSelected = this.selectedTube === i;
        tv.glowRing.setFillStyle(3718648, isSelected ? 0.16 : 0);
        tv.glowRing.setStrokeStyle(3, 3718648, isSelected ? 0.95 : 0);
        tv.letterBg.setStrokeStyle(
          2,
          isSelected ? 3718648 : tube.dropsRemaining === 0 ? 16478597 : 9741240,
          0.95
        );
        tv.pips.forEach((pip, idx) => {
          if (idx < tube.dropsRemaining) {
            const color = tube.dropsRemaining === 1 ? 16498468 : 3718648;
            pip.setFillStyle(color, 1);
          } else {
            pip.setFillStyle(3359061, 0.55);
          }
        });
        const assignedId = this.assignments[i];
        if (assignedId && COMPOUND_POOL[assignedId]) {
          tv.assignedTag.setText(COMPOUND_POOL[assignedId].formula).setVisible(true);
        } else {
          tv.assignedTag.setVisible(false);
        }
      }
    }
    refreshWellVisual(r, c) {
      const key = `${r}-${c}`;
      const well = this.wells.get(key);
      const wv = this.wellVisuals.get(key);
      if (!well || !wv) return;
      if (well.result) {
        const res = well.result;
        if (res.hasPrecipitate) {
          wv.wellSprite.setTint(9746644).setAlpha(0.85);
          wv.rimHighlight.setStrokeStyle(2.5, res.tintHex, 0.9);
          wv.liquidDisc.setFillStyle(res.tintHex, 0.22);
          wv.badgeText.setText(res.shortCode).setColor("#ffffff");
        } else {
          wv.wellSprite.setTint(8036541).setAlpha(0.72);
          wv.rimHighlight.setStrokeStyle(1.5, 6583435, 0.55);
          wv.liquidDisc.setFillStyle(12248829, 0.14);
          wv.badgeText.setText("NR").setColor("#94a3b8");
        }
      } else if (well.drops.length === 1) {
        wv.wellSprite.setTint(9156310).setAlpha(0.8);
        wv.rimHighlight.setStrokeStyle(2, 3718648, 0.7);
        wv.liquidDisc.setFillStyle(3718648, 0.25);
        wv.badgeText.setText(`${TUBE_LABELS[well.drops[0]]}+?`).setColor("#7dd3fc");
      } else {
        wv.wellSprite.setTint(5995673).setAlpha(0.58);
        wv.rimHighlight.setStrokeStyle(2, 3718648, 0);
        wv.liquidDisc.setFillStyle(3718648, 0);
        wv.badgeText.setText(`${TUBE_LABELS[r]}${TUBE_LABELS[c]}`).setColor("#64748b");
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      if (!this.isPlaying && this.pipetteContainer) {
        const t = this.time.now * 14e-4;
        const cx = this.benchRect.x + this.benchRect.w * 0.55;
        const cy = this.benchRect.y + this.benchRect.h * 0.55;
        this.pipetteContainer.x = cx + Math.cos(t) * 28;
        this.pipetteContainer.y = cy + Math.sin(t * 1.3) * 14;
        return;
      }
      if (this.isPlaying && !this.isAnimatingQuickMix && this.pointerActive && this.pipetteContainer) {
        const lerp = 1 - Math.exp(-18 * dt);
        this.pipetteContainer.x += (this.pointerTarget.x - this.pipetteContainer.x) * lerp;
        this.pipetteContainer.y += (this.pointerTarget.y - this.pipetteContainer.y) * lerp;
      }
    }
  };

  // src/ui/LabUI.ts
  var LabUI = class {
    bus;
    // DOM references
    titleOverlay = document.getElementById("title-overlay");
    resultOverlay = document.getElementById("result-overlay");
    topHud = document.getElementById("top-hud");
    reactionBanner = document.getElementById("reaction-banner");
    labDock = document.getElementById("lab-dock");
    hudModeLabel = document.getElementById("hud-mode-label");
    hudCaseVal = document.getElementById("hud-case-val");
    hudScoreVal = document.getElementById("hud-score-val");
    hudDropsVal = document.getElementById("hud-drops-val");
    hudTimerPill = document.getElementById("hud-timer-pill");
    hudTimerVal = document.getElementById("hud-timer-val");
    btnMute = document.getElementById("btn-mute");
    btnMenu = document.getElementById("btn-menu");
    reactionDot = document.getElementById("reaction-dot");
    reactionText = document.getElementById("reaction-text");
    tabDeduction = document.getElementById("tab-deduction");
    tabRules = document.getElementById("tab-rules");
    panelDeduction = document.getElementById("panel-deduction");
    panelRules = document.getElementById("panel-rules");
    suspectPoolEl = document.getElementById("suspect-pool");
    tubeAssignmentsEl = document.getElementById("tube-assignments");
    assignedCountEl = document.getElementById("assigned-count");
    diagnosisFeedbackEl = document.getElementById("diagnosis-feedback");
    btnRestock = document.getElementById("btn-restock");
    btnWash = document.getElementById("btn-wash");
    btnSubmit = document.getElementById("btn-submit");
    btnStartCase = document.getElementById("btn-start-case");
    btnStartEndless = document.getElementById("btn-start-endless");
    recCases = document.getElementById("rec-cases");
    recCaseScore = document.getElementById("rec-case-score");
    recEndlessScore = document.getElementById("rec-endless-score");
    resultEyebrow = document.getElementById("result-eyebrow");
    resultTitle = document.getElementById("result-title");
    resultSubtitle = document.getElementById("result-subtitle");
    resultTubes = document.getElementById("result-tubes");
    resultBreakdown = document.getElementById("result-breakdown");
    btnResultPrimary = document.getElementById("btn-result-primary");
    btnResultMenu = document.getElementById("btn-result-menu");
    // Deduction UI state
    suspectIds = [];
    assignments = [null, null, null, null, null, null];
    activeSlot = 0;
    wellObservations = [];
    constructor(bus) {
      this.bus = bus;
      this.bindEvents();
    }
    bindEvents() {
      this.btnStartCase.addEventListener("click", () => this.bus.emit("ui:start", "case"));
      this.btnStartEndless.addEventListener("click", () => this.bus.emit("ui:start", "endless"));
      this.btnMute.addEventListener("click", () => this.bus.emit("ui:toggleMute"));
      this.btnMenu.addEventListener("click", () => this.bus.emit("ui:menu"));
      this.tabDeduction.addEventListener("click", () => this.switchTab("deduction"));
      this.tabRules.addEventListener("click", () => this.switchTab("rules"));
      this.btnRestock.addEventListener("click", () => this.bus.emit("ui:restock"));
      this.btnWash.addEventListener("click", () => this.bus.emit("ui:wash"));
      this.btnSubmit.addEventListener("click", () => this.bus.emit("ui:submit", this.assignments.slice()));
      this.btnResultPrimary.addEventListener("click", () => this.bus.emit("ui:nextCase"));
      this.btnResultMenu.addEventListener("click", () => this.bus.emit("ui:menu"));
    }
    switchTab(tab) {
      const isDed = tab === "deduction";
      this.tabDeduction.classList.toggle("active", isDed);
      this.tabRules.classList.toggle("active", !isDed);
      this.panelDeduction.classList.toggle("hidden", !isDed);
      this.panelRules.classList.toggle("hidden", isDed);
      this.bus.emit("sfx:play", "click");
    }
    setScreen(screen) {
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.resultOverlay.classList.toggle("hidden", screen !== "solved" && screen !== "gameover");
      const showGameplayChrome = screen === "playing" || screen === "solved";
      this.topHud.classList.toggle("hidden", !showGameplayChrome);
      this.reactionBanner.classList.toggle("hidden", screen !== "playing");
      this.labDock.classList.toggle("hidden", !showGameplayChrome);
    }
    setRecords(records) {
      this.recCases.textContent = String(records.casesSolvedTotal);
      this.recCaseScore.textContent = String(records.bestCaseScore);
      this.recEndlessScore.textContent = String(records.bestEndlessScore);
      this.setMuteLabel(records.muted);
    }
    setMuteLabel(muted) {
      this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
    }
    setupCase(mode, caseNumber, caseTitle, suspectIds) {
      this.suspectIds = suspectIds.slice();
      this.assignments = [null, null, null, null, null, null];
      this.activeSlot = 0;
      this.wellObservations = [];
      this.diagnosisFeedbackEl.textContent = "";
      this.hudModeLabel.textContent = mode === "endless" ? "ENDLESS" : "CASE";
      this.hudCaseVal.textContent = `#${String(caseNumber).padStart(2, "0")}`;
      this.hudTimerPill.classList.toggle("hidden", mode !== "endless");
      this.setObservationBanner(
        "#38bdf8",
        `${caseTitle} \u2014 Tap a tube then a well, or tap any well to quick-mix!`
      );
      this.switchTab("deduction");
      this.renderDeductionPanel();
    }
    updateHud(score, dropsUsed, timeRemaining, mode) {
      this.hudScoreVal.textContent = String(score);
      this.hudDropsVal.textContent = String(dropsUsed);
      if (mode === "endless") {
        const secs = Math.max(0, Math.ceil(timeRemaining));
        this.hudTimerVal.textContent = `${secs}s`;
        this.hudTimerVal.classList.toggle("danger", secs <= 15);
      }
    }
    setObservationBanner(dotCssColor, text) {
      this.reactionDot.style.background = dotCssColor;
      this.reactionText.textContent = text;
    }
    setDiagnosisFeedback(message, isError = true) {
      this.diagnosisFeedbackEl.style.color = isError ? "var(--accent-rose)" : "var(--accent-emerald)";
      this.diagnosisFeedbackEl.textContent = message;
    }
    updateWellObservations(wells) {
      this.wellObservations = wells;
      this.renderTubeRows();
    }
    getAssignments() {
      return this.assignments.slice();
    }
    assignSuspectToActiveSlot(compoundId) {
      const existingIdx = this.assignments.indexOf(compoundId);
      if (existingIdx !== -1 && existingIdx !== this.activeSlot) {
        this.assignments[existingIdx] = this.assignments[this.activeSlot];
      }
      this.assignments[this.activeSlot] = compoundId;
      const nextEmpty = this.assignments.findIndex((a) => a === null);
      if (nextEmpty !== -1) {
        this.activeSlot = nextEmpty;
      }
      this.diagnosisFeedbackEl.textContent = "";
      this.bus.emit("sfx:play", "click");
      this.bus.emit("ui:assignmentsChanged", this.assignments.slice());
      this.renderDeductionPanel();
    }
    renderDeductionPanel() {
      this.renderSuspectChips();
      this.renderTubeRows();
      const count = this.assignments.filter((a) => a !== null).length;
      this.assignedCountEl.textContent = `${count} / 6`;
      this.btnSubmit.disabled = count < 6;
    }
    renderSuspectChips() {
      this.suspectPoolEl.innerHTML = "";
      this.suspectIds.forEach((id) => {
        const comp = COMPOUND_POOL[id];
        if (!comp) return;
        const chip = document.createElement("button");
        chip.className = "suspect-chip";
        const isAssigned = this.assignments.includes(id);
        const isActiveAssigned = this.assignments[this.activeSlot] === id;
        if (isAssigned) chip.classList.add("assigned");
        if (isActiveAssigned) chip.classList.add("selected");
        chip.textContent = comp.formula;
        chip.title = comp.name;
        chip.addEventListener("click", () => this.assignSuspectToActiveSlot(id));
        this.suspectPoolEl.appendChild(chip);
      });
    }
    renderTubeRows() {
      this.tubeAssignmentsEl.innerHTML = "";
      for (let i = 0; i < 6; i++) {
        const row = document.createElement("div");
        row.className = "tube-row" + (i === this.activeSlot ? " active-slot" : "");
        const badge = document.createElement("div");
        badge.className = "tube-badge";
        badge.textContent = TUBE_LABELS[i];
        const cluesDiv = document.createElement("div");
        cluesDiv.className = "tube-clues";
        const observedColors = [];
        this.wellObservations.forEach((w) => {
          if (w.result && (w.row === i || w.col === i)) {
            observedColors.push(w.result);
          }
        });
        if (observedColors.length === 0) {
          const emptySpan = document.createElement("span");
          emptySpan.className = "clue-empty";
          emptySpan.textContent = "Untested";
          cluesDiv.appendChild(emptySpan);
        } else {
          observedColors.sort((a, b) => Number(b.hasPrecipitate) - Number(a.hasPrecipitate)).forEach((res) => {
            const pip = document.createElement("span");
            pip.className = "clue-pip";
            pip.style.background = res.cssColor;
            pip.title = res.colorLabel;
            cluesDiv.appendChild(pip);
          });
        }
        const assignedVal = document.createElement("div");
        const assignedId = this.assignments[i];
        assignedVal.className = "tube-assigned-val" + (assignedId ? " filled" : "");
        assignedVal.textContent = assignedId && COMPOUND_POOL[assignedId] ? COMPOUND_POOL[assignedId].formula : "Assign...";
        row.appendChild(badge);
        row.appendChild(cluesDiv);
        row.appendChild(assignedVal);
        row.addEventListener("click", () => {
          this.activeSlot = i;
          this.bus.emit("sfx:play", "click");
          this.renderDeductionPanel();
        });
        this.tubeAssignmentsEl.appendChild(row);
      }
    }
    showCaseSolved(mode, caseNumber, caseTitle, tubes, breakdown, totalScore) {
      this.resultEyebrow.textContent = mode === "endless" ? `ENDLESS STREAK \u2022 CASE #${caseNumber}` : `CASE #${caseNumber} CLOSED`;
      this.resultTitle.textContent = "DIAGNOSIS VERIFIED!";
      this.resultTitle.style.color = "#34d399";
      this.resultSubtitle.textContent = mode === "endless" ? `${caseTitle} solved! +35s bonus time added to your bench clock.` : `${caseTitle} \u2014 All six reagents positively identified.`;
      this.renderResultTubes(tubes);
      const lines = [
        `<div class="score-line"><span>Base Identification</span><span>+${breakdown.baseScore}</span></div>`,
        `<div class="score-line"><span>Reagent Efficiency Bonus</span><span>+${breakdown.efficiencyBonus}</span></div>`
      ];
      if (breakdown.timeBonus > 0) {
        lines.push(
          `<div class="score-line"><span>Speed Bonus</span><span>+${breakdown.timeBonus}</span></div>`
        );
      }
      if (breakdown.restockPenalty > 0) {
        lines.push(
          `<div class="score-line" style="color:#fbbf24;"><span>Fresh Vial Restocks</span><span>-${breakdown.restockPenalty}</span></div>`
        );
      }
      if (breakdown.wrongGuessPenalty > 0) {
        lines.push(
          `<div class="score-line" style="color:#fb7185;"><span>Wrong Submissions</span><span>-${breakdown.wrongGuessPenalty}</span></div>`
        );
      }
      lines.push(
        `<div class="score-line total"><span>Case Score (Total: ${totalScore})</span><span>+${breakdown.caseTotal}</span></div>`
      );
      this.resultBreakdown.innerHTML = lines.join("");
      this.btnResultPrimary.textContent = mode === "endless" ? "Next Case (+35s)" : "Next Case";
      this.setScreen("solved");
    }
    showEndlessGameOver(casesSolved, totalScore, bestEndlessScore, tubes) {
      this.resultEyebrow.textContent = "ENDLESS SHIFT COMPLETE";
      this.resultTitle.textContent = "TIME EXPIRED";
      this.resultTitle.style.color = "#fb7185";
      this.resultSubtitle.textContent = `You solved ${casesSolved} forensic case${casesSolved === 1 ? "" : "s"} under time pressure. Here were the remaining tube identities:`;
      this.renderResultTubes(tubes);
      this.resultBreakdown.innerHTML = [
        `<div class="score-line"><span>Cases Solved</span><span>${casesSolved}</span></div>`,
        `<div class="score-line"><span>Final Endless Score</span><span>${totalScore}</span></div>`,
        `<div class="score-line total"><span>Best Endless Record</span><span>${bestEndlessScore}</span></div>`
      ].join("");
      this.btnResultPrimary.textContent = "Retry Endless";
      this.setScreen("gameover");
    }
    renderResultTubes(tubes) {
      this.resultTubes.innerHTML = "";
      tubes.forEach((t) => {
        const comp = COMPOUND_POOL[t.compoundId];
        const div = document.createElement("div");
        div.className = "result-tube";
        div.innerHTML = `<span>Tube ${t.label}</span><b>${comp ? comp.formula : t.compoundId}</b>`;
        this.resultTubes.appendChild(div);
      });
    }
  };

  // src/main.ts
  var PrecipitateDetectiveApp = class {
    bus = new eventemitter3_default();
    audio = new AudioManager();
    platform = new PlatformAdapter();
    ui = new LabUI(this.bus);
    phaserGame = null;
    labScene = null;
    screen = "title";
    mode = "case";
    caseNumber = 1;
    caseTitle = "";
    score = 0;
    dropsUsed = 0;
    restocksUsed = 0;
    wrongGuesses = 0;
    timeRemaining = 90;
    streak = 0;
    paused = false;
    tubes = [];
    timerIntervalId = null;
    lastTickMs = 0;
    async boot() {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
      const unlockOnce = () => {
        this.audio.unlock();
        window.removeEventListener("pointerdown", unlockOnce);
        window.removeEventListener("keydown", unlockOnce);
      };
      window.addEventListener("pointerdown", unlockOnce, { passive: true });
      window.addEventListener("keydown", unlockOnce, { passive: true });
      this.bindBusEvents();
      this.registerGameHandle();
      this.platform.hydrate().then((records) => {
        this.audio.setMuted(records.muted);
        this.ui.setRecords(records);
        this.platform.registerAutoSave();
      });
      const container = document.getElementById("phaser-container");
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: container,
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#0e161f",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER,
          width: "100%",
          height: "100%"
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR",
          pixelArt: false
        },
        scene: [LabScene]
      });
      this.phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
      this.phaserGame.scene.start("LabScene", { bus: this.bus });
      this.lastTickMs = performance.now();
      this.timerIntervalId = window.setInterval(() => {
        const now = performance.now();
        const dt = Math.min((now - this.lastTickMs) / 1e3, 0.25);
        this.lastTickMs = now;
        this.tickTimer(dt);
      }, 50);
    }
    bindBusEvents() {
      this.bus.on("scene:ready", () => {
        this.labScene = this.phaserGame?.scene.getScene("LabScene");
        this.ui.setScreen("title");
      });
      this.bus.on("sfx:play", (name) => {
        this.audio.play(name);
      });
      this.bus.on("ui:start", (mode) => {
        this.audio.unlock();
        this.audio.play("click");
        this.startRun(mode);
      });
      this.bus.on("ui:menu", () => {
        this.audio.play("click");
        this.screen = "title";
        this.labScene?.setPlaying(false);
        this.ui.setScreen("title");
        this.ui.setRecords(this.platform.getRecords());
      });
      this.bus.on("ui:toggleMute", () => {
        const muted = this.audio.toggleMute();
        this.ui.setMuteLabel(muted);
        this.platform.saveRecords({ muted });
      });
      this.bus.on("ui:restock", () => {
        if (this.screen !== "playing") return;
        this.restocksUsed += 1;
        this.score = Math.max(0, this.score - 50);
        this.labScene?.restockAllVials();
        this.audio.play("restock");
        this.ui.updateHud(this.score, this.dropsUsed, this.timeRemaining, this.mode);
        this.ui.setObservationBanner(
          "#fbbf24",
          "Fresh dropper vials restocked (5 drops each). Reagent penalty: -50 pts."
        );
      });
      this.bus.on("ui:wash", () => {
        if (this.screen !== "playing") return;
        this.labScene?.washPlate();
        this.audio.play("restock");
        this.ui.updateWellObservations(this.labScene?.getWellResults() ?? []);
        this.ui.setObservationBanner("#7dd3fc", "Glass spot plate rinsed clean.");
      });
      this.bus.on("ui:assignmentsChanged", (assignments) => {
        this.labScene?.updateAssignments(assignments);
      });
      this.bus.on("ui:submit", (assignments) => {
        this.handleSubmitDiagnosis(assignments);
      });
      this.bus.on("ui:nextCase", () => {
        this.audio.play("click");
        if (this.screen === "gameover") {
          this.startRun("endless");
        } else {
          this.caseNumber += 1;
          this.loadCase();
        }
      });
      this.bus.on("tube:selected", (index) => {
        if (index !== null) {
          this.ui.setObservationBanner(
            "#38bdf8",
            `Pipette loaded with Tube ${TUBE_LABELS[index]}. Tap a well in row or column ${TUBE_LABELS[index]} to dispense.`
          );
        }
      });
      this.bus.on("vial:empty", (index) => {
        this.audio.play("error");
        this.ui.setObservationBanner(
          "#fb7185",
          `Tube ${TUBE_LABELS[index]} is empty! Click "Fresh Vials (-50)" to restock.`
        );
      });
      this.bus.on("drop:dispensed", () => {
        this.dropsUsed += 1;
        this.ui.updateHud(this.score, this.dropsUsed, this.timeRemaining, this.mode);
      });
      this.bus.on("well:hint", (payload) => {
        this.ui.setObservationBanner("#fbbf24", payload.message);
      });
      this.bus.on(
        "well:inspect",
        (payload) => {
          const pair = `${TUBE_LABELS[payload.row]}+${TUBE_LABELS[payload.col]}`;
          this.ui.setObservationBanner(
            payload.result.cssColor,
            `Well ${pair}: ${payload.result.colorLabel}`
          );
        }
      );
      this.bus.on(
        "well:reacted",
        (payload) => {
          const pair = `${TUBE_LABELS[payload.row]}+${TUBE_LABELS[payload.col]}`;
          const msg = payload.result.hasPrecipitate ? `Well ${pair}: ${payload.result.colorLabel} formed!` : `Well ${pair}: Clear solution \u2014 No Reaction (NR).`;
          this.ui.setObservationBanner(payload.result.cssColor, msg);
          this.ui.updateWellObservations(this.labScene?.getWellResults() ?? []);
        }
      );
    }
    startRun(mode) {
      this.mode = mode;
      this.caseNumber = 1;
      this.score = 0;
      this.streak = 0;
      this.timeRemaining = mode === "endless" ? 90 : 0;
      this.loadCase();
    }
    loadCase() {
      const def = getCaseDefinition(this.caseNumber, this.mode === "endless");
      this.caseTitle = def.title;
      this.dropsUsed = 0;
      this.restocksUsed = 0;
      this.wrongGuesses = 0;
      const shuffled = shuffleArray(def.compoundIds);
      this.tubes = shuffled.map((compoundId, idx) => ({
        index: idx,
        label: TUBE_LABELS[idx],
        compoundId,
        dropsRemaining: 5,
        maxDrops: 5
      }));
      const suspectList = def.compoundIds.slice().sort();
      this.screen = "playing";
      this.labScene?.startNewCase(this.tubes);
      this.ui.setupCase(this.mode, this.caseNumber, this.caseTitle, suspectList);
      this.ui.updateHud(this.score, this.dropsUsed, this.timeRemaining, this.mode);
      this.ui.setScreen("playing");
    }
    handleSubmitDiagnosis(assignments) {
      if (this.screen !== "playing") return;
      if (assignments.some((a) => !a)) {
        this.ui.setDiagnosisFeedback("Assign all 6 test tubes before submitting.");
        return;
      }
      let correctCount = 0;
      for (let i = 0; i < 6; i++) {
        if (assignments[i] === this.tubes[i].compoundId) {
          correctCount++;
        }
      }
      if (correctCount === 6) {
        this.screen = "solved";
        this.streak += 1;
        this.labScene?.setPlaying(false);
        this.labScene?.playVictoryCelebration();
        this.audio.play("chime_correct");
        const baseScore = 500;
        const efficiencyBonus = Math.max(0, 300 - Math.max(0, this.dropsUsed - 10) * 15);
        const timeBonus = this.mode === "endless" ? Math.round(this.timeRemaining * 3) : 0;
        const restockPenalty = this.restocksUsed * 50;
        const wrongGuessPenalty = this.wrongGuesses * 75;
        const caseTotal = Math.max(
          100,
          baseScore + efficiencyBonus + timeBonus - restockPenalty - wrongGuessPenalty
        );
        this.score += caseTotal;
        if (this.mode === "endless") {
          this.timeRemaining = Math.min(120, this.timeRemaining + 35);
        }
        const breakdown = {
          baseScore,
          efficiencyBonus,
          timeBonus,
          restockPenalty,
          wrongGuessPenalty,
          caseTotal
        };
        const rec = this.platform.getRecords();
        this.platform.saveRecords({
          casesSolvedTotal: rec.casesSolvedTotal + 1,
          bestCaseScore: this.mode === "case" ? Math.max(rec.bestCaseScore, this.score) : rec.bestCaseScore,
          bestEndlessScore: this.mode === "endless" ? Math.max(rec.bestEndlessScore, this.score) : rec.bestEndlessScore,
          endlessBestStreak: this.mode === "endless" ? Math.max(rec.endlessBestStreak, this.streak) : rec.endlessBestStreak
        });
        this.ui.updateHud(this.score, this.dropsUsed, this.timeRemaining, this.mode);
        this.ui.showCaseSolved(
          this.mode,
          this.caseNumber,
          this.caseTitle,
          this.tubes,
          breakdown,
          this.score
        );
      } else {
        this.wrongGuesses += 1;
        this.score = Math.max(0, this.score - 75);
        if (this.mode === "endless") {
          this.timeRemaining = Math.max(1, this.timeRemaining - 8);
        }
        this.audio.play("error");
        this.labScene?.triggerFlash(16478597, 0.2);
        this.ui.updateHud(this.score, this.dropsUsed, this.timeRemaining, this.mode);
        const penaltyNote = this.mode === "endless" ? " (-75 pts, -8s)" : " (-75 pts)";
        this.ui.setDiagnosisFeedback(
          `${correctCount} / 6 tubes matched${penaltyNote}. Re-check precipitates!`,
          true
        );
      }
    }
    tickTimer(dt) {
      if (this.paused || this.screen !== "playing" || this.mode !== "endless") return;
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      this.ui.updateHud(this.score, this.dropsUsed, this.timeRemaining, this.mode);
      if (this.timeRemaining <= 0) {
        this.screen = "gameover";
        this.labScene?.setPlaying(false);
        this.audio.play("error");
        const rec = this.platform.getRecords();
        const bestEndless = Math.max(rec.bestEndlessScore, this.score);
        this.platform.saveRecords({
          bestEndlessScore: bestEndless,
          endlessBestStreak: Math.max(rec.endlessBestStreak, this.streak)
        });
        this.ui.showEndlessGameOver(this.streak, this.score, bestEndless, this.tubes);
      }
    }
    getSnapshot() {
      const assignments = this.ui.getAssignments();
      return {
        screen: this.screen,
        mode: this.mode,
        caseNumber: this.caseNumber,
        caseTitle: this.caseTitle,
        score: this.score,
        dropsUsed: this.dropsUsed,
        restocksUsed: this.restocksUsed,
        timeRemaining: Math.round(this.timeRemaining * 10) / 10,
        streak: this.streak,
        selectedTube: this.labScene?.getSelectedTube() ?? null,
        assignedCount: assignments.filter((a) => a !== null).length,
        lives: 1,
        player: this.labScene?.getPipettePosition() ?? { x: 0, y: 0 }
      };
    }
    registerGameHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.tickTimer(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startCase() {
          self.startRun("case");
        },
        startEndless() {
          self.startRun("endless");
        },
        getTubeAssignments() {
          const arr = self.ui.getAssignments();
          const out = {};
          TUBE_LABELS.forEach((lbl, idx) => {
            out[lbl] = arr[idx] ?? null;
          });
          return out;
        }
      };
    }
  };
  var app = new PrecipitateDetectiveApp();
  app.boot();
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTNQcm10NC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2hvd2xlci9kaXN0L2hvd2xlci5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY2hlbWlzdHJ5LnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2NlbmVzL0xhYlNjZW5lLnRzIiwgIi4uL3NyYy91aS9MYWJVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiLyohXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuIEFsbCBjb250YWluZWQgbWV0aG9kcyBhbmQgcHJvcGVydGllcyBhcHBseVxuICAgKiB0byBhbGwgc291bmRzIHRoYXQgYXJlIGN1cnJlbnRseSBwbGF5aW5nIG9yIHdpbGwgYmUgaW4gdGhlIGZ1dHVyZS5cbiAgICovXG4gIHZhciBIb3dsZXJHbG9iYWwgPSBmdW5jdGlvbigpIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBDcmVhdGUgYSBnbG9iYWwgSUQgY291bnRlci5cbiAgICAgIHNlbGYuX2NvdW50ZXIgPSAxMDAwO1xuXG4gICAgICAvLyBQb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMuXG4gICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbCA9IFtdO1xuICAgICAgc2VsZi5odG1sNVBvb2xTaXplID0gMTA7XG5cbiAgICAgIC8vIEludGVybmFsIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7fTtcbiAgICAgIHNlbGYuX2hvd2xzID0gW107XG4gICAgICBzZWxmLl9tdXRlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5fdm9sdW1lID0gMTtcbiAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5dGhyb3VnaCc7XG4gICAgICBzZWxmLl9uYXZpZ2F0b3IgPSAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm5hdmlnYXRvcikgPyB3aW5kb3cubmF2aWdhdG9yIDogbnVsbDtcblxuICAgICAgLy8gUHVibGljIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLm1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgc2VsZi5ub0F1ZGlvID0gZmFsc2U7XG4gICAgICBzZWxmLnVzaW5nV2ViQXVkaW8gPSB0cnVlO1xuICAgICAgc2VsZi5hdXRvU3VzcGVuZCA9IHRydWU7XG4gICAgICBzZWxmLmN0eCA9IG51bGw7XG5cbiAgICAgIC8vIFNldCB0byBmYWxzZSB0byBkaXNhYmxlIHRoZSBhdXRvIGF1ZGlvIHVubG9ja2VyLlxuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gdHJ1ZTtcblxuICAgICAgLy8gU2V0dXAgdGhlIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICBzZWxmLl9zZXR1cCgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgZ2xvYmFsIHZvbHVtZSBmb3IgYWxsIHNvdW5kcy5cbiAgICAgKiBAcGFyYW0gIHtGbG9hdH0gdm9sIFZvbHVtZSBmcm9tIDAuMCB0byAxLjAuXG4gICAgICogQHJldHVybiB7SG93bGVyL0Zsb2F0fSAgICAgUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24odm9sKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdm9sID0gcGFyc2VGbG9hdCh2b2wpO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAvLyBEb24ndCB1cGRhdGUgYW55IG9mIHRoZSBub2RlcyBpZiB3ZSBhcmUgbXV0ZWQuXG4gICAgICAgIGlmIChzZWxmLl9tdXRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB1c2luZyBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBhZGp1c3QgdGhlIG1hc3RlciBnYWluLlxuICAgICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgY2hhbmdlIHZvbHVtZSBmb3IgYWxsIEhUTUw1IGF1ZGlvIG5vZGVzLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoYW5nZSB0aGUgdm9sdW1lcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiB2b2w7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIG11dGluZyBhbmQgdW5tdXRpbmcgZ2xvYmFsbHkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgSXMgbXV0ZWQgb3Igbm90LlxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgLy8gV2l0aCBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBtdXRlIHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc2VsZi5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBtdXRlIGFsbCBIVE1MNSBBdWRpbyBub2Rlcy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIG1hcmsgdGhlIGF1ZGlvIG5vZGUgYXMgbXV0ZWQuXG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSAobXV0ZWQpID8gdHJ1ZSA6IHNvdW5kLl9tdXRlZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBzdG9wcGluZyBhbGwgc291bmRzIGdsb2JhbGx5LlxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgc3RvcCB0aGVtLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnN0b3AoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSBhbGwgY3VycmVudGx5IGxvYWRlZCBIb3dsIG9iamVjdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0udW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgdG8gbWFrZSBzdXJlIGl0IGlzIGZ1bGx5IHJlc2V0LlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbyAmJiBzZWxmLmN0eCAmJiB0eXBlb2Ygc2VsZi5jdHguY2xvc2UgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LmNsb3NlKCk7XG4gICAgICAgIHNlbGYuY3R4ID0gbnVsbDtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBjb2RlYyBzdXBwb3J0IG9mIHNwZWNpZmljIGV4dGVuc2lvbi5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV4dCBBdWRpbyBmaWxlIGV4dGVudGlvbi5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufVxuICAgICAqL1xuICAgIGNvZGVjczogZnVuY3Rpb24oZXh0KSB7XG4gICAgICByZXR1cm4gKHRoaXMgfHwgSG93bGVyKS5fY29kZWNzW2V4dC5yZXBsYWNlKC9eeC0vLCAnJyldO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXR1cCB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXA6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gS2VlcHMgdHJhY2sgb2YgdGhlIHN1c3BlbmQvcmVzdW1lIHN0YXRlIG9mIHRoZSBBdWRpb0NvbnRleHQuXG4gICAgICBzZWxmLnN0YXRlID0gc2VsZi5jdHggPyBzZWxmLmN0eC5zdGF0ZSB8fCAnc3VzcGVuZGVkJyA6ICdzdXNwZW5kZWQnO1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IGJlZ2luIHRoZSAzMC1zZWNvbmQgc3VzcGVuZCBwcm9jZXNzXG4gICAgICBzZWxmLl9hdXRvU3VzcGVuZCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBhdWRpbyBpcyBhdmFpbGFibGUuXG4gICAgICBpZiAoIXNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAvLyBObyBhdWRpbyBpcyBhdmFpbGFibGUgb24gdGhpcyBzeXN0ZW0gaWYgbm9BdWRpbyBpcyBzZXQgdG8gdHJ1ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlIGNhbnBsYXl0aHJvdWdoIGV2ZW50IGlzIGF2YWlsYWJsZS5cbiAgICAgICAgICAgIGlmICh0eXBlb2YgdGVzdC5vbmNhbnBsYXl0aHJvdWdoID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheSc7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlc3QgdG8gbWFrZSBzdXJlIGF1ZGlvIGlzbid0IGRpc2FibGVkIGluIEludGVybmV0IEV4cGxvcmVyLlxuICAgICAgdHJ5IHtcbiAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcbiAgICAgICAgaWYgKHRlc3QubXV0ZWQpIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlKSB7fVxuXG4gICAgICAvLyBDaGVjayBmb3Igc3VwcG9ydGVkIGNvZGVjcy5cbiAgICAgIGlmICghc2VsZi5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX3NldHVwQ29kZWNzKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgYnJvd3NlciBzdXBwb3J0IGZvciB2YXJpb3VzIGNvZGVjcyBhbmQgY2FjaGUgdGhlIHJlc3VsdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cENvZGVjczogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdmFyIGF1ZGlvVGVzdCA9IG51bGw7XG5cbiAgICAgIC8vIE11c3Qgd3JhcCBpbiBhIHRyeS9jYXRjaCBiZWNhdXNlIElFMTEgaW4gc2VydmVyIG1vZGUgdGhyb3dzIGFuIGVycm9yLlxuICAgICAgdHJ5IHtcbiAgICAgICAgYXVkaW9UZXN0ID0gKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpID8gbmV3IEF1ZGlvKCkgOiBudWxsO1xuICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWF1ZGlvVGVzdCB8fCB0eXBlb2YgYXVkaW9UZXN0LmNhblBsYXlUeXBlICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICB2YXIgbXBlZ1Rlc3QgPSBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wZWc7JykucmVwbGFjZSgvXm5vJC8sICcnKTtcblxuICAgICAgLy8gT3BlcmEgdmVyc2lvbiA8MzMgaGFzIG1peGVkIE1QMyBzdXBwb3J0LCBzbyB3ZSBuZWVkIHRvIGNoZWNrIGZvciBhbmQgYmxvY2sgaXQuXG4gICAgICB2YXIgdWEgPSBzZWxmLl9uYXZpZ2F0b3IgPyBzZWxmLl9uYXZpZ2F0b3IudXNlckFnZW50IDogJyc7XG4gICAgICB2YXIgY2hlY2tPcGVyYSA9IHVhLm1hdGNoKC9PUFJcXC8oXFxkKykvZyk7XG4gICAgICB2YXIgaXNPbGRPcGVyYSA9IChjaGVja09wZXJhICYmIHBhcnNlSW50KGNoZWNrT3BlcmFbMF0uc3BsaXQoJy8nKVsxXSwgMTApIDwgMzMpO1xuICAgICAgdmFyIGNoZWNrU2FmYXJpID0gdWEuaW5kZXhPZignU2FmYXJpJykgIT09IC0xICYmIHVhLmluZGV4T2YoJ0Nocm9tZScpID09PSAtMTtcbiAgICAgIHZhciBzYWZhcmlWZXJzaW9uID0gdWEubWF0Y2goL1ZlcnNpb25cXC8oLio/KSAvKTtcbiAgICAgIHZhciBpc09sZFNhZmFyaSA9IChjaGVja1NhZmFyaSAmJiBzYWZhcmlWZXJzaW9uICYmIHBhcnNlSW50KHNhZmFyaVZlcnNpb25bMV0sIDEwKSA8IDE1KTtcblxuICAgICAgc2VsZi5fY29kZWNzID0ge1xuICAgICAgICBtcDM6ICEhKCFpc09sZE9wZXJhICYmIChtcGVnVGVzdCB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wMzsnKS5yZXBsYWNlKC9ebm8kLywgJycpKSksXG4gICAgICAgIG1wZWc6ICEhbXBlZ1Rlc3QsXG4gICAgICAgIG9wdXM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cIm9wdXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nZzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2E6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2F2OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdjsgY29kZWNzPVwiMVwiJykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXYnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgYWFjOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGNhZjogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtY2FmOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YTogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRiOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtcDQ6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdlYmE6ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIHdlYm06ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIGRvbGJ5OiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OyBjb2RlY3M9XCJlYy0zXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBmbGFjOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtZmxhYzsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2ZsYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJylcbiAgICAgIH07XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTb21lIGJyb3dzZXJzL2RldmljZXMgd2lsbCBvbmx5IGFsbG93IGF1ZGlvIHRvIGJlIHBsYXllZCBhZnRlciBhIHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQXR0ZW1wdCB0byBhdXRvbWF0aWNhbGx5IHVubG9jayBhdWRpbyBvbiB0aGUgZmlyc3QgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBDb25jZXB0IGZyb206IGh0dHA6Ly9wYXVsYmFrYXVzLmNvbS90dXRvcmlhbHMvaHRtbDUvd2ViLWF1ZGlvLW9uLWlvcy9cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3VubG9ja0F1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIE9ubHkgcnVuIHRoaXMgaWYgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZCBhbmQgaXQgaGFzbid0IGFscmVhZHkgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChzZWxmLl9hdWRpb1VubG9ja2VkIHx8ICFzZWxmLmN0eCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTb21lIG1vYmlsZSBkZXZpY2VzL3BsYXRmb3JtcyBoYXZlIGRpc3RvcnRpb24gaXNzdWVzIHdoZW4gb3BlbmluZy9jbG9zaW5nIHRhYnMgYW5kL29yIHdlYiB2aWV3cy5cbiAgICAgIC8vIEJ1Z3MgaW4gdGhlIGJyb3dzZXIgKGVzcGVjaWFsbHkgTW9iaWxlIFNhZmFyaSkgY2FuIGNhdXNlIHRoZSBzYW1wbGVSYXRlIHRvIGNoYW5nZSBmcm9tIDQ0MTAwIHRvIDQ4MDAwLlxuICAgICAgLy8gQnkgY2FsbGluZyBIb3dsZXIudW5sb2FkKCksIHdlIGNyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgd2l0aCB0aGUgY29ycmVjdCBzYW1wbGVSYXRlLlxuICAgICAgaWYgKCFzZWxmLl9tb2JpbGVVbmxvYWRlZCAmJiBzZWxmLmN0eC5zYW1wbGVSYXRlICE9PSA0NDEwMCkge1xuICAgICAgICBzZWxmLl9tb2JpbGVVbmxvYWRlZCA9IHRydWU7XG4gICAgICAgIHNlbGYudW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjcmF0Y2ggYnVmZmVyIGZvciBlbmFibGluZyBpT1MgdG8gZGlzcG9zZSBvZiB3ZWIgYXVkaW8gYnVmZmVycyBjb3JyZWN0bHksIGFzIHBlcjpcbiAgICAgIC8vIGh0dHA6Ly9zdGFja292ZXJmbG93LmNvbS9xdWVzdGlvbnMvMjQxMTk2ODRcbiAgICAgIHNlbGYuX3NjcmF0Y2hCdWZmZXIgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXIoMSwgMSwgMjIwNTApO1xuXG4gICAgICAvLyBDYWxsIHRoaXMgbWV0aG9kIG9uIHRvdWNoIHN0YXJ0IHRvIGNyZWF0ZSBhbmQgcGxheSBhIGJ1ZmZlcixcbiAgICAgIC8vIHRoZW4gY2hlY2sgaWYgdGhlIGF1ZGlvIGFjdHVhbGx5IHBsYXllZCB0byBkZXRlcm1pbmUgaWZcbiAgICAgIC8vIGF1ZGlvIGhhcyBub3cgYmVlbiB1bmxvY2tlZCBvbiBpT1MsIEFuZHJvaWQsIGV0Yy5cbiAgICAgIHZhciB1bmxvY2sgPSBmdW5jdGlvbihlKSB7XG4gICAgICAgIC8vIENyZWF0ZSBhIHBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cyB0aGF0IGNhblxuICAgICAgICAvLyBiZSB1c2VkIGZvciBwbGF5aW5nIHNvdW5kcyB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uIEhUTUw1XG4gICAgICAgIC8vIEF1ZGlvIG9iamVjdHMgbXVzdCBiZSBpbmRpdmlkdWFsbHkgdW5sb2NrZWQsIGFzIG9wcG9zZWRcbiAgICAgICAgLy8gdG8gdGhlIFdlYkF1ZGlvIEFQSSB3aGljaCBvbmx5IG5lZWRzIGEgc2luZ2xlIGFjdGl2YXRpb24uXG4gICAgICAgIC8vIFRoaXMgbXVzdCBvY2N1ciBiZWZvcmUgV2ViQXVkaW8gc2V0dXAgb3IgdGhlIHNvdXJjZS5vbmVuZGVkXG4gICAgICAgIC8vIGV2ZW50IHdpbGwgbm90IGZpcmUuXG4gICAgICAgIHdoaWxlIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGggPCBzZWxmLmh0bWw1UG9vbFNpemUpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIGF1ZGlvTm9kZSA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBNYXJrIHRoaXMgQXVkaW8gb2JqZWN0IGFzIHVubG9ja2VkIHRvIGVuc3VyZSBpdCBjYW4gZ2V0IHJldHVybmVkXG4gICAgICAgICAgICAvLyB0byB0aGUgdW5sb2NrZWQgcG9vbCB3aGVuIHJlbGVhc2VkLlxuICAgICAgICAgICAgYXVkaW9Ob2RlLl91bmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAgIC8vIEFkZCB0aGUgYXVkaW8gbm9kZSB0byB0aGUgcG9vbC5cbiAgICAgICAgICAgIHNlbGYuX3JlbGVhc2VIdG1sNUF1ZGlvKGF1ZGlvTm9kZSk7XG4gICAgICAgICAgfSBjYXRjaCAoZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbnkgYXNzaWduZWQgYXVkaW8gbm9kZXMgYW5kIHVubG9jayB0aGVtLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIHVubG9jayB0aGUgYXVkaW8gbm9kZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLl91bmxvY2tlZCkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUubG9hZCgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRml4IEFuZHJvaWQgY2FuIG5vdCBwbGF5IGluIHN1c3BlbmQgc3RhdGUuXG4gICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcblxuICAgICAgICAvLyBDcmVhdGUgYW4gZW1wdHkgYnVmZmVyLlxuICAgICAgICB2YXIgc291cmNlID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBzZWxmLl9zY3JhdGNoQnVmZmVyO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChzZWxmLmN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICAgICAgLy8gUGxheSB0aGUgZW1wdHkgYnVmZmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzb3VyY2Uubm90ZU9uKDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNvdXJjZS5zdGFydCgwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENhbGxpbmcgcmVzdW1lKCkgb24gYSBzdGFjayBpbml0aWF0ZWQgYnkgdXNlciBnZXN0dXJlIGlzIHdoYXQgYWN0dWFsbHkgdW5sb2NrcyB0aGUgYXVkaW8gb24gQW5kcm9pZCBDaHJvbWUgPj0gNTUuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgc2VsZi5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXR1cCBhIHRpbWVvdXQgdG8gY2hlY2sgdGhhdCB3ZSBhcmUgdW5sb2NrZWQgb24gdGhlIG5leHQgZXZlbnQgbG9vcC5cbiAgICAgICAgc291cmNlLm9uZW5kZWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzb3VyY2UuZGlzY29ubmVjdCgwKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgdW5sb2NrZWQgc3RhdGUgYW5kIHByZXZlbnQgdGhpcyBjaGVjayBmcm9tIGhhcHBlbmluZyBhZ2Fpbi5cbiAgICAgICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFJlbW92ZSB0aGUgdG91Y2ggc3RhcnQgbGlzdGVuZXIuXG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgICAgIC8vIExldCBhbGwgc291bmRzIGtub3cgdGhhdCBhdWRpbyBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCd1bmxvY2snKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhIHRvdWNoIHN0YXJ0IGxpc3RlbmVyIHRvIGF0dGVtcHQgYW4gdW5sb2NrIGluLlxuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC4gSWYgbm9uZSBhcmUgbGVmdCxcbiAgICAgKiByZXR1cm4gYSBuZXcgQXVkaW8gb2JqZWN0IGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICogQHJldHVybiB7QXVkaW99IEhUTUw1IEF1ZGlvIG9iamVjdC5cbiAgICAgKi9cbiAgICBfb2J0YWluSHRtbDVBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBSZXR1cm4gdGhlIG5leHQgb2JqZWN0IGZyb20gdGhlIHBvb2wgaWYgb25lIGV4aXN0cy5cbiAgICAgIGlmIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnBvcCgpO1xuICAgICAgfVxuXG4gICAgICAvLy5DaGVjayBpZiB0aGUgYXVkaW8gaXMgbG9ja2VkIGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICB2YXIgdGVzdFBsYXkgPSBuZXcgQXVkaW8oKS5wbGF5KCk7XG4gICAgICBpZiAodGVzdFBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmICh0ZXN0UGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHRlc3RQbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgIHRlc3RQbGF5LmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignSFRNTDUgQXVkaW8gcG9vbCBleGhhdXN0ZWQsIHJldHVybmluZyBwb3RlbnRpYWxseSBsb2NrZWQgYXVkaW8gb2JqZWN0LicpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG5ldyBBdWRpbygpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gYWN0aXZhdGVkIEhUTUw1IEF1ZGlvIG9iamVjdCB0byB0aGUgcG9vbC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3JlbGVhc2VIdG1sNUF1ZGlvOiBmdW5jdGlvbihhdWRpbykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gRG9uJ3QgYWRkIGF1ZGlvIHRvIHRoZSBwb29sIGlmIHdlIGRvbid0IGtub3cgaWYgaXQgaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoYXVkaW8uX3VubG9ja2VkKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnB1c2goYXVkaW8pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSBzdXNwZW5kIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IGFmdGVyIG5vIHNvdW5kIGhhcyBwbGF5ZWQgZm9yIDMwIHNlY29uZHMuXG4gICAgICogVGhpcyBzYXZlcyBwcm9jZXNzaW5nL2VuZXJneSBhbmQgZml4ZXMgdmFyaW91cyBicm93c2VyLXNwZWNpZmljIGJ1Z3Mgd2l0aCBhdWRpbyBnZXR0aW5nIHN0dWNrLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1N1c3BlbmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQgfHwgIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5zdXNwZW5kID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBpZiBhbnkgc291bmRzIGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8c2VsZi5faG93bHNbaV0uX3NvdW5kcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fc291bmRzW2pdLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIHNvdW5kIGhhcyBwbGF5ZWQgYWZ0ZXIgMzAgc2Vjb25kcywgc3VzcGVuZCB0aGUgY29udGV4dC5cbiAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGluZyc7XG5cbiAgICAgICAgLy8gSGFuZGxlIHVwZGF0aW5nIHRoZSBzdGF0ZSBvZiB0aGUgYXVkaW8gY29udGV4dCBhZnRlciBzdXNwZW5kaW5nLlxuICAgICAgICB2YXIgaGFuZGxlU3VzcGVuc2lvbiA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGVkJztcblxuICAgICAgICAgIGlmIChzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQpIHtcbiAgICAgICAgICAgIGRlbGV0ZSBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQ7XG4gICAgICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEVpdGhlciB0aGUgc3RhdGUgZ2V0cyBzdXNwZW5kZWQgb3IgaXQgaXMgaW50ZXJydXB0ZWQuXG4gICAgICAgIC8vIEVpdGhlciB3YXksIHdlIG5lZWQgdG8gdXBkYXRlIHRoZSBzdGF0ZSB0byBzdXNwZW5kZWQuXG4gICAgICAgIHNlbGYuY3R4LnN1c3BlbmQoKS50aGVuKGhhbmRsZVN1c3BlbnNpb24sIGhhbmRsZVN1c3BlbnNpb24pO1xuICAgICAgfSwgMzAwMDApO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSByZXN1bWUgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgd2hlbiBhIG5ldyBzb3VuZCBpcyBwbGF5ZWQuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvUmVzdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnICYmIHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlID09PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdydW5uaW5nJztcblxuICAgICAgICAgIC8vIEVtaXQgdG8gYWxsIEhvd2xzIHRoYXQgdGhlIGF1ZGlvIGhhcyByZXN1bWVkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3Jlc3VtZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRpbmcnKSB7XG4gICAgICAgIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cbiAgfTtcblxuICAvLyBTZXR1cCB0aGUgZ2xvYmFsIGF1ZGlvIGNvbnRyb2xsZXIuXG4gIHZhciBIb3dsZXIgPSBuZXcgSG93bGVyR2xvYmFsKCk7XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhbiBhdWRpbyBncm91cCBjb250cm9sbGVyLlxuICAgKiBAcGFyYW0ge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICovXG4gIHZhciBIb3dsID0gZnVuY3Rpb24obykge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFRocm93IGFuIGVycm9yIGlmIG5vIHNvdXJjZSBpcyBwcm92aWRlZC5cbiAgICBpZiAoIW8uc3JjIHx8IG8uc3JjLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc29sZS5lcnJvcignQW4gYXJyYXkgb2Ygc291cmNlIGZpbGVzIG11c3QgYmUgcGFzc2VkIHdpdGggYW55IG5ldyBIb3dsLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNlbGYuaW5pdChvKTtcbiAgfTtcbiAgSG93bC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBIb3dsIGdyb3VwIG9iamVjdC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9hdXRvcGxheSA9IG8uYXV0b3BsYXkgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9mb3JtYXQgPSAodHlwZW9mIG8uZm9ybWF0ICE9PSAnc3RyaW5nJykgPyBvLmZvcm1hdCA6IFtvLmZvcm1hdF07XG4gICAgICBzZWxmLl9odG1sNSA9IG8uaHRtbDUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9tdXRlZCA9IG8ubXV0ZSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2xvb3AgPSBvLmxvb3AgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9wb29sID0gby5wb29sIHx8IDU7XG4gICAgICBzZWxmLl9wcmVsb2FkID0gKHR5cGVvZiBvLnByZWxvYWQgPT09ICdib29sZWFuJyB8fCBvLnByZWxvYWQgPT09ICdtZXRhZGF0YScpID8gby5wcmVsb2FkIDogdHJ1ZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBvLnJhdGUgfHwgMTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IG8uc3ByaXRlIHx8IHt9O1xuICAgICAgc2VsZi5fc3JjID0gKHR5cGVvZiBvLnNyYyAhPT0gJ3N0cmluZycpID8gby5zcmMgOiBbby5zcmNdO1xuICAgICAgc2VsZi5fdm9sdW1lID0gby52b2x1bWUgIT09IHVuZGVmaW5lZCA/IG8udm9sdW1lIDogMTtcbiAgICAgIHNlbGYuX3hociA9IHtcbiAgICAgICAgbWV0aG9kOiBvLnhociAmJiBvLnhoci5tZXRob2QgPyBvLnhoci5tZXRob2QgOiAnR0VUJyxcbiAgICAgICAgaGVhZGVyczogby54aHIgJiYgby54aHIuaGVhZGVycyA/IG8ueGhyLmhlYWRlcnMgOiBudWxsLFxuICAgICAgICB3aXRoQ3JlZGVudGlhbHM6IG8ueGhyICYmIG8ueGhyLndpdGhDcmVkZW50aWFscyA/IG8ueGhyLndpdGhDcmVkZW50aWFscyA6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYWxsIG90aGVyIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gMDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZi5fZW5kVGltZXJzID0ge307XG4gICAgICBzZWxmLl9xdWV1ZSA9IFtdO1xuICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25lbmQgPSBvLm9uZW5kID8gW3tmbjogby5vbmVuZH1dIDogW107XG4gICAgICBzZWxmLl9vbmZhZGUgPSBvLm9uZmFkZSA/IFt7Zm46IG8ub25mYWRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZCA9IG8ub25sb2FkID8gW3tmbjogby5vbmxvYWR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkZXJyb3IgPSBvLm9ubG9hZGVycm9yID8gW3tmbjogby5vbmxvYWRlcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXllcnJvciA9IG8ub25wbGF5ZXJyb3IgPyBbe2ZuOiBvLm9ucGxheWVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGF1c2UgPSBvLm9ucGF1c2UgPyBbe2ZuOiBvLm9ucGF1c2V9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ID0gby5vbnBsYXkgPyBbe2ZuOiBvLm9ucGxheX1dIDogW107XG4gICAgICBzZWxmLl9vbnN0b3AgPSBvLm9uc3RvcCA/IFt7Zm46IG8ub25zdG9wfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubXV0ZSA9IG8ub25tdXRlID8gW3tmbjogby5vbm11dGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb252b2x1bWUgPSBvLm9udm9sdW1lID8gW3tmbjogby5vbnZvbHVtZX1dIDogW107XG4gICAgICBzZWxmLl9vbnJhdGUgPSBvLm9ucmF0ZSA/IFt7Zm46IG8ub25yYXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc2VlayA9IG8ub25zZWVrID8gW3tmbjogby5vbnNlZWt9XSA6IFtdO1xuICAgICAgc2VsZi5fb251bmxvY2sgPSBvLm9udW5sb2NrID8gW3tmbjogby5vbnVubG9ja31dIDogW107XG4gICAgICBzZWxmLl9vbnJlc3VtZSA9IFtdO1xuXG4gICAgICAvLyBXZWIgQXVkaW8gb3IgSFRNTDUgQXVkaW8/XG4gICAgICBzZWxmLl93ZWJBdWRpbyA9IEhvd2xlci51c2luZ1dlYkF1ZGlvICYmICFzZWxmLl9odG1sNTtcblxuICAgICAgLy8gQXV0b21hdGljYWxseSB0cnkgdG8gZW5hYmxlIGF1ZGlvLlxuICAgICAgaWYgKHR5cGVvZiBIb3dsZXIuY3R4ICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4ICYmIEhvd2xlci5hdXRvVW5sb2NrKSB7XG4gICAgICAgIEhvd2xlci5fdW5sb2NrQXVkaW8oKTtcbiAgICAgIH1cblxuICAgICAgLy8gS2VlcCB0cmFjayBvZiB0aGlzIEhvd2wgZ3JvdXAgaW4gdGhlIGdsb2JhbCBjb250cm9sbGVyLlxuICAgICAgSG93bGVyLl9ob3dscy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBJZiB0aGV5IHNlbGVjdGVkIGF1dG9wbGF5LCBhZGQgYSBwbGF5IGV2ZW50IHRvIHRoZSBsb2FkIHF1ZXVlLlxuICAgICAgaWYgKHNlbGYuX2F1dG9wbGF5KSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdXJjZSBmaWxlIHVubGVzcyBvdGhlcndpc2Ugc3BlY2lmaWVkLlxuICAgICAgaWYgKHNlbGYuX3ByZWxvYWQgJiYgc2VsZi5fcHJlbG9hZCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgYXVkaW8gZmlsZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgbG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdXJsID0gbnVsbDtcblxuICAgICAgLy8gSWYgbm8gYXVkaW8gaXMgYXZhaWxhYmxlLCBxdWl0IGltbWVkaWF0ZWx5LlxuICAgICAgaWYgKEhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBhdWRpbyBzdXBwb3J0LicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSBvdXIgc291cmNlIGlzIGluIGFuIGFycmF5LlxuICAgICAgaWYgKHR5cGVvZiBzZWxmLl9zcmMgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgIHNlbGYuX3NyYyA9IFtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggdGhlIHNvdXJjZXMgYW5kIHBpY2sgdGhlIGZpcnN0IG9uZSB0aGF0IGlzIGNvbXBhdGlibGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc3JjLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHZhciBleHQsIHN0cjtcblxuICAgICAgICBpZiAoc2VsZi5fZm9ybWF0ICYmIHNlbGYuX2Zvcm1hdFtpXSkge1xuICAgICAgICAgIC8vIElmIGFuIGV4dGVuc2lvbiB3YXMgc3BlY2lmaWVkLCB1c2UgdGhhdCBpbnN0ZWFkLlxuICAgICAgICAgIGV4dCA9IHNlbGYuX2Zvcm1hdFtpXTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdXJjZSBpcyBhIHN0cmluZy5cbiAgICAgICAgICBzdHIgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgaWYgKHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm9uLXN0cmluZyBmb3VuZCBpbiBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzIC0gaWdub3JpbmcuJyk7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBFeHRyYWN0IHRoZSBmaWxlIGV4dGVuc2lvbiBmcm9tIHRoZSBVUkwgb3IgYmFzZTY0IGRhdGEgVVJJLlxuICAgICAgICAgIGV4dCA9IC9eZGF0YTphdWRpb1xcLyhbXjssXSspOy9pLmV4ZWMoc3RyKTtcbiAgICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgICAgZXh0ID0gL1xcLihbXi5dKykkLy5leGVjKHN0ci5zcGxpdCgnPycsIDEpWzBdKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoZXh0KSB7XG4gICAgICAgICAgICBleHQgPSBleHRbMV0udG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb2cgYSB3YXJuaW5nIGlmIG5vIGV4dGVuc2lvbiB3YXMgZm91bmQuXG4gICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdObyBmaWxlIGV4dGVuc2lvbiB3YXMgZm91bmQuIENvbnNpZGVyIHVzaW5nIHRoZSBcImZvcm1hdFwiIHByb3BlcnR5IG9yIHNwZWNpZnkgYW4gZXh0ZW5zaW9uLicpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhpcyBleHRlbnNpb24gaXMgYXZhaWxhYmxlLlxuICAgICAgICBpZiAoZXh0ICYmIEhvd2xlci5jb2RlY3MoZXh0KSkge1xuICAgICAgICAgIHVybCA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIXVybCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gY29kZWMgc3VwcG9ydCBmb3Igc2VsZWN0ZWQgYXVkaW8gc291cmNlcy4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9zcmMgPSB1cmw7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgLy8gSWYgdGhlIGhvc3RpbmcgcGFnZSBpcyBIVFRQUyBhbmQgdGhlIHNvdXJjZSBpc24ndCxcbiAgICAgIC8vIGRyb3AgZG93biB0byBIVE1MNSBBdWRpbyB0byBhdm9pZCBNaXhlZCBDb250ZW50IGVycm9ycy5cbiAgICAgIGlmICh3aW5kb3cubG9jYXRpb24ucHJvdG9jb2wgPT09ICdodHRwczonICYmIHVybC5zbGljZSgwLCA1KSA9PT0gJ2h0dHA6Jykge1xuICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBzb3VuZCBvYmplY3QgYW5kIGFkZCBpdCB0byB0aGUgcG9vbC5cbiAgICAgIG5ldyBTb3VuZChzZWxmKTtcblxuICAgICAgLy8gTG9hZCBhbmQgZGVjb2RlIHRoZSBhdWRpbyBkYXRhIGZvciBwbGF5YmFjay5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBsb2FkQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGxheSBhIHNvdW5kIG9yIHJlc3VtZSBwcmV2aW91cyBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmcvTnVtYmVyfSBzcHJpdGUgICBTcHJpdGUgbmFtZSBmb3Igc3ByaXRlIHBsYXliYWNrIG9yIHNvdW5kIGlkIHRvIGNvbnRpbnVlIHByZXZpb3VzLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7TnVtYmVyfSAgICAgICAgICBTb3VuZCBJRC5cbiAgICAgKi9cbiAgICBwbGF5OiBmdW5jdGlvbihzcHJpdGUsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaWQgPSBudWxsO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgaWYgYSBzcHJpdGUsIHNvdW5kIGlkIG9yIG5vdGhpbmcgd2FzIHBhc3NlZFxuICAgICAgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gc3ByaXRlO1xuICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnc3RyaW5nJyAmJiBzZWxmLl9zdGF0ZSA9PT0gJ2xvYWRlZCcgJiYgIXNlbGYuX3Nwcml0ZVtzcHJpdGVdKSB7XG4gICAgICAgIC8vIElmIHRoZSBwYXNzZWQgc3ByaXRlIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBVc2UgdGhlIGRlZmF1bHQgc291bmQgc3ByaXRlIChwbGF5cyB0aGUgZnVsbCBhdWRpbyBsZW5ndGgpLlxuICAgICAgICBzcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHNpbmdsZSBwYXVzZWQgc291bmQgdGhhdCBpc24ndCBlbmRlZC5cbiAgICAgICAgLy8gSWYgdGhlcmUgaXMsIHBsYXkgdGhhdCBzb3VuZC4gSWYgbm90LCBjb250aW51ZSBhcyB1c3VhbC5cbiAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHZhciBudW0gPSAwO1xuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCAmJiAhc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgICAgICBudW0rKztcbiAgICAgICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbaV0uX2lkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChudW0gPT09IDEpIHtcbiAgICAgICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzZWxlY3RlZCBub2RlLCBvciBnZXQgb25lIGZyb20gdGhlIHBvb2wuXG4gICAgICB2YXIgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9pbmFjdGl2ZVNvdW5kKCk7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgaWYgKCFzb3VuZCkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0IHRoZSBzcHJpdGUgZGVmaW5pdGlvbi5cbiAgICAgIGlmIChpZCAmJiAhc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGUgfHwgJ19fZGVmYXVsdCc7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCB3ZSBtdXN0IHdhaXQgdG8gZ2V0IHRoZSBhdWRpbydzIGR1cmF0aW9uLlxuICAgICAgLy8gV2UgYWxzbyBuZWVkIHRvIHdhaXQgdG8gbWFrZSBzdXJlIHdlIGRvbid0IHJ1biBpbnRvIHJhY2UgY29uZGl0aW9ucyB3aXRoXG4gICAgICAvLyB0aGUgb3JkZXIgb2YgZnVuY3Rpb24gY2FsbHMuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIC8vIFNldCB0aGUgc3ByaXRlIHZhbHVlIG9uIHRoaXMgc291bmQuXG4gICAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgICAgLy8gTWFyayB0aGlzIHNvdW5kIGFzIG5vdCBlbmRlZCBpbiBjYXNlIGFub3RoZXIgc291bmQgaXMgcGxheWVkIGJlZm9yZSB0aGlzIG9uZSBsb2Fkcy5cbiAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgICAgLy8gQWRkIHRoZSBzb3VuZCB0byB0aGUgcXVldWUgdG8gYmUgcGxheWVkIG9uIGxvYWQuXG4gICAgICAgIHZhciBzb3VuZElkID0gc291bmQuX2lkO1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoc291bmRJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc291bmRJZDtcbiAgICAgIH1cblxuICAgICAgLy8gRG9uJ3QgcGxheSB0aGUgc291bmQgaWYgYW4gaWQgd2FzIHBhc3NlZCBhbmQgaXQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgaWYgKGlkICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgIC8vIFRyaWdnZXIgdGhlIHBsYXkgZXZlbnQsIGluIG9yZGVyIHRvIGtlZXAgaXRlcmF0aW5nIHRocm91Z2ggcXVldWUuXG4gICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoJ3BsYXknKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgQXVkaW9Db250ZXh0IGlzbid0IHN1c3BlbmRlZCwgYW5kIHJlc3VtZSBpdCBpZiBpdCBpcy5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBIb3dsZXIuX2F1dG9SZXN1bWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGV0ZXJtaW5lIGhvdyBsb25nIHRvIHBsYXkgZm9yIGFuZCB3aGVyZSB0byBzdGFydCBwbGF5aW5nLlxuICAgICAgdmFyIHNlZWsgPSBNYXRoLm1heCgwLCBzb3VuZC5fc2VlayA+IDAgPyBzb3VuZC5fc2VlayA6IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMCk7XG4gICAgICB2YXIgZHVyYXRpb24gPSBNYXRoLm1heCgwLCAoKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrKTtcbiAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICB2YXIgc3RhcnQgPSBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDA7XG4gICAgICB2YXIgc3RvcCA9IChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDA7XG4gICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAvLyBNYXJrIHRoZSBzb3VuZCBhcyBlbmRlZCBpbnN0YW50bHkgc28gdGhhdCB0aGlzIGFzeW5jIHBsYXliYWNrXG4gICAgICAvLyBkb2Vzbid0IGdldCBncmFiYmVkIGJ5IGFub3RoZXIgY2FsbCB0byBwbGF5IHdoaWxlIHRoaXMgb25lIHdhaXRzIHRvIHN0YXJ0LlxuICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyYW1ldGVycyBvZiB0aGUgc291bmQuXG4gICAgICB2YXIgc2V0UGFyYW1zID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICBzb3VuZC5fc3RhcnQgPSBzdGFydDtcbiAgICAgICAgc291bmQuX3N0b3AgPSBzdG9wO1xuICAgICAgICBzb3VuZC5fbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcbiAgICAgIH07XG5cbiAgICAgIC8vIEVuZCB0aGUgc291bmQgaW5zdGFudGx5IGlmIHNlZWsgaXMgYXQgdGhlIGVuZC5cbiAgICAgIGlmIChzZWVrID49IHN0b3ApIHtcbiAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEJlZ2luIHRoZSBhY3R1YWwgcGxheWJhY2suXG4gICAgICB2YXIgbm9kZSA9IHNvdW5kLl9ub2RlO1xuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIFdlYiBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlXZWJBdWRpbyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgc2VsZi5fcmVmcmVzaEJ1ZmZlcihzb3VuZCk7XG5cbiAgICAgICAgICAvLyBTZXR1cCB0aGUgcGxheWJhY2sgcGFyYW1zLlxuICAgICAgICAgIHZhciB2b2wgPSAoc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkKSA/IDAgOiBzb3VuZC5fdm9sdW1lO1xuICAgICAgICAgIG5vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgICAgLy8gUGxheSB0aGUgc291bmQgdXNpbmcgdGhlIHN1cHBvcnRlZCBtZXRob2QuXG4gICAgICAgICAgaWYgKHR5cGVvZiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTdGFydCBhIG5ldyB0aW1lciBpZiBub25lIGlzIHByZXNlbnQuXG4gICAgICAgICAgaWYgKHRpbWVvdXQgIT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgIH0sIDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBpZiAoSG93bGVyLnN0YXRlID09PSAncnVubmluZycgJiYgSG93bGVyLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICAgIHBsYXlXZWJBdWRpbygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBhdWRpbyBjb250ZXh0IHRvIHJlc3VtZSBiZWZvcmUgcGxheWluZy5cbiAgICAgICAgICBzZWxmLm9uY2UoJ3Jlc3VtZScsIHBsYXlXZWJBdWRpbyk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIEhUTUw1IEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheUh0bWw1ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgbm9kZS5tdXRlZCA9IHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBIb3dsZXIuX211dGVkIHx8IG5vZGUubXV0ZWQ7XG4gICAgICAgICAgbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAvLyBTb21lIGJyb3dzZXJzIHdpbGwgdGhyb3cgYW4gZXJyb3IgaWYgdGhpcyBpcyBjYWxsZWQgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgcGxheSA9IG5vZGUucGxheSgpO1xuXG4gICAgICAgICAgICAvLyBTdXBwb3J0IG9sZGVyIGJyb3dzZXJzIHRoYXQgZG9uJ3Qgc3VwcG9ydCBwcm9taXNlcywgYW5kIHRodXMgZG9uJ3QgaGF2ZSB0aGlzIGlzc3VlLlxuICAgICAgICAgICAgaWYgKHBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIChwbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgcGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICAgICAgICAvLyBJbXBsZW1lbnRzIGEgbG9jayB0byBwcmV2ZW50IERPTUV4Y2VwdGlvbjogVGhlIHBsYXkoKSByZXF1ZXN0IHdhcyBpbnRlcnJ1cHRlZCBieSBhIGNhbGwgdG8gcGF1c2UoKS5cbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgICAgIC8vIFNldCBwYXJhbSB2YWx1ZXMgaW1tZWRpYXRlbHkuXG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuXG4gICAgICAgICAgICAgIC8vIFJlbGVhc2VzIHRoZSBsb2NrIGFuZCBleGVjdXRlcyBxdWV1ZWQgYWN0aW9ucy5cbiAgICAgICAgICAgICAgcGxheVxuICAgICAgICAgICAgICAgIC50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIG5vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcblxuICAgICAgICAgICAgICAgICAgLy8gUmVzZXQgdGhlIGVuZGVkIGFuZCBwYXVzZWQgdmFsdWVzLlxuICAgICAgICAgICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR0aW5nIHJhdGUgYmVmb3JlIHBsYXlpbmcgd29uJ3Qgd29yayBpbiBJRSwgc28gd2Ugc2V0IGl0IGFnYWluIGhlcmUuXG4gICAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgICAvLyBJZiB0aGUgbm9kZSBpcyBzdGlsbCBwYXVzZWQsIHRoZW4gd2UgY2FuIGFzc3VtZSB0aGVyZSB3YXMgYSBwbGF5YmFjayBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChub2RlLnBhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHVwIHRoZSBlbmQgdGltZXIgb24gc3ByaXRlcyBvciBsaXN0ZW4gZm9yIHRoZSBlbmRlZCBldmVudC5cbiAgICAgICAgICAgIGlmIChzcHJpdGUgIT09ICdfX2RlZmF1bHQnIHx8IHNvdW5kLl9sb29wKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgIC8vIEZpcmUgZW5kZWQgb24gdGhpcyBhdWRpbyBub2RlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcblxuICAgICAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICAgIH07XG4gICAgICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCBlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBJZiB0aGlzIGlzIHN0cmVhbWluZyBhdWRpbywgbWFrZSBzdXJlIHRoZSBzcmMgaXMgc2V0IGFuZCBsb2FkIGFnYWluLlxuICAgICAgICBpZiAobm9kZS5zcmMgPT09ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQScpIHtcbiAgICAgICAgICBub2RlLnNyYyA9IHNlbGYuX3NyYztcbiAgICAgICAgICBub2RlLmxvYWQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYXkgaW1tZWRpYXRlbHkgaWYgcmVhZHksIG9yIHdhaXQgZm9yIHRoZSAnY2FucGxheXRocm91Z2gnZSB2ZW50LlxuICAgICAgICB2YXIgbG9hZGVkTm9SZWFkeVN0YXRlID0gKHdpbmRvdyAmJiB3aW5kb3cuZWplY3RhKSB8fCAoIW5vZGUucmVhZHlTdGF0ZSAmJiBIb3dsZXIuX25hdmlnYXRvci5pc0NvY29vbkpTKTtcbiAgICAgICAgaWYgKG5vZGUucmVhZHlTdGF0ZSA+PSAzIHx8IGxvYWRlZE5vUmVhZHlTdGF0ZSkge1xuICAgICAgICAgIHBsYXlIdG1sNSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgICAgIHZhciBsaXN0ZW5lciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgICAgIFxuICAgICAgICAgICAgLy8gQmVnaW4gcGxheWJhY2suXG4gICAgICAgICAgICBwbGF5SHRtbDUoKTtcblxuICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQYXVzZSBwbGF5YmFjayBhbmQgc2F2ZSBjdXJyZW50IHBvc2l0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBwYXVzZSBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgcGF1c2U6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkIG9yIGEgcGxheSgpIHByb21pc2UgaXMgcGVuZGluZywgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHBhdXNlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwYXVzZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHBhdXNlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VsZi5zZWVrKGlkc1tpXSk7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpcmUgdGhlIHBhdXNlIGV2ZW50LCB1bmxlc3MgYHRydWVgIGlzIHBhc3NlZCBhcyB0aGUgMm5kIGFyZ3VtZW50LlxuICAgICAgICBpZiAoIWFyZ3VtZW50c1sxXSkge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BhdXNlJywgc291bmQgPyBzb3VuZC5faWQgOiBudWxsKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RvcCBwbGF5YmFjayBhbmQgcmVzZXQgdG8gc3RhcnQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHN0b3AgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oaWQsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc3RvcCB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc3RvcCcsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc3RvcChpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgc3RvcHBlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCdzIEF1ZGlvQnVmZmVyU291cmNlTm9kZSBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcblxuICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbGl2ZSBzdHJlYW0sIHN0b3AgZG93bmxvYWQgb25jZSB0aGUgYXVkaW8gaXMgc3RvcHBlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc3RvcCcsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBNdXRlL3VubXV0ZSBhIHNpbmdsZSBzb3VuZCBvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBTZXQgdG8gdHJ1ZSB0byBtdXRlIGFuZCBmYWxzZSB0byB1bm11dGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBUaGUgc291bmQgSUQgdG8gdXBkYXRlIChvbWl0IHRvIG11dGUvdW5tdXRlIGFsbCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBtdXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ211dGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLm11dGUobXV0ZWQsIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBhcHBseWluZyBtdXRlL3VubXV0ZSB0byBhbGwgc291bmRzLCB1cGRhdGUgdGhlIGdyb3VwJ3MgdmFsdWUuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICBpZiAodHlwZW9mIG11dGVkID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9tdXRlZDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBtdXRlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgYWN0aXZlIGZhZGUgYW5kIHNldCB0aGUgdm9sdW1lIHRvIHRoZSBlbmQgdmFsdWUuXG4gICAgICAgICAgaWYgKHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoc291bmQuX2lkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc291bmQuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSBIb3dsZXIuX211dGVkID8gdHJ1ZSA6IG11dGVkO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ211dGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSB2b2x1bWUgb2YgdGhpcyBzb3VuZCBvciBvZiB0aGUgSG93bCBncm91cC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgdm9sdW1lKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2b2x1bWUgdmFsdWUuXG4gICAgICogICB2b2x1bWUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCB2b2x1bWUuXG4gICAgICogICB2b2x1bWUodm9sKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICB2b2x1bWUodm9sLCBpZCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciB2b2wsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSB2YWx1ZSBvZiB0aGUgZ3JvdXBzJyB2b2x1bWUuXG4gICAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxIHx8IGFyZ3MubGVuZ3RoID09PSAyICYmIHR5cGVvZiBhcmdzWzFdID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgdm9sdW1lLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdm9sdW1lLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHZvbHVtZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICd2b2x1bWUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi52b2x1bWUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgdm9sdW1lLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICAgIGlmICghYXJnc1syXSkge1xuICAgICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZFtpXSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSB2b2wgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3ZvbHVtZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX3NvdW5kc1swXTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3ZvbHVtZSA6IDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGYWRlIGEgY3VycmVudGx5IHBsYXlpbmcgc291bmQgYmV0d2VlbiB0d28gdm9sdW1lcyAoaWYgbm8gaWQgaXMgcGFzc2VkLCBhbGwgc291bmRzIHdpbGwgZmFkZSkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgKG9taXQgdG8gZmFkZSBhbGwgc291bmRzKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGZhZGU6IGZ1bmN0aW9uKGZyb20sIHRvLCBsZW4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gZmFkZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnZmFkZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuZmFkZShmcm9tLCB0bywgbGVuLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSB0by9mcm9tL2xlbiB2YWx1ZXMgYXJlIG51bWJlcnMuXG4gICAgICBmcm9tID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdChmcm9tKSksIDEpO1xuICAgICAgdG8gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRvKSksIDEpO1xuICAgICAgbGVuID0gcGFyc2VGbG9hdChsZW4pO1xuXG4gICAgICAvLyBTZXQgdGhlIHZvbHVtZSB0byB0aGUgc3RhcnQgcG9zaXRpb24uXG4gICAgICBzZWxmLnZvbHVtZShmcm9tLCBpZCk7XG5cbiAgICAgIC8vIEZhZGUgdGhlIHZvbHVtZSBvZiBvbmUgb3IgYWxsIHNvdW5kcy5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIGxpbmVhciBmYWRlIG9yIGZhbGwgYmFjayB0byB0aW1lb3V0cyB3aXRoIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBTdG9wIHRoZSBwcmV2aW91cyBmYWRlIGlmIG5vIHNwcml0ZSBpcyBiZWluZyB1c2VkIChvdGhlcndpc2UsIHZvbHVtZSBoYW5kbGVzIHRoaXMpLlxuICAgICAgICAgIGlmICghaWQpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbywgbGV0IHRoZSBuYXRpdmUgbWV0aG9kcyBkbyB0aGUgYWN0dWFsIGZhZGUuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgIHZhciBjdXJyZW50VGltZSA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG4gICAgICAgICAgICB2YXIgZW5kID0gY3VycmVudFRpbWUgKyAobGVuIC8gMTAwMCk7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gZnJvbTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUoZnJvbSwgY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0bywgZW5kKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9zdGFydEZhZGVJbnRlcnZhbChzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWRzW2ldLCB0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RhcnRzIHRoZSBpbnRlcm5hbCBpbnRlcnZhbCB0byBmYWRlIGEgc291bmQuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBzb3VuZCBSZWZlcmVuY2UgdG8gc291bmQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGlzR3JvdXAgICBJZiB0cnVlLCBzZXQgdGhlIHZvbHVtZSBvbiB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgX3N0YXJ0RmFkZUludGVydmFsOiBmdW5jdGlvbihzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWQsIGlzR3JvdXApIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB2b2wgPSBmcm9tO1xuICAgICAgdmFyIGRpZmYgPSB0byAtIGZyb207XG4gICAgICB2YXIgc3RlcHMgPSBNYXRoLmFicyhkaWZmIC8gMC4wMSk7XG4gICAgICB2YXIgc3RlcExlbiA9IE1hdGgubWF4KDQsIChzdGVwcyA+IDApID8gbGVuIC8gc3RlcHMgOiBsZW4pO1xuICAgICAgdmFyIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcblxuICAgICAgLy8gU3RvcmUgdGhlIHZhbHVlIGJlaW5nIGZhZGVkIHRvLlxuICAgICAgc291bmQuX2ZhZGVUbyA9IHRvO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSB2YWx1ZSBvbiBlYWNoIGludGVydmFsIHRpY2suXG4gICAgICBzb3VuZC5faW50ZXJ2YWwgPSBzZXRJbnRlcnZhbChmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgYmFzZWQgb24gdGhlIHRpbWUgc2luY2UgdGhlIGxhc3QgdGljay5cbiAgICAgICAgdmFyIHRpY2sgPSAoRGF0ZS5ub3coKSAtIGxhc3RUaWNrKSAvIGxlbjtcbiAgICAgICAgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuICAgICAgICB2b2wgKz0gZGlmZiAqIHRpY2s7XG5cbiAgICAgICAgLy8gUm91bmQgdG8gd2l0aGluIDIgZGVjaW1hbCBwb2ludHMuXG4gICAgICAgIHZvbCA9IE1hdGgucm91bmQodm9sICogMTAwKSAvIDEwMDtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHZvbHVtZSBpcyBpbiB0aGUgcmlnaHQgYm91bmRzLlxuICAgICAgICBpZiAoZGlmZiA8IDApIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1heCh0bywgdm9sKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1pbih0bywgdm9sKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoYW5nZSB0aGUgdm9sdW1lLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYudm9sdW1lKHZvbCwgc291bmQuX2lkLCB0cnVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAncyB2b2x1bWUuXG4gICAgICAgIGlmIChpc0dyb3VwKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB0aGUgZmFkZSBpcyBjb21wbGV0ZSwgc3RvcCBpdCBhbmQgZmlyZSBldmVudC5cbiAgICAgICAgaWYgKCh0byA8IGZyb20gJiYgdm9sIDw9IHRvKSB8fCAodG8gPiBmcm9tICYmIHZvbCA+PSB0bykpIHtcbiAgICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh0bywgc291bmQuX2lkKTtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSwgc3RlcExlbik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEludGVybmFsIG1ldGhvZCB0aGF0IHN0b3BzIHRoZSBjdXJyZW50bHkgcGxheWluZyBmYWRlIHdoZW5cbiAgICAgKiBhIG5ldyBmYWRlIHN0YXJ0cywgdm9sdW1lIGlzIGNoYW5nZWQgb3IgdGhlIHNvdW5kIGlzIHN0b3BwZWQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfc3RvcEZhZGU6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQgJiYgc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICBzZWxmLnZvbHVtZShzb3VuZC5fZmFkZVRvLCBpZCk7XG4gICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgaWQpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgbG9vcCBwYXJhbWV0ZXIgb24gYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgbG9vcCgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AobG9vcCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBmb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICBsb29wKGxvb3AsIGlkKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL0Jvb2xlYW59IFJldHVybnMgc2VsZiBvciBjdXJyZW50IGxvb3AgdmFsdWUuXG4gICAgICovXG4gICAgbG9vcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBsb29wLCBpZCwgc291bmQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGZvciBsb29wIGFuZCBpZC5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIGdyb3UncyBsb29wIHZhbHVlLlxuICAgICAgICByZXR1cm4gc2VsZi5fbG9vcDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgICBzZWxmLl9sb29wID0gbG9vcDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIGxvb3AgdmFsdWUuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fbG9vcCA6IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbG9vcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbG9vcCA9IGxvb3A7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBsb29wO1xuICAgICAgICAgICAgaWYgKGxvb3ApIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wO1xuXG4gICAgICAgICAgICAgIC8vIElmIHBsYXlpbmcsIHJlc3RhcnQgcGxheWJhY2sgdG8gZW5zdXJlIGxvb3BpbmcgdXBkYXRlcy5cbiAgICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZHNbaV0pKSB7XG4gICAgICAgICAgICAgICAgc2VsZi5wYXVzZShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICAgIHNlbGYucGxheShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBwbGF5YmFjayByYXRlIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHJhdGUoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKHJhdGUpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICByYXRlKHJhdGUsIGlkKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICovXG4gICAgcmF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciByYXRlLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCByYXRlIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyByYXRlIHZhbHVlLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBsYXliYWNrIHJhdGUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZhbHVlLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiByYXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwbGF5YmFjayByYXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICdyYXRlJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYucmF0ZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCByYXRlLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3JhdGUgPSByYXRlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICAvLyBLZWVwIHRyYWNrIG9mIG91ciBwb3NpdGlvbiB3aGVuIHRoZSByYXRlIGNoYW5nZWQgYW5kIHVwZGF0ZSB0aGUgcGxheWJhY2tcbiAgICAgICAgICAgIC8vIHN0YXJ0IHBvc2l0aW9uIHNvIHdlIGNhbiBwcm9wZXJseSBhZGp1c3QgdGhlIHNlZWsgcG9zaXRpb24gZm9yIHRpbWUgZWxhcHNlZC5cbiAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRbaV0pKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBzZWxmLl93ZWJBdWRpbyA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgOiBzb3VuZC5fcGxheVN0YXJ0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgc291bmQuX3JhdGUgPSByYXRlO1xuXG4gICAgICAgICAgICAvLyBDaGFuZ2UgdGhlIHBsYXliYWNrIHJhdGUuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUocmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBsYXliYWNrUmF0ZSA9IHJhdGU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFJlc2V0IHRoZSB0aW1lcnMuXG4gICAgICAgICAgICB2YXIgc2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICB2YXIgZHVyYXRpb24gPSAoKHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWs7XG4gICAgICAgICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuXG4gICAgICAgICAgICAvLyBTdGFydCBhIG5ldyBlbmQgdGltZXIgaWYgc291bmQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gfHwgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZFtpXSk7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgncmF0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9yYXRlIDogc2VsZi5fcmF0ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHNlZWsgcG9zaXRpb24gb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgc2VlaygpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoc2VlaykgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgc291bmQgbm9kZS5cbiAgICAgKiAgIHNlZWsoc2VlaywgaWQpIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKi9cbiAgICBzZWVrOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHNlZWssIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2UgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGVyZSBpcyBubyBJRCwgYmFpbCBvdXQuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICByZXR1cm4gMDtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzZWVrIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzZWVrJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zZWVrLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiBzZWVrID49IDApIHtcbiAgICAgICAgICAvLyBQYXVzZSB0aGUgc291bmQgYW5kIHVwZGF0ZSBwb3NpdGlvbiBmb3IgcmVzdGFydGluZyBwbGF5YmFjay5cbiAgICAgICAgICB2YXIgcGxheWluZyA9IHNlbGYucGxheWluZyhpZCk7XG4gICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQsIHRydWUpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIE1vdmUgdGhlIHBvc2l0aW9uIG9mIHRoZSB0cmFjayBhbmQgY2FuY2VsIHRpbWVyLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgc2VlayBwb3NpdGlvbiBmb3IgSFRNTDUgQXVkaW8uXG4gICAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU2VlayBhbmQgZW1pdCB3aGVuIHJlYWR5LlxuICAgICAgICAgIHZhciBzZWVrQW5kRW1pdCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgaWYgdGhlIHNvdW5kIHdhcyBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkLCB0cnVlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc2VlaycsIGlkKTtcbiAgICAgICAgICB9O1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIHBsYXkgbG9jayB0byBiZSB1bnNldCBiZWZvcmUgZW1pdHRpbmcgKEhUTUw1IEF1ZGlvKS5cbiAgICAgICAgICBpZiAocGxheWluZyAmJiAhc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciBlbWl0U2VlayA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciByZWFsVGltZSA9IHNlbGYucGxheWluZyhpZCkgPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIC0gc291bmQuX3BsYXlTdGFydCA6IDA7XG4gICAgICAgICAgICB2YXIgcmF0ZVNlZWsgPSBzb3VuZC5fcmF0ZVNlZWsgPyBzb3VuZC5fcmF0ZVNlZWsgLSBzb3VuZC5fc2VlayA6IDA7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX3NlZWsgKyAocmF0ZVNlZWsgKyByZWFsVGltZSAqIE1hdGguYWJzKHNvdW5kLl9yYXRlKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGlmIGEgc3BlY2lmaWMgc291bmQgaXMgY3VycmVudGx5IHBsYXlpbmcgb3Igbm90IChpZiBpZCBpcyBwcm92aWRlZCksIG9yIGNoZWNrIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGUgc291bmRzIGluIHRoZSBncm91cCBpcyBwbGF5aW5nIG9yIG5vdC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCB0aGUgd2hvbGUgc291bmQgZ3JvdXAgaXMgY2hlY2tlZC5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufSBUcnVlIGlmIHBsYXlpbmcgYW5kIGZhbHNlIGlmIG5vdC5cbiAgICAgKi9cbiAgICBwbGF5aW5nOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBDaGVjayB0aGUgcGFzc2VkIHNvdW5kIElEIChpZiBhbnkpLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gIXNvdW5kLl9wYXVzZWQgOiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlLCBsb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hlY2sgaWYgYW55IGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgdGhlIGR1cmF0aW9uIG9mIHRoaXMgc291bmQuIFBhc3NpbmcgYSBzb3VuZCBpZCB3aWxsIHJldHVybiB0aGUgc3ByaXRlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgcmV0dXJuIGZ1bGwgc291cmNlIGR1cmF0aW9uLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gQXVkaW8gZHVyYXRpb24gaW4gc2Vjb25kcy5cbiAgICAgKi9cbiAgICBkdXJhdGlvbjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBkdXJhdGlvbiA9IHNlbGYuX2R1cmF0aW9uO1xuXG4gICAgICAvLyBJZiB3ZSBwYXNzIGFuIElELCBnZXQgdGhlIHNvdW5kIGFuZCByZXR1cm4gdGhlIHNwcml0ZSBsZW5ndGguXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGR1cmF0aW9uID0gc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdIC8gMTAwMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGR1cmF0aW9uO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm5zIHRoZSBjdXJyZW50IGxvYWRlZCBzdGF0ZSBvZiB0aGlzIEhvd2wuXG4gICAgICogQHJldHVybiB7U3RyaW5nfSAndW5sb2FkZWQnLCAnbG9hZGluZycsICdsb2FkZWQnXG4gICAgICovXG4gICAgc3RhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3N0YXRlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgdGhlIGN1cnJlbnQgSG93bCBvYmplY3QuXG4gICAgICogVGhpcyB3aWxsIGltbWVkaWF0ZWx5IHN0b3AgYWxsIHNvdW5kIGluc3RhbmNlcyBhdHRhY2hlZCB0byB0aGlzIGdyb3VwLlxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFN0b3AgcGxheWluZyBhbnkgYWN0aXZlIHNvdW5kcy5cbiAgICAgIHZhciBzb3VuZHMgPSBzZWxmLl9zb3VuZHM7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8c291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIFN0b3AgdGhlIHNvdW5kIGlmIGl0IGlzIGN1cnJlbnRseSBwbGF5aW5nLlxuICAgICAgICBpZiAoIXNvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgc2VsZi5zdG9wKHNvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoZSBzb3VyY2Ugb3IgZGlzY29ubmVjdC5cbiAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIFNldCB0aGUgc291cmNlIHRvIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZHNbaV0uX25vZGUpO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIGFueSBldmVudCBsaXN0ZW5lcnMuXG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc291bmRzW2ldLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNvdW5kc1tpXS5fbG9hZEZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc291bmRzW2ldLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gUmVsZWFzZSB0aGUgQXVkaW8gb2JqZWN0IGJhY2sgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgSG93bGVyLl9yZWxlYXNlSHRtbDVBdWRpbyhzb3VuZHNbaV0uX25vZGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRW1wdHkgb3V0IGFsbCBvZiB0aGUgbm9kZXMuXG4gICAgICAgIGRlbGV0ZSBzb3VuZHNbaV0uX25vZGU7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIGFsbCB0aW1lcnMgYXJlIGNsZWFyZWQgb3V0LlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kc1tpXS5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgdGhlIHJlZmVyZW5jZXMgaW4gdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAgdmFyIGluZGV4ID0gSG93bGVyLl9ob3dscy5pbmRleE9mKHNlbGYpO1xuICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgSG93bGVyLl9ob3dscy5zcGxpY2UoaW5kZXgsIDEpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZWxldGUgdGhpcyBzb3VuZCBmcm9tIHRoZSBjYWNoZSAoaWYgbm8gb3RoZXIgSG93bCBpcyB1c2luZyBpdCkuXG4gICAgICB2YXIgcmVtQ2FjaGUgPSB0cnVlO1xuICAgICAgZm9yIChpPTA7IGk8SG93bGVyLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoSG93bGVyLl9ob3dsc1tpXS5fc3JjID09PSBzZWxmLl9zcmMgfHwgc2VsZi5fc3JjLmluZGV4T2YoSG93bGVyLl9ob3dsc1tpXS5fc3JjKSA+PSAwKSB7XG4gICAgICAgICAgcmVtQ2FjaGUgPSBmYWxzZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2FjaGUgJiYgcmVtQ2FjaGUpIHtcbiAgICAgICAgZGVsZXRlIGNhY2hlW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIGdsb2JhbCBlcnJvcnMuXG4gICAgICBIb3dsZXIubm9BdWRpbyA9IGZhbHNlO1xuXG4gICAgICAvLyBDbGVhciBvdXQgYHNlbGZgLlxuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmID0gbnVsbDtcblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIG9uY2UgIChJTlRFUk5BTCkgTWFya3MgZXZlbnQgdG8gZmlyZSBvbmx5IG9uY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCwgb25jZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgZXZlbnRzLnB1c2gob25jZSA/IHtpZDogaWQsIGZuOiBmbiwgb25jZTogb25jZX0gOiB7aWQ6IGlkLCBmbjogZm59KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlbW92ZSBhIGN1c3RvbSBldmVudC4gQ2FsbCB3aXRob3V0IHBhcmFtZXRlcnMgdG8gcmVtb3ZlIGFsbCBldmVudHMuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIHJlbW92ZS4gTGVhdmUgZW1wdHkgdG8gcmVtb3ZlIGFsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IHJlbW92ZSBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvZmY6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBBbGxvdyBwYXNzaW5nIGp1c3QgYW4gZXZlbnQgYW5kIElELlxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBmbjtcbiAgICAgICAgZm4gPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBpZiAoZm4gfHwgaWQpIHtcbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCByZW1vdmUgdGhlIHBhc3NlZCBmdW5jdGlvbi5cbiAgICAgICAgZm9yIChpPTA7IGk8ZXZlbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgdmFyIGlzSWQgPSAoaWQgPT09IGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgaWYgKGZuID09PSBldmVudHNbaV0uZm4gJiYgaXNJZCB8fCAhZm4gJiYgaXNJZCkge1xuICAgICAgICAgICAgZXZlbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldmVudCkge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiB0aGlzIHR5cGUuXG4gICAgICAgIHNlbGZbJ19vbicgKyBldmVudF0gPSBbXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIGV2ZXJ5IHR5cGUuXG4gICAgICAgIHZhciBrZXlzID0gT2JqZWN0LmtleXMoc2VsZik7XG4gICAgICAgIGZvciAoaT0wOyBpPGtleXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoKGtleXNbaV0uaW5kZXhPZignX29uJykgPT09IDApICYmIEFycmF5LmlzQXJyYXkoc2VsZltrZXlzW2ldXSkpIHtcbiAgICAgICAgICAgIHNlbGZba2V5c1tpXV0gPSBbXTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudCBhbmQgcmVtb3ZlIGl0IG9uY2UgZmlyZWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb25jZTogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLm9uKGV2ZW50LCBmbiwgaWQsIDEpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRW1pdCBhbGwgZXZlbnRzIG9mIGEgc3BlY2lmaWMgdHlwZSBhbmQgcGFzcyB0aGUgc291bmQgaWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgU291bmQgSUQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBtc2cgICBNZXNzYWdlIHRvIGdvIHdpdGggZXZlbnQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW1pdDogZnVuY3Rpb24oZXZlbnQsIGlkLCBtc2cpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIGZpcmUgYWxsIGZ1bmN0aW9ucy5cbiAgICAgIGZvciAodmFyIGk9ZXZlbnRzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgLy8gT25seSBmaXJlIHRoZSBsaXN0ZW5lciBpZiB0aGUgY29ycmVjdCBJRCBpcyB1c2VkLlxuICAgICAgICBpZiAoIWV2ZW50c1tpXS5pZCB8fCBldmVudHNbaV0uaWQgPT09IGlkIHx8IGV2ZW50ID09PSAnbG9hZCcpIHtcbiAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKGZuKSB7XG4gICAgICAgICAgICBmbi5jYWxsKHRoaXMsIGlkLCBtc2cpO1xuICAgICAgICAgIH0uYmluZChzZWxmLCBldmVudHNbaV0uZm4pLCAwKTtcblxuICAgICAgICAgIC8vIElmIHRoaXMgZXZlbnQgd2FzIHNldHVwIHdpdGggYG9uY2VgLCByZW1vdmUgaXQuXG4gICAgICAgICAgaWYgKGV2ZW50c1tpXS5vbmNlKSB7XG4gICAgICAgICAgICBzZWxmLm9mZihldmVudCwgZXZlbnRzW2ldLmZuLCBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQYXNzIHRoZSBldmVudCB0eXBlIGludG8gbG9hZCBxdWV1ZSBzbyB0aGF0IGl0IGNhbiBjb250aW51ZSBzdGVwcGluZy5cbiAgICAgIHNlbGYuX2xvYWRRdWV1ZShldmVudCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBRdWV1ZSBvZiBhY3Rpb25zIGluaXRpYXRlZCBiZWZvcmUgdGhlIHNvdW5kIGhhcyBsb2FkZWQuXG4gICAgICogVGhlc2Ugd2lsbCBiZSBjYWxsZWQgaW4gc2VxdWVuY2UsIHdpdGggdGhlIG5leHQgb25seSBmaXJpbmdcbiAgICAgKiBhZnRlciB0aGUgcHJldmlvdXMgaGFzIGZpbmlzaGVkIGV4ZWN1dGluZyAoZXZlbiBpZiBhc3luYyBsaWtlIHBsYXkpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2xvYWRRdWV1ZTogZnVuY3Rpb24oZXZlbnQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX3F1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdmFyIHRhc2sgPSBzZWxmLl9xdWV1ZVswXTtcblxuICAgICAgICAvLyBSZW1vdmUgdGhpcyB0YXNrIGlmIGEgbWF0Y2hpbmcgZXZlbnQgd2FzIHBhc3NlZC5cbiAgICAgICAgaWYgKHRhc2suZXZlbnQgPT09IGV2ZW50KSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUuc2hpZnQoKTtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgdGFzayBpZiBubyBldmVudCB0eXBlIGlzIHBhc3NlZC5cbiAgICAgICAgaWYgKCFldmVudCkge1xuICAgICAgICAgIHRhc2suYWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZpcmVkIHdoZW4gcGxheWJhY2sgZW5kcyBhdCB0aGUgZW5kIG9mIHRoZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW5kZWQ6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc3ByaXRlID0gc291bmQuX3Nwcml0ZTtcblxuICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIElFIGFuZCB0aGVyZSB3YXMgbmV0d29yayBsYXRlbmN5IHdlIG1heSBiZSBjbGlwcGluZ1xuICAgICAgLy8gYXVkaW8gYmVmb3JlIGl0IGNvbXBsZXRlcyBwbGF5aW5nLiBMZXRzIGNoZWNrIHRoZSBub2RlIHRvIG1ha2Ugc3VyZSBpdFxuICAgICAgLy8gYmVsaWV2ZXMgaXQgaGFzIGNvbXBsZXRlZCwgYmVmb3JlIGVuZGluZyB0aGUgcGxheWJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5wYXVzZWQgJiYgIXNvdW5kLl9ub2RlLmVuZGVkICYmIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lIDwgc291bmQuX3N0b3ApIHtcbiAgICAgICAgc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgMTAwKTtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIFNob3VsZCB0aGlzIHNvdW5kIGxvb3A/XG4gICAgICB2YXIgbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcblxuICAgICAgLy8gRmlyZSB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICBzZWxmLl9lbWl0KCdlbmQnLCBzb3VuZC5faWQpO1xuXG4gICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBmb3IgSFRNTDUgQXVkaW8gbG9vcC5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhpcyB0aW1lciBpZiBvbiBhIFdlYiBBdWRpbyBsb29wLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgIHZhciB0aW1lb3V0ID0gKChzb3VuZC5fc3RvcCAtIHNvdW5kLl9zdGFydCkgKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFyayB0aGUgbm9kZSBhcyBwYXVzZWQuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcblxuICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuXG4gICAgICAgIC8vIEF0dGVtcHQgdG8gYXV0by1zdXNwZW5kIEF1ZGlvQ29udGV4dCBpZiBubyBzb3VuZHMgYXJlIHN0aWxsIHBsYXlpbmcuXG4gICAgICAgIEhvd2xlci5fYXV0b1N1c3BlbmQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2hlbiB1c2luZyBhIHNwcml0ZSwgZW5kIHRoZSB0cmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDbGVhciB0aGUgZW5kIHRpbWVyIGZvciBhIHNvdW5kIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElELlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFyVGltZXI6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRdKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSB0aW1lb3V0IG9yIHJlbW92ZSB0aGUgZW5kZWQgbGlzdGVuZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5fZW5kVGltZXJzW2lkXSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9lbmRUaW1lcnNbaWRdKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbaWRdLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZGVsZXRlIHNlbGYuX2VuZFRpbWVyc1tpZF07XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gdGhlIHNvdW5kIGlkZW50aWZpZWQgYnkgdGhpcyBJRCwgb3IgcmV0dXJuIG51bGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBTb3VuZCBJRFxuICAgICAqIEByZXR1cm4ge09iamVjdH0gICAgU291bmQgb2JqZWN0IG9yIG51bGwuXG4gICAgICovXG4gICAgX3NvdW5kQnlJZDogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGZpbmQgdGhlIG9uZSB3aXRoIHRoaXMgSUQuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChpZCA9PT0gc2VsZi5fc291bmRzW2ldLl9pZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV07XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBpbmFjdGl2ZSBzb3VuZCBmcm9tIHRoZSBwb29sIG9yIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICogQHJldHVybiB7U291bmR9IFNvdW5kIHBsYXliYWNrIG9iamVjdC5cbiAgICAgKi9cbiAgICBfaW5hY3RpdmVTb3VuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIHNlbGYuX2RyYWluKCk7XG5cbiAgICAgIC8vIEZpbmQgdGhlIGZpcnN0IGluYWN0aXZlIG5vZGUgdG8gcmVjeWNsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldLnJlc2V0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaW5hY3RpdmUgbm9kZSB3YXMgZm91bmQsIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICByZXR1cm4gbmV3IFNvdW5kKHNlbGYpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBEcmFpbiBleGNlc3MgaW5hY3RpdmUgc291bmRzIGZyb20gdGhlIHBvb2wuXG4gICAgICovXG4gICAgX2RyYWluOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBsaW1pdCA9IHNlbGYuX3Bvb2w7XG4gICAgICB2YXIgY250ID0gMDtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gSWYgdGhlcmUgYXJlIGxlc3Mgc291bmRzIHRoYW4gdGhlIG1heCBwb29sIHNpemUsIHdlIGFyZSBkb25lLlxuICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGggPCBsaW1pdCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50IHRoZSBudW1iZXIgb2YgaW5hY3RpdmUgc291bmRzLlxuICAgICAgZm9yIChpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgY250Kys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMsIGdvaW5nIGluIHJldmVyc2Ugb3JkZXIuXG4gICAgICBmb3IgKGk9c2VsZi5fc291bmRzLmxlbmd0aCAtIDE7IGk+PTA7IGktLSkge1xuICAgICAgICBpZiAoY250IDw9IGxpbWl0KSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBhdWRpbyBzb3VyY2Ugd2hlbiB1c2luZyBXZWIgQXVkaW8uXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNlbGYuX3NvdW5kc1tpXS5fbm9kZSkge1xuICAgICAgICAgICAgc2VsZi5fc291bmRzW2ldLl9ub2RlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gUmVtb3ZlIHNvdW5kcyB1bnRpbCB3ZSBoYXZlIHRoZSBwb29sIHNpemUuXG4gICAgICAgICAgc2VsZi5fc291bmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjbnQtLTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYWxsIElEJ3MgZnJvbSB0aGUgc291bmRzIHBvb2wuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBPbmx5IHJldHVybiBvbmUgSUQgaWYgb25lIGlzIHBhc3NlZC5cbiAgICAgKiBAcmV0dXJuIHtBcnJheX0gICAgQXJyYXkgb2YgSURzLlxuICAgICAqL1xuICAgIF9nZXRTb3VuZElkczogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgdmFyIGlkcyA9IFtdO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWRzLnB1c2goc2VsZi5fc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gaWRzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIFtpZF07XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIHNvdW5kIGJhY2sgaW50byB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfcmVmcmVzaEJ1ZmZlcjogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGJ1ZmZlciBzb3VyY2UgZm9yIHBsYXliYWNrLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlID0gSG93bGVyLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBjYWNoZVtzZWxmLl9zcmNdO1xuXG4gICAgICAvLyBDb25uZWN0IHRvIHRoZSBjb3JyZWN0IG5vZGUuXG4gICAgICBpZiAoc291bmQuX3Bhbm5lcikge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fcGFubmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9ub2RlKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgbG9vcGluZyBhbmQgcGxheWJhY2sgcmF0ZS5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gc291bmQuX2xvb3A7XG4gICAgICBpZiAoc291bmQuX2xvb3ApIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wIHx8IDA7XG4gICAgICB9XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9yYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFByZXZlbnQgbWVtb3J5IGxlYWtzIGJ5IGNsZWFuaW5nIHVwIHRoZSBidWZmZXIgc291cmNlIGFmdGVyIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBTb3VuZCdzIGF1ZGlvIG5vZGUgY29udGFpbmluZyB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhbkJ1ZmZlcjogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlzSU9TID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudmVuZG9yLmluZGV4T2YoJ0FwcGxlJykgPj0gMDtcblxuICAgICAgaWYgKCFub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKEhvd2xlci5fc2NyYXRjaEJ1ZmZlciAmJiBub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5vbmVuZGVkID0gbnVsbDtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2UuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgaWYgKGlzSU9TKSB7XG4gICAgICAgICAgdHJ5IHsgbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gSG93bGVyLl9zY3JhdGNoQnVmZmVyOyB9IGNhdGNoKGUpIHt9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYnVmZmVyU291cmNlID0gbnVsbDtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldCB0aGUgc291cmNlIHRvIGEgMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgQXVkaW8gbm9kZSB0byBjbGVhci5cbiAgICAgKi9cbiAgICBfY2xlYXJTb3VuZDogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIGNoZWNrSUUgPSAvTVNJRSB8VHJpZGVudFxcLy8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQpO1xuICAgICAgaWYgKCFjaGVja0lFKSB7XG4gICAgICAgIG5vZGUuc3JjID0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJztcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgc291bmQgb2JqZWN0LCB3aGljaCBlYWNoIG5vZGUgYXR0YWNoZWQgdG8gYSBIb3dsIGdyb3VwIGlzIGNvbnRhaW5lZCBpbi5cbiAgICogQHBhcmFtIHtPYmplY3R9IGhvd2wgVGhlIEhvd2wgcGFyZW50IGdyb3VwLlxuICAgKi9cbiAgdmFyIFNvdW5kID0gZnVuY3Rpb24oaG93bCkge1xuICAgIHRoaXMuX3BhcmVudCA9IGhvd2w7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIFNvdW5kLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IFNvdW5kIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBkZWZhdWx0IHBhcmFtZXRlcnMuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgdW5pcXVlIElEIGZvciB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgLy8gQWRkIGl0c2VsZiB0byB0aGUgcGFyZW50J3MgcG9vbC5cbiAgICAgIHBhcmVudC5fc291bmRzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIENyZWF0ZSB0aGUgbmV3IG5vZGUuXG4gICAgICBzZWxmLmNyZWF0ZSgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ3JlYXRlIGFuZCBzZXR1cCBhIG5ldyBzb3VuZCBvYmplY3QsIHdoZXRoZXIgSFRNTDUgQXVkaW8gb3IgV2ViIEF1ZGlvLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGNyZWF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuICAgICAgdmFyIHZvbHVtZSA9IChIb3dsZXIuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IHNlbGYuX3BhcmVudC5fbXV0ZWQpID8gMCA6IHNlbGYuX3ZvbHVtZTtcblxuICAgICAgaWYgKHBhcmVudC5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gQ3JlYXRlIHRoZSBnYWluIG5vZGUgZm9yIGNvbnRyb2xsaW5nIHZvbHVtZSAodGhlIHNvdXJjZSB3aWxsIGNvbm5lY3QgdG8gdGhpcykuXG4gICAgICAgIHNlbGYuX25vZGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNlbGYuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzZWxmLl9ub2RlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNlbGYuX25vZGUuY29ubmVjdChIb3dsZXIubWFzdGVyR2Fpbik7XG4gICAgICB9IGVsc2UgaWYgKCFIb3dsZXIubm9BdWRpbykge1xuICAgICAgICAvLyBHZXQgYW4gdW5sb2NrZWQgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuXG4gICAgICAgIHNlbGYuX25vZGUgPSBIb3dsZXIuX29idGFpbkh0bWw1QXVkaW8oKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIGVycm9ycyAoaHR0cDovL2Rldi53My5vcmcvaHRtbDUvc3BlYy1hdXRob3Itdmlldy9zcGVjLmh0bWwjbWVkaWFlcnJvcikuXG4gICAgICAgIHNlbGYuX2Vycm9yRm4gPSBzZWxmLl9lcnJvckxpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciAnY2FucGxheXRocm91Z2gnIGV2ZW50IHRvIGxldCB1cyBrbm93IHRoZSBzb3VuZCBpcyByZWFkeS5cbiAgICAgICAgc2VsZi5fbG9hZEZuID0gc2VsZi5fbG9hZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciB0aGUgJ2VuZGVkJyBldmVudCBvbiB0aGUgc291bmQgdG8gYWNjb3VudCBmb3IgZWRnZS1jYXNlIHdoZXJlXG4gICAgICAgIC8vIGEgZmluaXRlIHNvdW5kIGhhcyBhIGR1cmF0aW9uIG9mIEluZmluaXR5LlxuICAgICAgICBzZWxmLl9lbmRGbiA9IHNlbGYuX2VuZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIFNldHVwIHRoZSBuZXcgYXVkaW8gbm9kZS5cbiAgICAgICAgc2VsZi5fbm9kZS5zcmMgPSBwYXJlbnQuX3NyYztcbiAgICAgICAgc2VsZi5fbm9kZS5wcmVsb2FkID0gcGFyZW50Ll9wcmVsb2FkID09PSB0cnVlID8gJ2F1dG8nIDogcGFyZW50Ll9wcmVsb2FkO1xuICAgICAgICBzZWxmLl9ub2RlLnZvbHVtZSA9IHZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcblxuICAgICAgICAvLyBCZWdpbiBsb2FkaW5nIHRoZSBzb3VyY2UuXG4gICAgICAgIHNlbGYuX25vZGUubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVzZXQgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZCB0byB0aGUgb3JpZ2luYWwgc3RhdGUgKGZvciByZWN5Y2xlKS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICByZXNldDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgb2YgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3JhdGVTZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSBuZXcgSUQgc28gdGhhdCBpdCBpc24ndCBjb25mdXNlZCB3aXRoIHRoZSBwcmV2aW91cyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlcnJvciBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZXJyb3JMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIEZpcmUgYW4gZXJyb3IgZXZlbnQgYW5kIHBhc3MgYmFjayB0aGUgY29kZS5cbiAgICAgIHNlbGYuX3BhcmVudC5fZW1pdCgnbG9hZGVycm9yJywgc2VsZi5faWQsIHNlbGYuX25vZGUuZXJyb3IgPyBzZWxmLl9ub2RlLmVycm9yLmNvZGUgOiAwKTtcblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gY2FucGxheXRocm91Z2ggbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2xvYWRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgICBpZiAoT2JqZWN0LmtleXMocGFyZW50Ll9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwYXJlbnQuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBwYXJlbnQuX2R1cmF0aW9uICogMTAwMF19O1xuICAgICAgfVxuXG4gICAgICBpZiAocGFyZW50Ll9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgcGFyZW50Ll9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICBwYXJlbnQuX2VtaXQoJ2xvYWQnKTtcbiAgICAgICAgcGFyZW50Ll9sb2FkUXVldWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZW5kZWQgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2VuZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIE9ubHkgaGFuZGxlIHRoZSBgZW5kZWRgYCBldmVudCBpZiB0aGUgZHVyYXRpb24gaXMgSW5maW5pdHkuXG4gICAgICBpZiAocGFyZW50Ll9kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYXJlbnQgZHVyYXRpb24gdG8gbWF0Y2ggdGhlIHJlYWwgYXVkaW8gZHVyYXRpb24uXG4gICAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHNwcml0ZSB0aGF0IGNvcnJlc3BvbmRzIHRvIHRoZSByZWFsIGR1cmF0aW9uLlxuICAgICAgICBpZiAocGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID09PSBJbmZpbml0eSkge1xuICAgICAgICAgIHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9IHBhcmVudC5fZHVyYXRpb24gKiAxMDAwO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSByZWd1bGFyIGVuZGVkIG1ldGhvZC5cbiAgICAgICAgcGFyZW50Ll9lbmRlZChzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyIHNpbmNlIHRoZSBkdXJhdGlvbiBpcyBub3cgY29ycmVjdC5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgdmFyIGNhY2hlID0ge307XG5cbiAgLyoqXG4gICAqIEJ1ZmZlciBhIHNvdW5kIGZyb20gVVJMLCBEYXRhIFVSSSBvciBjYWNoZSBhbmQgZGVjb2RlIHRvIGF1ZGlvIHNvdXJjZSAoV2ViIEF1ZGlvIEFQSSkuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICovXG4gIHZhciBsb2FkQnVmZmVyID0gZnVuY3Rpb24oc2VsZikge1xuICAgIHZhciB1cmwgPSBzZWxmLl9zcmM7XG5cbiAgICAvLyBDaGVjayBpZiB0aGUgYnVmZmVyIGhhcyBhbHJlYWR5IGJlZW4gY2FjaGVkIGFuZCB1c2UgaXQgaW5zdGVhZC5cbiAgICBpZiAoY2FjaGVbdXJsXSkge1xuICAgICAgLy8gU2V0IHRoZSBkdXJhdGlvbiBmcm9tIHRoZSBjYWNoZS5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gY2FjaGVbdXJsXS5kdXJhdGlvbjtcblxuICAgICAgLy8gTG9hZCB0aGUgc291bmQgaW50byB0aGlzIEhvd2wuXG4gICAgICBsb2FkU291bmQoc2VsZik7XG5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoL15kYXRhOlteO10rO2Jhc2U2NCwvLnRlc3QodXJsKSkge1xuICAgICAgLy8gRGVjb2RlIHRoZSBiYXNlNjQgZGF0YSBVUkkgd2l0aG91dCBYSFIsIHNpbmNlIHNvbWUgYnJvd3NlcnMgZG9uJ3Qgc3VwcG9ydCBpdC5cbiAgICAgIHZhciBkYXRhID0gYXRvYih1cmwuc3BsaXQoJywnKVsxXSk7XG4gICAgICB2YXIgZGF0YVZpZXcgPSBuZXcgVWludDhBcnJheShkYXRhLmxlbmd0aCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8ZGF0YS5sZW5ndGg7ICsraSkge1xuICAgICAgICBkYXRhVmlld1tpXSA9IGRhdGEuY2hhckNvZGVBdChpKTtcbiAgICAgIH1cblxuICAgICAgZGVjb2RlQXVkaW9EYXRhKGRhdGFWaWV3LmJ1ZmZlciwgc2VsZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvYWQgdGhlIGJ1ZmZlciBmcm9tIHRoZSBVUkwuXG4gICAgICB2YXIgeGhyID0gbmV3IFhNTEh0dHBSZXF1ZXN0KCk7XG4gICAgICB4aHIub3BlbihzZWxmLl94aHIubWV0aG9kLCB1cmwsIHRydWUpO1xuICAgICAgeGhyLndpdGhDcmVkZW50aWFscyA9IHNlbGYuX3hoci53aXRoQ3JlZGVudGlhbHM7XG4gICAgICB4aHIucmVzcG9uc2VUeXBlID0gJ2FycmF5YnVmZmVyJztcblxuICAgICAgLy8gQXBwbHkgYW55IGN1c3RvbSBoZWFkZXJzIHRvIHRoZSByZXF1ZXN0LlxuICAgICAgaWYgKHNlbGYuX3hoci5oZWFkZXJzKSB7XG4gICAgICAgIE9iamVjdC5rZXlzKHNlbGYuX3hoci5oZWFkZXJzKS5mb3JFYWNoKGZ1bmN0aW9uKGtleSkge1xuICAgICAgICAgIHhoci5zZXRSZXF1ZXN0SGVhZGVyKGtleSwgc2VsZi5feGhyLmhlYWRlcnNba2V5XSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB4aHIub25sb2FkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBnZXQgYSBzdWNjZXNzZnVsIHJlc3BvbnNlIGJhY2suXG4gICAgICAgIHZhciBjb2RlID0gKHhoci5zdGF0dXMgKyAnJylbMF07XG4gICAgICAgIGlmIChjb2RlICE9PSAnMCcgJiYgY29kZSAhPT0gJzInICYmIGNvZGUgIT09ICczJykge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdGYWlsZWQgbG9hZGluZyBhdWRpbyBmaWxlIHdpdGggc3RhdHVzOiAnICsgeGhyLnN0YXR1cyArICcuJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgZGVjb2RlQXVkaW9EYXRhKHhoci5yZXNwb25zZSwgc2VsZik7XG4gICAgICB9O1xuICAgICAgeGhyLm9uZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gSWYgdGhlcmUgaXMgYW4gZXJyb3IsIHN3aXRjaCB0byBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICAgICAgZGVsZXRlIGNhY2hlW3VybF07XG4gICAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzYWZlWGhyU2VuZCh4aHIpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2VuZCB0aGUgWEhSIHJlcXVlc3Qgd3JhcHBlZCBpbiBhIHRyeS9jYXRjaC5cbiAgICogQHBhcmFtICB7T2JqZWN0fSB4aHIgWEhSIHRvIHNlbmQuXG4gICAqL1xuICB2YXIgc2FmZVhoclNlbmQgPSBmdW5jdGlvbih4aHIpIHtcbiAgICB0cnkge1xuICAgICAgeGhyLnNlbmQoKTtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICB4aHIub25lcnJvcigpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogRGVjb2RlIGF1ZGlvIGRhdGEgZnJvbSBhbiBhcnJheSBidWZmZXIuXG4gICAqIEBwYXJhbSAge0FycmF5QnVmZmVyfSBhcnJheWJ1ZmZlciBUaGUgYXVkaW8gZGF0YS5cbiAgICogQHBhcmFtICB7SG93bH0gICAgICAgIHNlbGZcbiAgICovXG4gIHZhciBkZWNvZGVBdWRpb0RhdGEgPSBmdW5jdGlvbihhcnJheWJ1ZmZlciwgc2VsZikge1xuICAgIC8vIEZpcmUgYSBsb2FkIGVycm9yIGlmIHNvbWV0aGluZyBicm9rZS5cbiAgICB2YXIgZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdEZWNvZGluZyBhdWRpbyBkYXRhIGZhaWxlZC4nKTtcbiAgICB9O1xuXG4gICAgLy8gTG9hZCB0aGUgc291bmQgb24gc3VjY2Vzcy5cbiAgICB2YXIgc3VjY2VzcyA9IGZ1bmN0aW9uKGJ1ZmZlcikge1xuICAgICAgaWYgKGJ1ZmZlciAmJiBzZWxmLl9zb3VuZHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjYWNoZVtzZWxmLl9zcmNdID0gYnVmZmVyO1xuICAgICAgICBsb2FkU291bmQoc2VsZiwgYnVmZmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVycm9yKCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8vIERlY29kZSB0aGUgYnVmZmVyIGludG8gYW4gYXVkaW8gc291cmNlLlxuICAgIGlmICh0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEubGVuZ3RoID09PSAxKSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlcikudGhlbihzdWNjZXNzKS5jYXRjaChlcnJvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyLCBzdWNjZXNzLCBlcnJvcik7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFNvdW5kIGlzIG5vdyBsb2FkZWQsIHNvIGZpbmlzaCBzZXR0aW5nIGV2ZXJ5dGhpbmcgdXAgYW5kIGZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IGJ1ZmZlciBUaGUgZGVjb2RlZCBidWZmZXIgc291bmQgc291cmNlLlxuICAgKi9cbiAgdmFyIGxvYWRTb3VuZCA9IGZ1bmN0aW9uKHNlbGYsIGJ1ZmZlcikge1xuICAgIC8vIFNldCB0aGUgZHVyYXRpb24uXG4gICAgaWYgKGJ1ZmZlciAmJiAhc2VsZi5fZHVyYXRpb24pIHtcbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gYnVmZmVyLmR1cmF0aW9uO1xuICAgIH1cblxuICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICBpZiAoT2JqZWN0LmtleXMoc2VsZi5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBzZWxmLl9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICB9XG5cbiAgICAvLyBGaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWQnKTtcbiAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2V0dXAgdGhlIGF1ZGlvIGNvbnRleHQgd2hlbiBhdmFpbGFibGUsIG9yIHN3aXRjaCB0byBIVE1MNSBBdWRpbyBtb2RlLlxuICAgKi9cbiAgdmFyIHNldHVwQXVkaW9Db250ZXh0ID0gZnVuY3Rpb24oKSB7XG4gICAgLy8gSWYgd2UgaGF2ZSBhbHJlYWR5IGRldGVjdGVkIHRoYXQgV2ViIEF1ZGlvIGlzbid0IHN1cHBvcnRlZCwgZG9uJ3QgcnVuIHRoaXMgc3RlcCBhZ2Fpbi5cbiAgICBpZiAoIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbyBhbmQgc2V0dXAgdGhlIEF1ZGlvQ29udGV4dCBpZiB3ZSBhcmUuXG4gICAgdHJ5IHtcbiAgICAgIGlmICh0eXBlb2YgQXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygd2Via2l0QXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IHdlYmtpdEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoKGUpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIGF1ZGlvIGNvbnRleHQgY3JlYXRpb24gc3RpbGwgZmFpbGVkLCBzZXQgdXNpbmcgd2ViIGF1ZGlvIHRvIGZhbHNlLlxuICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhIHdlYnZpZXcgaXMgYmVpbmcgdXNlZCBvbiBpT1M4IG9yIGVhcmxpZXIgKHJhdGhlciB0aGFuIHRoZSBicm93c2VyKS5cbiAgICAvLyBJZiBpdCBpcywgZGlzYWJsZSBXZWIgQXVkaW8gYXMgaXQgY2F1c2VzIGNyYXNoaW5nLlxuICAgIHZhciBpT1MgPSAoL2lQKGhvbmV8b2R8YWQpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnBsYXRmb3JtKSk7XG4gICAgdmFyIGFwcFZlcnNpb24gPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5hcHBWZXJzaW9uLm1hdGNoKC9PUyAoXFxkKylfKFxcZCspXz8oXFxkKyk/Lyk7XG4gICAgdmFyIHZlcnNpb24gPSBhcHBWZXJzaW9uID8gcGFyc2VJbnQoYXBwVmVyc2lvblsxXSwgMTApIDogbnVsbDtcbiAgICBpZiAoaU9TICYmIHZlcnNpb24gJiYgdmVyc2lvbiA8IDkpIHtcbiAgICAgIHZhciBzYWZhcmkgPSAvc2FmYXJpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudC50b0xvd2VyQ2FzZSgpKTtcbiAgICAgIGlmIChIb3dsZXIuX25hdmlnYXRvciAmJiAhc2FmYXJpKSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGFuZCBleHBvc2UgdGhlIG1hc3RlciBHYWluTm9kZSB3aGVuIHVzaW5nIFdlYiBBdWRpbyAodXNlZnVsIGZvciBwbHVnaW5zIG9yIGFkdmFuY2VkIHVzYWdlKS5cbiAgICBpZiAoSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShIb3dsZXIuX211dGVkID8gMCA6IEhvd2xlci5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmNvbm5lY3QoSG93bGVyLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgfVxuXG4gICAgLy8gUmUtcnVuIHRoZSBzZXR1cCBvbiBIb3dsZXIuXG4gICAgSG93bGVyLl9zZXR1cCgpO1xuICB9O1xuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBBTUQgKEFzeW5jaHJvbm91cyBNb2R1bGUgRGVmaW5pdGlvbikgbGlicmFyaWVzIHN1Y2ggYXMgcmVxdWlyZS5qcy5cbiAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgIGRlZmluZShbXSwgZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBIb3dsZXI6IEhvd2xlcixcbiAgICAgICAgSG93bDogSG93bFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBDb21tb25KUyBsaWJyYXJpZXMgc3VjaCBhcyBicm93c2VyaWZ5LlxuICBpZiAodHlwZW9mIGV4cG9ydHMgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZXhwb3J0cy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZXhwb3J0cy5Ib3dsID0gSG93bDtcbiAgfVxuXG4gIC8vIEFkZCB0byBnbG9iYWwgaW4gTm9kZS5qcyAoZm9yIHRlc3RpbmcsIGV0YykuXG4gIGlmICh0eXBlb2YgZ2xvYmFsICE9PSAndW5kZWZpbmVkJykge1xuICAgIGdsb2JhbC5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgZ2xvYmFsLkhvd2xlciA9IEhvd2xlcjtcbiAgICBnbG9iYWwuSG93bCA9IEhvd2w7XG4gICAgZ2xvYmFsLlNvdW5kID0gU291bmQ7XG4gIH0gZWxzZSBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHsgIC8vIERlZmluZSBnbG9iYWxseSBpbiBjYXNlIEFNRCBpcyBub3QgYXZhaWxhYmxlIG9yIHVudXNlZC5cbiAgICB3aW5kb3cuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIHdpbmRvdy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgd2luZG93Lkhvd2wgPSBIb3dsO1xuICAgIHdpbmRvdy5Tb3VuZCA9IFNvdW5kO1xuICB9XG59KSgpO1xuXG5cbi8qIVxuICogIFNwYXRpYWwgUGx1Z2luIC0gQWRkcyBzdXBwb3J0IGZvciBzdGVyZW8gYW5kIDNEIGF1ZGlvIHdoZXJlIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQuXG4gKiAgXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvLyBTZXR1cCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX3BvcyA9IFswLCAwLCAwXTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fb3JpZW50YXRpb24gPSBbMCwgMCwgLTEsIDAsIDEsIDBdO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogSGVscGVyIG1ldGhvZCB0byB1cGRhdGUgdGhlIHN0ZXJlbyBwYW5uaW5nIHBvc2l0aW9uIG9mIGFsbCBjdXJyZW50IEhvd2xzLlxuICAgKiBGdXR1cmUgSG93bHMgd2lsbCBub3QgdXNlIHRoaXMgdmFsdWUgdW5sZXNzIGV4cGxpY2l0bHkgc2V0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvTnVtYmVyfSAgICAgU2VsZiBvciBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgdXBkYXRlIHRoZWlyIHN0ZXJlbyBwYW5uaW5nLlxuICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgc2VsZi5faG93bHNbaV0uc3RlcmVvKHBhbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lciBpbiAzRCBjYXJ0ZXNpYW4gc3BhY2UuIFNvdW5kcyB1c2luZ1xuICAgKiAzRCBwb3NpdGlvbiB3aWxsIGJlIHJlbGF0aXZlIHRvIHRoZSBsaXN0ZW5lcidzIHBvc2l0aW9uLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggVGhlIHgtcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgVGhlIHktcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogVGhlIHotcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgU2VsZiBvciBjdXJyZW50IGxpc3RlbmVyIHBvc2l0aW9uLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6KSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1syXSA6IHo7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblguc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25ZLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWi5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0UG9zaXRpb24oc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBzcGFjZS5cbiAgICogQSBmcm9udCBhbmQgdXAgdmVjdG9yIG11c3QgYmUgcHJvdmlkZWQuIFRoZSBmcm9udCBpcyB0aGUgZGlyZWN0aW9uIHRoZVxuICAgKiBmYWNlIG9mIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZywgYW5kIHVwIGlzIHRoZSBkaXJlY3Rpb24gdGhlIHRvcCBvZiB0aGVcbiAgICogbGlzdGVuZXIgaXMgcG9pbnRpbmcuIFRodXMsIHRoZXNlIHZhbHVlcyBhcmUgZXhwZWN0ZWQgdG8gYmUgYXQgcmlnaHQgYW5nbGVzXG4gICAqIGZyb20gZWFjaCBvdGhlci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4VXAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geVVwIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHpVcCBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IG9yaWVudGF0aW9uIHZlY3RvcnMuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgdmFyIG9yID0gc2VsZi5fb3JpZW50YXRpb247XG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gb3JbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IG9yWzJdIDogejtcbiAgICB4VXAgPSAodHlwZW9mIHhVcCAhPT0gJ251bWJlcicpID8gb3JbM10gOiB4VXA7XG4gICAgeVVwID0gKHR5cGVvZiB5VXAgIT09ICdudW1iZXInKSA/IG9yWzRdIDogeVVwO1xuICAgIHpVcCA9ICh0eXBlb2YgelVwICE9PSAnbnVtYmVyJykgPyBvcls1XSA6IHpVcDtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHosIHhVcCwgeVVwLCB6VXBdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWC5zZXRUYXJnZXRBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFkuc2V0VGFyZ2V0QXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRaLnNldFRhcmdldEF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFguc2V0VGFyZ2V0QXRUaW1lKHhVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBZLnNldFRhcmdldEF0VGltZSh5VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWi5zZXRUYXJnZXRBdFRpbWUoelVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBvcjtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7SG93bH1cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gby5vcmllbnRhdGlvbiB8fCBbMSwgMCwgMF07XG4gICAgICBzZWxmLl9zdGVyZW8gPSBvLnN0ZXJlbyB8fCBudWxsO1xuICAgICAgc2VsZi5fcG9zID0gby5wb3MgfHwgbnVsbDtcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiAwLFxuICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6ICdpbnZlcnNlJyxcbiAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiAxMDAwMCxcbiAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiAnSFJURicsXG4gICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogMSxcbiAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiAxXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbnN0ZXJlbyA9IG8ub25zdGVyZW8gPyBbe2ZuOiBvLm9uc3RlcmVvfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucG9zID0gby5vbnBvcyA/IFt7Zm46IG8ub25wb3N9XSA6IFtdO1xuICAgICAgc2VsZi5fb25vcmllbnRhdGlvbiA9IG8ub25vcmllbnRhdGlvbiA/IFt7Zm46IG8ub25vcmllbnRhdGlvbn1dIDogW107XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSdzIGluaXQgZnVuY3Rpb24uXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcywgbyk7XG4gICAgfTtcbiAgfSkoSG93bC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHN0ZXJlbyBwYW5uaW5nIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgYWxsIGluIHRoZSBncm91cC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuLCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHN0ZXJlbyBwYW4gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3N0ZXJlbycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGVyZW8ocGFuLCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBmb3IgUGFubmVyU3RlcmVvTm9kZSBzdXBwb3J0IGFuZCBmYWxsYmFjayB0byBQYW5uZXJOb2RlIGlmIGl0IGRvZXNuJ3QgZXhpc3QuXG4gICAgdmFyIHBhbm5lclR5cGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyID09PSAndW5kZWZpbmVkJykgPyAnc3BhdGlhbCcgOiAnc3RlcmVvJztcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9zdGVyZW8gPSBwYW47XG4gICAgICAgIHNlbGYuX3BvcyA9IFtwYW4sIDAsIDBdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3N0ZXJlbztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHN0cmVvIHBhbm5pbmcgb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fc3RlcmVvID0gcGFuO1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbcGFuLCAwLCAwXTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gSWYgd2UgYXJlIGZhbGxpbmcgYmFjaywgbWFrZSBzdXJlIHRoZSBwYW5uaW5nTW9kZWwgaXMgZXF1YWxwb3dlci5cbiAgICAgICAgICAgIHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA9ICdlcXVhbHBvd2VyJztcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8ICFzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgcGFubmVyVHlwZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChwYW5uZXJUeXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24ocGFuLCAwLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdzdGVyZW8nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fc3RlcmVvO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIDNEIHNwYXRpYWwgcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBncm91cCByZWxhdGl2ZSB0byB0aGUgZ2xvYmFsIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgcG9zaXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcG9zaXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3BvcycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5wb3MoeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IDAgOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IC0wLjUgOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgcG9zaXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8IHNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdwb3MnLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fcG9zO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgYXVkaW8gc291cmNlIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gY29vcmRpbmF0ZVxuICAgKiBzcGFjZS4gRGVwZW5kaW5nIG9uIGhvdyBkaXJlY3Rpb24gdGhlIHNvdW5kIGlzLCBiYXNlZCBvbiB0aGUgYGNvbmVgIGF0dHJpYnV0ZXMsXG4gICAqIGEgc291bmQgcG9pbnRpbmcgYXdheSBmcm9tIHRoZSBsaXN0ZW5lciBjYW4gYmUgcXVpZXQgb3Igc2lsZW50LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgb3JpZW50YXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBvcmllbnRhdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnb3JpZW50YXRpb24nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYub3JpZW50YXRpb24oeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsyXSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgb3JpZW50YXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdvcmllbnRhdGlvbicsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9vcmllbnRhdGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwYW5uZXIgbm9kZSdzIGF0dHJpYnV0ZXMgZm9yIGEgc291bmQgb3IgZ3JvdXAgb2Ygc291bmRzLlxuICAgKiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxsIHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICogICBwYW5uZXJBdHRyKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihvKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgKiAgIHBhbm5lckF0dHIobywgaWQpIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgKlxuICAgKiAgIEF0dHJpYnV0ZXM6XG4gICAqICAgICBjb25lSW5uZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIGluc2lkZSBvZiB3aGljaCB0aGVyZSB3aWxsIGJlIG5vIHZvbHVtZSByZWR1Y3Rpb24uXG4gICAqICAgICBjb25lT3V0ZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIG91dHNpZGUgb2Ygd2hpY2ggdGhlIHZvbHVtZSB3aWxsIGJlIHJlZHVjZWQgdG8gYSBjb25zdGFudCB2YWx1ZSBvZiBgY29uZU91dGVyR2FpbmAuXG4gICAqICAgICBjb25lT3V0ZXJHYWluIC0gKDAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgdGhlIGdhaW4gb3V0c2lkZSBvZiB0aGVcbiAgICogICAgICAgICAgICAgICAgICAgICBgY29uZU91dGVyQW5nbGVgLiBJdCBpcyBhIGxpbmVhciB2YWx1ZSBpbiB0aGUgcmFuZ2UgYFswLCAxXWAuXG4gICAqICAgICBkaXN0YW5jZU1vZGVsIC0gKCdpbnZlcnNlJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIGFsZ29yaXRobSB1c2VkIHRvIHJlZHVjZSB2b2x1bWUgYXMgYXVkaW8gbW92ZXMgYXdheSBmcm9tXG4gICAqICAgICAgICAgICAgICAgICAgICAgbGlzdGVuZXIuIENhbiBiZSBgbGluZWFyYCwgYGludmVyc2VgIG9yIGBleHBvbmVudGlhbC5cbiAgICogICAgIG1heERpc3RhbmNlIC0gKDEwMDAwIGJ5IGRlZmF1bHQpIFRoZSBtYXhpbXVtIGRpc3RhbmNlIGJldHdlZW4gc291cmNlIGFuZCBsaXN0ZW5lciwgYWZ0ZXIgd2hpY2ggdGhlIHZvbHVtZVxuICAgKiAgICAgICAgICAgICAgICAgICB3aWxsIG5vdCBiZSByZWR1Y2VkIGFueSBmdXJ0aGVyLlxuICAgKiAgICAgcmVmRGlzdGFuY2UgLSAoMSBieSBkZWZhdWx0KSBBIHJlZmVyZW5jZSBkaXN0YW5jZSBmb3IgcmVkdWNpbmcgdm9sdW1lIGFzIHNvdXJjZSBtb3ZlcyBmdXJ0aGVyIGZyb20gdGhlIGxpc3RlbmVyLlxuICAgKiAgICAgICAgICAgICAgICAgICBUaGlzIGlzIHNpbXBseSBhIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgaGFzIGEgZGlmZmVyZW50IGVmZmVjdCBkZXBlbmRpbmcgb24gd2hpY2ggbW9kZWxcbiAgICogICAgICAgICAgICAgICAgICAgaXMgdXNlZCBhbmQgdGhlIHNjYWxlIG9mIHlvdXIgY29vcmRpbmF0ZXMuIEdlbmVyYWxseSwgdm9sdW1lIHdpbGwgYmUgZXF1YWwgdG8gMSBhdCB0aGlzIGRpc3RhbmNlLlxuICAgKiAgICAgcm9sbG9mZkZhY3RvciAtICgxIGJ5IGRlZmF1bHQpIEhvdyBxdWlja2x5IHRoZSB2b2x1bWUgcmVkdWNlcyBhcyBzb3VyY2UgbW92ZXMgZnJvbSBsaXN0ZW5lci4gVGhpcyBpcyBzaW1wbHkgYVxuICAgKiAgICAgICAgICAgICAgICAgICAgIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgY2FuIGJlIGluIHRoZSByYW5nZSBvZiBgWzAsIDFdYCB3aXRoIGBsaW5lYXJgIGFuZCBgWzAsIFx1MjIxRV1gXG4gICAqICAgICAgICAgICAgICAgICAgICAgd2l0aCBgaW52ZXJzZWAgYW5kIGBleHBvbmVudGlhbGAuXG4gICAqICAgICBwYW5uaW5nTW9kZWwgLSAoJ0hSVEYnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgd2hpY2ggc3BhdGlhbGl6YXRpb24gYWxnb3JpdGhtIGlzIHVzZWQgdG8gcG9zaXRpb24gYXVkaW8uXG4gICAqICAgICAgICAgICAgICAgICAgICAgQ2FuIGJlIGBIUlRGYCBvciBgZXF1YWxwb3dlcmAuXG4gICAqXG4gICAqIEByZXR1cm4ge0hvd2wvT2JqZWN0fSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBwYW5uZXIgYXR0cmlidXRlcy5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBhbm5lckF0dHIgPSBmdW5jdGlvbigpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgdmFyIG8sIGlkLCBzb3VuZDtcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgIHJldHVybiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgbyA9IGFyZ3NbMF07XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91J3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgaWYgKCFvLnBhbm5lckF0dHIpIHtcbiAgICAgICAgICAgIG8ucGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IG8uY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiBvLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJHYWluOiBvLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IG8uZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgICAgbWF4RGlzdGFuY2U6IG8ubWF4RGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJlZkRpc3RhbmNlOiBvLnJlZkRpc3RhbmNlLFxuICAgICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiBvLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogby5wYW5uaW5nTW9kZWxcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSA6IHNlbGYuX2NvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlIDogc2VsZi5fY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gOiBzZWxmLl9jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsIDogc2VsZi5fZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSA6IHNlbGYuX21heERpc3RhbmNlLFxuICAgICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlIDogc2VsZi5fcmVmRGlzdGFuY2UsXG4gICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgOiBzZWxmLl9yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsIDogc2VsZi5fcGFubmluZ01vZGVsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3Bhbm5lckF0dHIgOiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgIG8gPSBhcmdzWzBdO1xuICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRoZSB2YWx1ZXMgb2YgdGhlIHNwZWNpZmllZCBzb3VuZHMuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgLy8gTWVyZ2UgdGhlIG5ldyB2YWx1ZXMgaW50byB0aGUgc291bmQuXG4gICAgICAgIHZhciBwYSA9IHNvdW5kLl9wYW5uZXJBdHRyO1xuICAgICAgICBwYSA9IHtcbiAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IHBhLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogcGEuY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiBwYS5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogcGEuZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IHBhLm1heERpc3RhbmNlLFxuICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogcGEucmVmRGlzdGFuY2UsXG4gICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiBwYS5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogcGEucGFubmluZ01vZGVsXG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGlmIG9uZSBkb2Vzbid0IGFscmVhZHkgZXhpc3QuXG4gICAgICAgIHZhciBwYW5uZXIgPSBzb3VuZC5fcGFubmVyO1xuICAgICAgICBpZiAoIXBhbm5lcikge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZS5cbiAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICBwYW5uZXIgPSBzb3VuZC5fcGFubmVyXG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhbm5lciB2YWx1ZXMgb3IgY3JlYXRlIGEgbmV3IHBhbm5lciBpZiBub25lIGV4aXN0cy5cbiAgICAgICAgcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gcGEuY29uZUlubmVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHBhLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyR2FpbiA9IHBhLmNvbmVPdXRlckdhaW47XG4gICAgICAgIHBhbm5lci5kaXN0YW5jZU1vZGVsID0gcGEuZGlzdGFuY2VNb2RlbDtcbiAgICAgICAgcGFubmVyLm1heERpc3RhbmNlID0gcGEubWF4RGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yZWZEaXN0YW5jZSA9IHBhLnJlZkRpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucm9sbG9mZkZhY3RvciA9IHBhLnJvbGxvZmZGYWN0b3I7XG4gICAgICAgIHBhbm5lci5wYW5uaW5nTW9kZWwgPSBwYS5wYW5uaW5nTW9kZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgU291bmQgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIFNvdW5kIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlIFNvdW5kJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIF9zdXBlci5jYWxsKHRoaXMpO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfVxuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogT3ZlcnJpZGUgdGhlIFNvdW5kLnJlc2V0IG1ldGhvZCB0byBjbGVhbiB1cCBwcm9wZXJ0aWVzIGZyb20gdGhlIHNwYXRpYWwgcGx1Z2luLlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIFNvdW5kIHJlc2V0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUucmVzZXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIHNwYXRpYWwgcGx1Z2luIHByb3BlcnRpZXMgb24gdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wYW5uZXIpIHtcbiAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgcGFubmVyLlxuICAgICAgICBzZWxmLl9wYW5uZXIuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgc2VsZi5fcGFubmVyID0gdW5kZWZpbmVkO1xuICAgICAgICBwYXJlbnQuX3JlZnJlc2hCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBsZXRlIHJlc2V0dGluZyBvZiB0aGUgc291bmQuXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcyk7XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLnJlc2V0KTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBhbmQgc2F2ZSBpdCBvbiB0aGUgc291bmQuXG4gICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBTcGVjaWZpYyBzb3VuZCB0byBzZXR1cCBwYW5uaW5nIG9uLlxuICAgKiBAcGFyYW0ge1N0cmluZ30gdHlwZSBUeXBlIG9mIHBhbm5lciB0byBjcmVhdGU6ICdzdGVyZW8nIG9yICdzcGF0aWFsJy5cbiAgICovXG4gIHZhciBzZXR1cFBhbm5lciA9IGZ1bmN0aW9uKHNvdW5kLCB0eXBlKSB7XG4gICAgdHlwZSA9IHR5cGUgfHwgJ3NwYXRpYWwnO1xuXG4gICAgLy8gQ3JlYXRlIHRoZSBuZXcgcGFubmVyIG5vZGUuXG4gICAgaWYgKHR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZUlubmVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckdhaW4gPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJHYWluO1xuICAgICAgc291bmQuX3Bhbm5lci5kaXN0YW5jZU1vZGVsID0gc291bmQuX3Bhbm5lckF0dHIuZGlzdGFuY2VNb2RlbDtcbiAgICAgIHNvdW5kLl9wYW5uZXIubWF4RGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5tYXhEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucmVmRGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5yZWZEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucm9sbG9mZkZhY3RvciA9IHNvdW5kLl9wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3I7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbm5pbmdNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbDtcblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oc291bmQuX3Bvc1swXSwgc291bmQuX3Bvc1sxXSwgc291bmQuX3Bvc1syXSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblswXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsyXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHNvdW5kLl9vcmllbnRhdGlvblswXSwgc291bmQuX29yaWVudGF0aW9uWzFdLCBzb3VuZC5fb3JpZW50YXRpb25bMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9zdGVyZW8sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgIH1cblxuICAgIHNvdW5kLl9wYW5uZXIuY29ubmVjdChzb3VuZC5fbm9kZSk7XG5cbiAgICAvLyBVcGRhdGUgdGhlIGNvbm5lY3Rpb25zLlxuICAgIGlmICghc291bmQuX3BhdXNlZCkge1xuICAgICAgc291bmQuX3BhcmVudC5wYXVzZShzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkLCB0cnVlKTtcbiAgICB9XG4gIH07XG59KSgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIsIFNmeE5hbWUgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGdldENhc2VEZWZpbml0aW9uLCBzaHVmZmxlQXJyYXksIFRVQkVfTEFCRUxTIH0gZnJvbSAnLi9jaGVtaXN0cnknO1xuaW1wb3J0IHsgUGxhdGZvcm1BZGFwdGVyIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMYWJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0xhYlNjZW5lJztcbmltcG9ydCB7XG4gIEdhbWVNb2RlLFxuICBHYW1lU25hcHNob3QsXG4gIFJlYWN0aW9uUmVzdWx0LFxuICBTY29yZUJyZWFrZG93bixcbiAgU2NyZWVuU3RhdGUsXG4gIFR1YmVTdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBMYWJVSSB9IGZyb20gJy4vdWkvTGFiVUknO1xuXG5jbGFzcyBQcmVjaXBpdGF0ZURldGVjdGl2ZUFwcCB7XG4gIHByaXZhdGUgYnVzID0gbmV3IEV2ZW50RW1pdHRlcigpO1xuICBwcml2YXRlIGF1ZGlvID0gbmV3IEF1ZGlvTWFuYWdlcigpO1xuICBwcml2YXRlIHBsYXRmb3JtID0gbmV3IFBsYXRmb3JtQWRhcHRlcigpO1xuICBwcml2YXRlIHVpID0gbmV3IExhYlVJKHRoaXMuYnVzKTtcbiAgcHJpdmF0ZSBwaGFzZXJHYW1lOiBQaGFzZXIuR2FtZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhYlNjZW5lOiBMYWJTY2VuZSB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgbW9kZTogR2FtZU1vZGUgPSAnY2FzZSc7XG4gIHByaXZhdGUgY2FzZU51bWJlciA9IDE7XG4gIHByaXZhdGUgY2FzZVRpdGxlID0gJyc7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGRyb3BzVXNlZCA9IDA7XG4gIHByaXZhdGUgcmVzdG9ja3NVc2VkID0gMDtcbiAgcHJpdmF0ZSB3cm9uZ0d1ZXNzZXMgPSAwO1xuICBwcml2YXRlIHRpbWVSZW1haW5pbmcgPSA5MDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgdHViZXM6IFR1YmVTdGF0ZVtdID0gW107XG4gIHByaXZhdGUgdGltZXJJbnRlcnZhbElkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0VGlja01zID0gMDtcblxuICBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIC8vIFdhaXQgZm9yIG9mZmxpbmUgT0ZMIGZvbnRzIGJlZm9yZSBjcmVhdGluZyBQaGFzZXIgdGV4dFxuICAgIHRyeSB7XG4gICAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgICBdKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIENvbnRpbnVlIHNhZmVseVxuICAgIH1cblxuICAgIC8vIFVubG9jayBhdWRpbyBvbiBmaXJzdCBwb2ludGVyIG9yIGtleSBpbnRlcmFjdGlvblxuICAgIGNvbnN0IHVubG9ja09uY2UgPSAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSk7XG4gICAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UpO1xuICAgIH07XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrT25jZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuXG4gICAgdGhpcy5iaW5kQnVzRXZlbnRzKCk7XG4gICAgdGhpcy5yZWdpc3RlckdhbWVIYW5kbGUoKTtcblxuICAgIC8vIEh5ZHJhdGUgc2F2ZWQgcmVjb3JkcyBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICB0aGlzLnBsYXRmb3JtLmh5ZHJhdGUoKS50aGVuKChyZWNvcmRzKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnNldE11dGVkKHJlY29yZHMubXV0ZWQpO1xuICAgICAgdGhpcy51aS5zZXRSZWNvcmRzKHJlY29yZHMpO1xuICAgICAgdGhpcy5wbGF0Zm9ybS5yZWdpc3RlckF1dG9TYXZlKCk7XG4gICAgfSk7XG5cbiAgICAvLyBCb290IFBoYXNlciA0IHdpdGggUkVTSVpFIHNjYWxlICYgY3Jpc3AgbWlwbWFwIGZpbHRlcmluZ1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaGFzZXItY29udGFpbmVyJykhO1xuICAgIHRoaXMucGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICAgIHBhcmVudDogY29udGFpbmVyLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGUxNjFmJyxcbiAgICAgIHNjYWxlOiB7XG4gICAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgICAgIHdpZHRoOiAnMTAwJScsXG4gICAgICAgIGhlaWdodDogJzEwMCUnLFxuICAgICAgfSxcbiAgICAgIHJlbmRlcjoge1xuICAgICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgICAgcGl4ZWxBcnQ6IGZhbHNlLFxuICAgICAgfSxcbiAgICAgIHNjZW5lOiBbTGFiU2NlbmVdLFxuICAgIH0pO1xuXG4gICAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gICAgdGhpcy5waGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnBoYXNlckdhbWUuc2NlbmUuc3RhcnQoJ0xhYlNjZW5lJywgeyBidXM6IHRoaXMuYnVzIH0pO1xuXG4gICAgLy8gU3RhcnQgMjAgSHogdGltZXIgbG9vcCBmb3IgRW5kbGVzcyBNb2RlIGNvdW50ZG93blxuICAgIHRoaXMubGFzdFRpY2tNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMudGltZXJJbnRlcnZhbElkID0gd2luZG93LnNldEludGVydmFsKCgpID0+IHtcbiAgICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbigobm93IC0gdGhpcy5sYXN0VGlja01zKSAvIDEwMDAsIDAuMjUpO1xuICAgICAgdGhpcy5sYXN0VGlja01zID0gbm93O1xuICAgICAgdGhpcy50aWNrVGltZXIoZHQpO1xuICAgIH0sIDUwKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEJ1c0V2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ1cy5vbignc2NlbmU6cmVhZHknLCAoKSA9PiB7XG4gICAgICB0aGlzLmxhYlNjZW5lID0gdGhpcy5waGFzZXJHYW1lPy5zY2VuZS5nZXRTY2VuZSgnTGFiU2NlbmUnKSBhcyBMYWJTY2VuZTtcbiAgICAgIHRoaXMudWkuc2V0U2NyZWVuKCd0aXRsZScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ3NmeDpwbGF5JywgKG5hbWU6IFNmeE5hbWUpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheShuYW1lKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnVzLm9uKCd1aTpzdGFydCcsIChtb2RlOiBHYW1lTW9kZSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhcnRSdW4obW9kZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1cy5vbigndWk6bWVudScsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICAgIHRoaXMubGFiU2NlbmU/LnNldFBsYXlpbmcoZmFsc2UpO1xuICAgICAgdGhpcy51aS5zZXRTY3JlZW4oJ3RpdGxlJyk7XG4gICAgICB0aGlzLnVpLnNldFJlY29yZHModGhpcy5wbGF0Zm9ybS5nZXRSZWNvcmRzKCkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ3VpOnRvZ2dsZU11dGUnLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51aS5zZXRNdXRlTGFiZWwobXV0ZWQpO1xuICAgICAgdGhpcy5wbGF0Zm9ybS5zYXZlUmVjb3Jkcyh7IG11dGVkIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ3VpOnJlc3RvY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5yZXN0b2Nrc1VzZWQgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgPSBNYXRoLm1heCgwLCB0aGlzLnNjb3JlIC0gNTApO1xuICAgICAgdGhpcy5sYWJTY2VuZT8ucmVzdG9ja0FsbFZpYWxzKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3Jlc3RvY2snKTtcbiAgICAgIHRoaXMudWkudXBkYXRlSHVkKHRoaXMuc2NvcmUsIHRoaXMuZHJvcHNVc2VkLCB0aGlzLnRpbWVSZW1haW5pbmcsIHRoaXMubW9kZSk7XG4gICAgICB0aGlzLnVpLnNldE9ic2VydmF0aW9uQmFubmVyKFxuICAgICAgICAnI2ZiYmYyNCcsXG4gICAgICAgICdGcmVzaCBkcm9wcGVyIHZpYWxzIHJlc3RvY2tlZCAoNSBkcm9wcyBlYWNoKS4gUmVhZ2VudCBwZW5hbHR5OiAtNTAgcHRzLidcbiAgICAgICk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1cy5vbigndWk6d2FzaCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmxhYlNjZW5lPy53YXNoUGxhdGUoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgncmVzdG9jaycpO1xuICAgICAgdGhpcy51aS51cGRhdGVXZWxsT2JzZXJ2YXRpb25zKHRoaXMubGFiU2NlbmU/LmdldFdlbGxSZXN1bHRzKCkgPz8gW10pO1xuICAgICAgdGhpcy51aS5zZXRPYnNlcnZhdGlvbkJhbm5lcignIzdkZDNmYycsICdHbGFzcyBzcG90IHBsYXRlIHJpbnNlZCBjbGVhbi4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnVzLm9uKCd1aTphc3NpZ25tZW50c0NoYW5nZWQnLCAoYXNzaWdubWVudHM6IChzdHJpbmcgfCBudWxsKVtdKSA9PiB7XG4gICAgICB0aGlzLmxhYlNjZW5lPy51cGRhdGVBc3NpZ25tZW50cyhhc3NpZ25tZW50cyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1cy5vbigndWk6c3VibWl0JywgKGFzc2lnbm1lbnRzOiAoc3RyaW5nIHwgbnVsbClbXSkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVTdWJtaXREaWFnbm9zaXMoYXNzaWdubWVudHMpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ3VpOm5leHRDYXNlJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMuc3RhcnRSdW4oJ2VuZGxlc3MnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2FzZU51bWJlciArPSAxO1xuICAgICAgICB0aGlzLmxvYWRDYXNlKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1cy5vbigndHViZTpzZWxlY3RlZCcsIChpbmRleDogbnVtYmVyIHwgbnVsbCkgPT4ge1xuICAgICAgaWYgKGluZGV4ICE9PSBudWxsKSB7XG4gICAgICAgIHRoaXMudWkuc2V0T2JzZXJ2YXRpb25CYW5uZXIoXG4gICAgICAgICAgJyMzOGJkZjgnLFxuICAgICAgICAgIGBQaXBldHRlIGxvYWRlZCB3aXRoIFR1YmUgJHtUVUJFX0xBQkVMU1tpbmRleF19LiBUYXAgYSB3ZWxsIGluIHJvdyBvciBjb2x1bW4gJHtUVUJFX0xBQkVMU1tpbmRleF19IHRvIGRpc3BlbnNlLmBcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnVzLm9uKCd2aWFsOmVtcHR5JywgKGluZGV4OiBudW1iZXIpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnZXJyb3InKTtcbiAgICAgIHRoaXMudWkuc2V0T2JzZXJ2YXRpb25CYW5uZXIoXG4gICAgICAgICcjZmI3MTg1JyxcbiAgICAgICAgYFR1YmUgJHtUVUJFX0xBQkVMU1tpbmRleF19IGlzIGVtcHR5ISBDbGljayBcIkZyZXNoIFZpYWxzICgtNTApXCIgdG8gcmVzdG9jay5gXG4gICAgICApO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ2Ryb3A6ZGlzcGVuc2VkJywgKCkgPT4ge1xuICAgICAgdGhpcy5kcm9wc1VzZWQgKz0gMTtcbiAgICAgIHRoaXMudWkudXBkYXRlSHVkKHRoaXMuc2NvcmUsIHRoaXMuZHJvcHNVc2VkLCB0aGlzLnRpbWVSZW1haW5pbmcsIHRoaXMubW9kZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1cy5vbignd2VsbDpoaW50JywgKHBheWxvYWQ6IHsgbWVzc2FnZTogc3RyaW5nIH0pID0+IHtcbiAgICAgIHRoaXMudWkuc2V0T2JzZXJ2YXRpb25CYW5uZXIoJyNmYmJmMjQnLCBwYXlsb2FkLm1lc3NhZ2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oXG4gICAgICAnd2VsbDppbnNwZWN0JyxcbiAgICAgIChwYXlsb2FkOiB7IHJvdzogbnVtYmVyOyBjb2w6IG51bWJlcjsgcmVzdWx0OiBSZWFjdGlvblJlc3VsdCB9KSA9PiB7XG4gICAgICAgIGNvbnN0IHBhaXIgPSBgJHtUVUJFX0xBQkVMU1twYXlsb2FkLnJvd119KyR7VFVCRV9MQUJFTFNbcGF5bG9hZC5jb2xdfWA7XG4gICAgICAgIHRoaXMudWkuc2V0T2JzZXJ2YXRpb25CYW5uZXIoXG4gICAgICAgICAgcGF5bG9hZC5yZXN1bHQuY3NzQ29sb3IsXG4gICAgICAgICAgYFdlbGwgJHtwYWlyfTogJHtwYXlsb2FkLnJlc3VsdC5jb2xvckxhYmVsfWBcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICApO1xuXG4gICAgdGhpcy5idXMub24oXG4gICAgICAnd2VsbDpyZWFjdGVkJyxcbiAgICAgIChwYXlsb2FkOiB7IHJvdzogbnVtYmVyOyBjb2w6IG51bWJlcjsgcmVzdWx0OiBSZWFjdGlvblJlc3VsdCB9KSA9PiB7XG4gICAgICAgIGNvbnN0IHBhaXIgPSBgJHtUVUJFX0xBQkVMU1twYXlsb2FkLnJvd119KyR7VFVCRV9MQUJFTFNbcGF5bG9hZC5jb2xdfWA7XG4gICAgICAgIGNvbnN0IG1zZyA9IHBheWxvYWQucmVzdWx0Lmhhc1ByZWNpcGl0YXRlXG4gICAgICAgICAgPyBgV2VsbCAke3BhaXJ9OiAke3BheWxvYWQucmVzdWx0LmNvbG9yTGFiZWx9IGZvcm1lZCFgXG4gICAgICAgICAgOiBgV2VsbCAke3BhaXJ9OiBDbGVhciBzb2x1dGlvbiBcdTIwMTQgTm8gUmVhY3Rpb24gKE5SKS5gO1xuICAgICAgICB0aGlzLnVpLnNldE9ic2VydmF0aW9uQmFubmVyKHBheWxvYWQucmVzdWx0LmNzc0NvbG9yLCBtc2cpO1xuICAgICAgICB0aGlzLnVpLnVwZGF0ZVdlbGxPYnNlcnZhdGlvbnModGhpcy5sYWJTY2VuZT8uZ2V0V2VsbFJlc3VsdHMoKSA/PyBbXSk7XG4gICAgICB9XG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFJ1bihtb2RlOiBHYW1lTW9kZSk6IHZvaWQge1xuICAgIHRoaXMubW9kZSA9IG1vZGU7XG4gICAgdGhpcy5jYXNlTnVtYmVyID0gMTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gbW9kZSA9PT0gJ2VuZGxlc3MnID8gOTAgOiAwO1xuICAgIHRoaXMubG9hZENhc2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZENhc2UoKTogdm9pZCB7XG4gICAgY29uc3QgZGVmID0gZ2V0Q2FzZURlZmluaXRpb24odGhpcy5jYXNlTnVtYmVyLCB0aGlzLm1vZGUgPT09ICdlbmRsZXNzJyk7XG4gICAgdGhpcy5jYXNlVGl0bGUgPSBkZWYudGl0bGU7XG4gICAgdGhpcy5kcm9wc1VzZWQgPSAwO1xuICAgIHRoaXMucmVzdG9ja3NVc2VkID0gMDtcbiAgICB0aGlzLndyb25nR3Vlc3NlcyA9IDA7XG5cbiAgICAvLyBTaHVmZmxlIHdoaWNoIHR1YmUgKEEtRikgZ2V0cyB3aGljaCBjb21wb3VuZFxuICAgIGNvbnN0IHNodWZmbGVkID0gc2h1ZmZsZUFycmF5KGRlZi5jb21wb3VuZElkcyk7XG4gICAgdGhpcy50dWJlcyA9IHNodWZmbGVkLm1hcCgoY29tcG91bmRJZCwgaWR4KSA9PiAoe1xuICAgICAgaW5kZXg6IGlkeCxcbiAgICAgIGxhYmVsOiBUVUJFX0xBQkVMU1tpZHhdLFxuICAgICAgY29tcG91bmRJZCxcbiAgICAgIGRyb3BzUmVtYWluaW5nOiA1LFxuICAgICAgbWF4RHJvcHM6IDUsXG4gICAgfSkpO1xuXG4gICAgLy8gUHJlc2VudCBzdXNwZWN0IGZvcm11bGFzIGluIGEgY2xlYW4gYWxwaGFiZXRpY2FsIG9yZGVyIHNvIG9yZGVyIGdpdmVzIG5vIGhpbnRcbiAgICBjb25zdCBzdXNwZWN0TGlzdCA9IGRlZi5jb21wb3VuZElkcy5zbGljZSgpLnNvcnQoKTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubGFiU2NlbmU/LnN0YXJ0TmV3Q2FzZSh0aGlzLnR1YmVzKTtcbiAgICB0aGlzLnVpLnNldHVwQ2FzZSh0aGlzLm1vZGUsIHRoaXMuY2FzZU51bWJlciwgdGhpcy5jYXNlVGl0bGUsIHN1c3BlY3RMaXN0KTtcbiAgICB0aGlzLnVpLnVwZGF0ZUh1ZCh0aGlzLnNjb3JlLCB0aGlzLmRyb3BzVXNlZCwgdGhpcy50aW1lUmVtYWluaW5nLCB0aGlzLm1vZGUpO1xuICAgIHRoaXMudWkuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVN1Ym1pdERpYWdub3Npcyhhc3NpZ25tZW50czogKHN0cmluZyB8IG51bGwpW10pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmIChhc3NpZ25tZW50cy5zb21lKChhKSA9PiAhYSkpIHtcbiAgICAgIHRoaXMudWkuc2V0RGlhZ25vc2lzRmVlZGJhY2soJ0Fzc2lnbiBhbGwgNiB0ZXN0IHR1YmVzIGJlZm9yZSBzdWJtaXR0aW5nLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGxldCBjb3JyZWN0Q291bnQgPSAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICBpZiAoYXNzaWdubWVudHNbaV0gPT09IHRoaXMudHViZXNbaV0uY29tcG91bmRJZCkge1xuICAgICAgICBjb3JyZWN0Q291bnQrKztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoY29ycmVjdENvdW50ID09PSA2KSB7XG4gICAgICAvLyBDQVNFIFNPTFZFRCFcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3NvbHZlZCc7XG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgdGhpcy5sYWJTY2VuZT8uc2V0UGxheWluZyhmYWxzZSk7XG4gICAgICB0aGlzLmxhYlNjZW5lPy5wbGF5VmljdG9yeUNlbGVicmF0aW9uKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NoaW1lX2NvcnJlY3QnKTtcblxuICAgICAgY29uc3QgYmFzZVNjb3JlID0gNTAwO1xuICAgICAgLy8gRmV3ZXIgZHJvcHMgdXNlZCAtPiBoaWdoZXIgcmVhZ2VudCBlZmZpY2llbmN5IGJvbnVzIChtYXggMzAwIHB0cyBmb3IgPD0gMTIgZHJvcHMpXG4gICAgICBjb25zdCBlZmZpY2llbmN5Qm9udXMgPSBNYXRoLm1heCgwLCAzMDAgLSBNYXRoLm1heCgwLCB0aGlzLmRyb3BzVXNlZCAtIDEwKSAqIDE1KTtcbiAgICAgIGNvbnN0IHRpbWVCb251cyA9IHRoaXMubW9kZSA9PT0gJ2VuZGxlc3MnID8gTWF0aC5yb3VuZCh0aGlzLnRpbWVSZW1haW5pbmcgKiAzKSA6IDA7XG4gICAgICBjb25zdCByZXN0b2NrUGVuYWx0eSA9IHRoaXMucmVzdG9ja3NVc2VkICogNTA7XG4gICAgICBjb25zdCB3cm9uZ0d1ZXNzUGVuYWx0eSA9IHRoaXMud3JvbmdHdWVzc2VzICogNzU7XG4gICAgICBjb25zdCBjYXNlVG90YWwgPSBNYXRoLm1heChcbiAgICAgICAgMTAwLFxuICAgICAgICBiYXNlU2NvcmUgKyBlZmZpY2llbmN5Qm9udXMgKyB0aW1lQm9udXMgLSByZXN0b2NrUGVuYWx0eSAtIHdyb25nR3Vlc3NQZW5hbHR5XG4gICAgICApO1xuXG4gICAgICB0aGlzLnNjb3JlICs9IGNhc2VUb3RhbDtcbiAgICAgIGlmICh0aGlzLm1vZGUgPT09ICdlbmRsZXNzJykge1xuICAgICAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSBNYXRoLm1pbigxMjAsIHRoaXMudGltZVJlbWFpbmluZyArIDM1KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgYnJlYWtkb3duOiBTY29yZUJyZWFrZG93biA9IHtcbiAgICAgICAgYmFzZVNjb3JlLFxuICAgICAgICBlZmZpY2llbmN5Qm9udXMsXG4gICAgICAgIHRpbWVCb251cyxcbiAgICAgICAgcmVzdG9ja1BlbmFsdHksXG4gICAgICAgIHdyb25nR3Vlc3NQZW5hbHR5LFxuICAgICAgICBjYXNlVG90YWwsXG4gICAgICB9O1xuXG4gICAgICAvLyBQZXJzaXN0IGxpZmV0aW1lIHJlY29yZHNcbiAgICAgIGNvbnN0IHJlYyA9IHRoaXMucGxhdGZvcm0uZ2V0UmVjb3JkcygpO1xuICAgICAgdGhpcy5wbGF0Zm9ybS5zYXZlUmVjb3Jkcyh7XG4gICAgICAgIGNhc2VzU29sdmVkVG90YWw6IHJlYy5jYXNlc1NvbHZlZFRvdGFsICsgMSxcbiAgICAgICAgYmVzdENhc2VTY29yZTpcbiAgICAgICAgICB0aGlzLm1vZGUgPT09ICdjYXNlJyA/IE1hdGgubWF4KHJlYy5iZXN0Q2FzZVNjb3JlLCB0aGlzLnNjb3JlKSA6IHJlYy5iZXN0Q2FzZVNjb3JlLFxuICAgICAgICBiZXN0RW5kbGVzc1Njb3JlOlxuICAgICAgICAgIHRoaXMubW9kZSA9PT0gJ2VuZGxlc3MnXG4gICAgICAgICAgICA/IE1hdGgubWF4KHJlYy5iZXN0RW5kbGVzc1Njb3JlLCB0aGlzLnNjb3JlKVxuICAgICAgICAgICAgOiByZWMuYmVzdEVuZGxlc3NTY29yZSxcbiAgICAgICAgZW5kbGVzc0Jlc3RTdHJlYWs6XG4gICAgICAgICAgdGhpcy5tb2RlID09PSAnZW5kbGVzcydcbiAgICAgICAgICAgID8gTWF0aC5tYXgocmVjLmVuZGxlc3NCZXN0U3RyZWFrLCB0aGlzLnN0cmVhaylcbiAgICAgICAgICAgIDogcmVjLmVuZGxlc3NCZXN0U3RyZWFrLFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMudWkudXBkYXRlSHVkKHRoaXMuc2NvcmUsIHRoaXMuZHJvcHNVc2VkLCB0aGlzLnRpbWVSZW1haW5pbmcsIHRoaXMubW9kZSk7XG4gICAgICB0aGlzLnVpLnNob3dDYXNlU29sdmVkKFxuICAgICAgICB0aGlzLm1vZGUsXG4gICAgICAgIHRoaXMuY2FzZU51bWJlcixcbiAgICAgICAgdGhpcy5jYXNlVGl0bGUsXG4gICAgICAgIHRoaXMudHViZXMsXG4gICAgICAgIGJyZWFrZG93bixcbiAgICAgICAgdGhpcy5zY29yZVxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gV3Jvbmcgc3VibWlzc2lvblxuICAgICAgdGhpcy53cm9uZ0d1ZXNzZXMgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgPSBNYXRoLm1heCgwLCB0aGlzLnNjb3JlIC0gNzUpO1xuICAgICAgaWYgKHRoaXMubW9kZSA9PT0gJ2VuZGxlc3MnKSB7XG4gICAgICAgIHRoaXMudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDEsIHRoaXMudGltZVJlbWFpbmluZyAtIDgpO1xuICAgICAgfVxuICAgICAgdGhpcy5hdWRpby5wbGF5KCdlcnJvcicpO1xuICAgICAgdGhpcy5sYWJTY2VuZT8udHJpZ2dlckZsYXNoKDB4ZmI3MTg1LCAwLjIpO1xuICAgICAgdGhpcy51aS51cGRhdGVIdWQodGhpcy5zY29yZSwgdGhpcy5kcm9wc1VzZWQsIHRoaXMudGltZVJlbWFpbmluZywgdGhpcy5tb2RlKTtcbiAgICAgIGNvbnN0IHBlbmFsdHlOb3RlID0gdGhpcy5tb2RlID09PSAnZW5kbGVzcycgPyAnICgtNzUgcHRzLCAtOHMpJyA6ICcgKC03NSBwdHMpJztcbiAgICAgIHRoaXMudWkuc2V0RGlhZ25vc2lzRmVlZGJhY2soXG4gICAgICAgIGAke2NvcnJlY3RDb3VudH0gLyA2IHR1YmVzIG1hdGNoZWQke3BlbmFsdHlOb3RlfS4gUmUtY2hlY2sgcHJlY2lwaXRhdGVzIWAsXG4gICAgICAgIHRydWVcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0aWNrVGltZXIoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubW9kZSAhPT0gJ2VuZGxlc3MnKSByZXR1cm47XG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lUmVtYWluaW5nIC0gZHQpO1xuICAgIHRoaXMudWkudXBkYXRlSHVkKHRoaXMuc2NvcmUsIHRoaXMuZHJvcHNVc2VkLCB0aGlzLnRpbWVSZW1haW5pbmcsIHRoaXMubW9kZSk7XG5cbiAgICBpZiAodGhpcy50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMubGFiU2NlbmU/LnNldFBsYXlpbmcoZmFsc2UpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdlcnJvcicpO1xuXG4gICAgICBjb25zdCByZWMgPSB0aGlzLnBsYXRmb3JtLmdldFJlY29yZHMoKTtcbiAgICAgIGNvbnN0IGJlc3RFbmRsZXNzID0gTWF0aC5tYXgocmVjLmJlc3RFbmRsZXNzU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgICAgdGhpcy5wbGF0Zm9ybS5zYXZlUmVjb3Jkcyh7XG4gICAgICAgIGJlc3RFbmRsZXNzU2NvcmU6IGJlc3RFbmRsZXNzLFxuICAgICAgICBlbmRsZXNzQmVzdFN0cmVhazogTWF0aC5tYXgocmVjLmVuZGxlc3NCZXN0U3RyZWFrLCB0aGlzLnN0cmVhayksXG4gICAgICB9KTtcblxuICAgICAgdGhpcy51aS5zaG93RW5kbGVzc0dhbWVPdmVyKHRoaXMuc3RyZWFrLCB0aGlzLnNjb3JlLCBiZXN0RW5kbGVzcywgdGhpcy50dWJlcyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRTbmFwc2hvdCgpOiBHYW1lU25hcHNob3Qge1xuICAgIGNvbnN0IGFzc2lnbm1lbnRzID0gdGhpcy51aS5nZXRBc3NpZ25tZW50cygpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgbW9kZTogdGhpcy5tb2RlLFxuICAgICAgY2FzZU51bWJlcjogdGhpcy5jYXNlTnVtYmVyLFxuICAgICAgY2FzZVRpdGxlOiB0aGlzLmNhc2VUaXRsZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgZHJvcHNVc2VkOiB0aGlzLmRyb3BzVXNlZCxcbiAgICAgIHJlc3RvY2tzVXNlZDogdGhpcy5yZXN0b2Nrc1VzZWQsXG4gICAgICB0aW1lUmVtYWluaW5nOiBNYXRoLnJvdW5kKHRoaXMudGltZVJlbWFpbmluZyAqIDEwKSAvIDEwLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIHNlbGVjdGVkVHViZTogdGhpcy5sYWJTY2VuZT8uZ2V0U2VsZWN0ZWRUdWJlKCkgPz8gbnVsbCxcbiAgICAgIGFzc2lnbmVkQ291bnQ6IGFzc2lnbm1lbnRzLmZpbHRlcigoYSkgPT4gYSAhPT0gbnVsbCkubGVuZ3RoLFxuICAgICAgbGl2ZXM6IDEsXG4gICAgICBwbGF5ZXI6IHRoaXMubGFiU2NlbmU/LmdldFBpcGV0dGVQb3NpdGlvbigpID8/IHsgeDogMCwgeTogMCB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU25hcHNob3Qge1xuICAgICAgICByZXR1cm4gc2VsZi5nZXRTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYudGlja1RpbWVyKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0Q2FzZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zdGFydFJ1bignY2FzZScpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0RW5kbGVzcygpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zdGFydFJ1bignZW5kbGVzcycpO1xuICAgICAgfSxcbiAgICAgIGdldFR1YmVBc3NpZ25tZW50cygpOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBudWxsPiB7XG4gICAgICAgIGNvbnN0IGFyciA9IHNlbGYudWkuZ2V0QXNzaWdubWVudHMoKTtcbiAgICAgICAgY29uc3Qgb3V0OiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBudWxsPiA9IHt9O1xuICAgICAgICBUVUJFX0xBQkVMUy5mb3JFYWNoKChsYmwsIGlkeCkgPT4ge1xuICAgICAgICAgIG91dFtsYmxdID0gYXJyW2lkeF0gPz8gbnVsbDtcbiAgICAgICAgfSk7XG4gICAgICAgIHJldHVybiBvdXQ7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxuY29uc3QgYXBwID0gbmV3IFByZWNpcGl0YXRlRGV0ZWN0aXZlQXBwKCk7XG5hcHAuYm9vdCgpO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB7IEhvd2wsIEhvd2xlciB9IGZyb20gJ2hvd2xlcic7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdkcmF3J1xuICB8ICdkcm9wJ1xuICB8ICdwcmVjaXBpdGF0ZSdcbiAgfCAnY2xlYXJfbnInXG4gIHwgJ2NoaW1lX2NvcnJlY3QnXG4gIHwgJ2Vycm9yJ1xuICB8ICdyZXN0b2NrJ1xuICB8ICdjbGljayc7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGJnbTogSG93bCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNmeDogUGFydGlhbDxSZWNvcmQ8U2Z4TmFtZSwgSG93bD4+ID0ge307XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9sYWJfYmdtLm1wMyddLFxuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogMC4yOCxcbiAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgfSk7XG5cbiAgICBjb25zdCBzZnhDb25maWdzOiBSZWNvcmQ8U2Z4TmFtZSwgeyBmaWxlOiBzdHJpbmc7IHZvbHVtZTogbnVtYmVyIH0+ID0ge1xuICAgICAgZHJhdzogeyBmaWxlOiAnYXNzZXRzL2F1ZGlvL3NmeF9kcmF3LndhdicsIHZvbHVtZTogMC41MiB9LFxuICAgICAgZHJvcDogeyBmaWxlOiAnYXNzZXRzL2F1ZGlvL3NmeF9kcm9wLndhdicsIHZvbHVtZTogMC41NSB9LFxuICAgICAgcHJlY2lwaXRhdGU6IHsgZmlsZTogJ2Fzc2V0cy9hdWRpby9zZnhfcHJlY2lwaXRhdGUud2F2Jywgdm9sdW1lOiAwLjY1IH0sXG4gICAgICBjbGVhcl9ucjogeyBmaWxlOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGVhcl9uci53YXYnLCB2b2x1bWU6IDAuNDUgfSxcbiAgICAgIGNoaW1lX2NvcnJlY3Q6IHsgZmlsZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2hpbWVfY29ycmVjdC53YXYnLCB2b2x1bWU6IDAuNzIgfSxcbiAgICAgIGVycm9yOiB7IGZpbGU6ICdhc3NldHMvYXVkaW8vc2Z4X2Vycm9yLndhdicsIHZvbHVtZTogMC41NSB9LFxuICAgICAgcmVzdG9jazogeyBmaWxlOiAnYXNzZXRzL2F1ZGlvL3NmeF9yZXN0b2NrLndhdicsIHZvbHVtZTogMC41OCB9LFxuICAgICAgY2xpY2s6IHsgZmlsZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2Jywgdm9sdW1lOiAwLjM2IH0sXG4gICAgfTtcblxuICAgIChPYmplY3Qua2V5cyhzZnhDb25maWdzKSBhcyBTZnhOYW1lW10pLmZvckVhY2goKGtleSkgPT4ge1xuICAgICAgY29uc3QgY2ZnID0gc2Z4Q29uZmlnc1trZXldO1xuICAgICAgdGhpcy5zZnhba2V5XSA9IG5ldyBIb3dsKHtcbiAgICAgICAgc3JjOiBbY2ZnLmZpbGVdLFxuICAgICAgICB2b2x1bWU6IGNmZy52b2x1bWUsXG4gICAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBpZiAoSG93bGVyLmN0eCAmJiBIb3dsZXIuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBIb3dsZXIuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLmJnbSAmJiAhdGhpcy5iZ20ucGxheWluZygpKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdXRvcGxheSBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBIb3dsZXIubXV0ZShtdXRlZCk7XG4gICAgaWYgKCFtdXRlZCAmJiB0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmVcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHBsYXkobmFtZTogU2Z4TmFtZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLnVubG9jaygpO1xuICAgIH1cbiAgICB0cnkge1xuICAgICAgdGhpcy5zZnhbbmFtZV0/LnBsYXkoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBwbGF5YmFjayBlcnJvcnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgQ2FzZURlZmluaXRpb24sIENvbXBvdW5kRGVmLCBQcmVjaXBpdGF0ZUNvbG9yLCBSZWFjdGlvblJlc3VsdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVFVCRV9MQUJFTFMgPSBbJ0EnLCAnQicsICdDJywgJ0QnLCAnRScsICdGJ10gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBDT01QT1VORF9QT09MOiBSZWNvcmQ8c3RyaW5nLCBDb21wb3VuZERlZj4gPSB7XG4gIEFnTk8zOiB7XG4gICAgaWQ6ICdBZ05PMycsXG4gICAgZm9ybXVsYTogJ0FnTk9cdTIwODMnLFxuICAgIG5hbWU6ICdTaWx2ZXIgbml0cmF0ZScsXG4gICAgY2F0aW9uOiAnQWcrJyxcbiAgICBhbmlvbjogJ05PMy0nLFxuICB9LFxuICBOYUNsOiB7XG4gICAgaWQ6ICdOYUNsJyxcbiAgICBmb3JtdWxhOiAnTmFDbCcsXG4gICAgbmFtZTogJ1NvZGl1bSBjaGxvcmlkZScsXG4gICAgY2F0aW9uOiAnTmErJyxcbiAgICBhbmlvbjogJ0NsLScsXG4gIH0sXG4gIFBiTk8zXzI6IHtcbiAgICBpZDogJ1BiTk8zXzInLFxuICAgIGZvcm11bGE6ICdQYihOT1x1MjA4MylcdTIwODInLFxuICAgIG5hbWU6ICdMZWFkKElJKSBuaXRyYXRlJyxcbiAgICBjYXRpb246ICdQYjIrJyxcbiAgICBhbmlvbjogJ05PMy0nLFxuICB9LFxuICBLSToge1xuICAgIGlkOiAnS0knLFxuICAgIGZvcm11bGE6ICdLSScsXG4gICAgbmFtZTogJ1BvdGFzc2l1bSBpb2RpZGUnLFxuICAgIGNhdGlvbjogJ0srJyxcbiAgICBhbmlvbjogJ0ktJyxcbiAgfSxcbiAgQ3VTTzQ6IHtcbiAgICBpZDogJ0N1U080JyxcbiAgICBmb3JtdWxhOiAnQ3VTT1x1MjA4NCcsXG4gICAgbmFtZTogJ0NvcHBlcihJSSkgc3VsZmF0ZScsXG4gICAgY2F0aW9uOiAnQ3UyKycsXG4gICAgYW5pb246ICdTTzRfMi0nLFxuICB9LFxuICBOYU9IOiB7XG4gICAgaWQ6ICdOYU9IJyxcbiAgICBmb3JtdWxhOiAnTmFPSCcsXG4gICAgbmFtZTogJ1NvZGl1bSBoeWRyb3hpZGUnLFxuICAgIGNhdGlvbjogJ05hKycsXG4gICAgYW5pb246ICdPSC0nLFxuICB9LFxuICBCYUNsMjoge1xuICAgIGlkOiAnQmFDbDInLFxuICAgIGZvcm11bGE6ICdCYUNsXHUyMDgyJyxcbiAgICBuYW1lOiAnQmFyaXVtIGNobG9yaWRlJyxcbiAgICBjYXRpb246ICdCYTIrJyxcbiAgICBhbmlvbjogJ0NsLScsXG4gIH0sXG4gIE5hMlNPNDoge1xuICAgIGlkOiAnTmEyU080JyxcbiAgICBmb3JtdWxhOiAnTmFcdTIwODJTT1x1MjA4NCcsXG4gICAgbmFtZTogJ1NvZGl1bSBzdWxmYXRlJyxcbiAgICBjYXRpb246ICdOYSsnLFxuICAgIGFuaW9uOiAnU080XzItJyxcbiAgfSxcbiAgTmEyQ08zOiB7XG4gICAgaWQ6ICdOYTJDTzMnLFxuICAgIGZvcm11bGE6ICdOYVx1MjA4MkNPXHUyMDgzJyxcbiAgICBuYW1lOiAnU29kaXVtIGNhcmJvbmF0ZScsXG4gICAgY2F0aW9uOiAnTmErJyxcbiAgICBhbmlvbjogJ0NPM18yLScsXG4gIH0sXG4gIENhQ2wyOiB7XG4gICAgaWQ6ICdDYUNsMicsXG4gICAgZm9ybXVsYTogJ0NhQ2xcdTIwODInLFxuICAgIG5hbWU6ICdDYWxjaXVtIGNobG9yaWRlJyxcbiAgICBjYXRpb246ICdDYTIrJyxcbiAgICBhbmlvbjogJ0NsLScsXG4gIH0sXG4gIEN1Tk8zXzI6IHtcbiAgICBpZDogJ0N1Tk8zXzInLFxuICAgIGZvcm11bGE6ICdDdShOT1x1MjA4MylcdTIwODInLFxuICAgIG5hbWU6ICdDb3BwZXIoSUkpIG5pdHJhdGUnLFxuICAgIGNhdGlvbjogJ0N1MisnLFxuICAgIGFuaW9uOiAnTk8zLScsXG4gIH0sXG59O1xuXG5pbnRlcmZhY2UgSW5zb2x1YmxlUGFpciB7XG4gIGZvcm11bGE6IHN0cmluZztcbiAgY29sb3I6IFByZWNpcGl0YXRlQ29sb3I7XG59XG5cbi8vIEhTIENoZW1pc3RyeSAoRzEwLUcxMikgU29sdWJpbGl0eSBSdWxlcyBsb29rdXAgZm9yIGluc29sdWJsZSBjYXRpb24rYW5pb24gcHJvZHVjdHNcbmNvbnN0IElOU09MVUJMRV9QUk9EVUNUUzogUmVjb3JkPHN0cmluZywgSW5zb2x1YmxlUGFpcj4gPSB7XG4gIC8vIEhhbGlkZXMgKENsLSwgSS0pIHdpdGggQWcrLCBQYjIrXG4gICdBZyt8Q2wtJzogeyBmb3JtdWxhOiAnQWdDbChzKScsIGNvbG9yOiAnV0hJVEUnIH0sXG4gICdQYjIrfENsLSc6IHsgZm9ybXVsYTogJ1BiQ2xcdTIwODIocyknLCBjb2xvcjogJ1dISVRFJyB9LFxuICAnUGIyK3xJLSc6IHsgZm9ybXVsYTogJ1BiSVx1MjA4MihzKScsIGNvbG9yOiAnWUVMTE9XJyB9LFxuICAnQWcrfEktJzogeyBmb3JtdWxhOiAnQWdJKHMpJywgY29sb3I6ICdZRUxMT1cnIH0sXG5cbiAgLy8gU3VsZmF0ZXMgKFNPNCAyLSkgd2l0aCBCYTIrLCBQYjIrLCBDYTIrXG4gICdCYTIrfFNPNF8yLSc6IHsgZm9ybXVsYTogJ0JhU09cdTIwODQocyknLCBjb2xvcjogJ1dISVRFJyB9LFxuICAnUGIyK3xTTzRfMi0nOiB7IGZvcm11bGE6ICdQYlNPXHUyMDg0KHMpJywgY29sb3I6ICdXSElURScgfSxcbiAgJ0NhMit8U080XzItJzogeyBmb3JtdWxhOiAnQ2FTT1x1MjA4NChzKScsIGNvbG9yOiAnV0hJVEUnIH0sXG5cbiAgLy8gSHlkcm94aWRlcyAoT0gtKSBpbnNvbHVibGUgZXhjZXB0IE5hKywgSyssIEJhMitcbiAgJ0N1Mit8T0gtJzogeyBmb3JtdWxhOiAnQ3UoT0gpXHUyMDgyKHMpJywgY29sb3I6ICdCTFVFJyB9LFxuICAnUGIyK3xPSC0nOiB7IGZvcm11bGE6ICdQYihPSClcdTIwODIocyknLCBjb2xvcjogJ1dISVRFJyB9LFxuICAnQ2EyK3xPSC0nOiB7IGZvcm11bGE6ICdDYShPSClcdTIwODIocyknLCBjb2xvcjogJ1dISVRFJyB9LFxuICAnQWcrfE9ILSc6IHsgZm9ybXVsYTogJ0FnXHUyMDgyTyhzKScsIGNvbG9yOiAnQlJPV04nIH0sXG5cbiAgLy8gQ2FyYm9uYXRlcyAoQ08zIDItKSBpbnNvbHVibGUgZXhjZXB0IE5hKywgSytcbiAgJ0NhMit8Q08zXzItJzogeyBmb3JtdWxhOiAnQ2FDT1x1MjA4MyhzKScsIGNvbG9yOiAnV0hJVEUnIH0sXG4gICdCYTIrfENPM18yLSc6IHsgZm9ybXVsYTogJ0JhQ09cdTIwODMocyknLCBjb2xvcjogJ1dISVRFJyB9LFxuICAnUGIyK3xDTzNfMi0nOiB7IGZvcm11bGE6ICdQYkNPXHUyMDgzKHMpJywgY29sb3I6ICdXSElURScgfSxcbiAgJ0FnK3xDTzNfMi0nOiB7IGZvcm11bGE6ICdBZ1x1MjA4MkNPXHUyMDgzKHMpJywgY29sb3I6ICdZRUxMT1cnIH0sXG4gICdDdTIrfENPM18yLSc6IHsgZm9ybXVsYTogJ0N1Q09cdTIwODMocyknLCBjb2xvcjogJ0JMVUUnIH0sXG59O1xuXG5jb25zdCBDT0xPUl9NRVRBOiBSZWNvcmQ8XG4gIFByZWNpcGl0YXRlQ29sb3IsXG4gIHsgbGFiZWw6IHN0cmluZzsgc2hvcnRDb2RlOiBzdHJpbmc7IHRpbnRIZXg6IG51bWJlcjsgY3NzQ29sb3I6IHN0cmluZyB9XG4+ID0ge1xuICBOUjoge1xuICAgIGxhYmVsOiAnTm8gUmVhY3Rpb24gKENsZWFyKScsXG4gICAgc2hvcnRDb2RlOiAnTlInLFxuICAgIHRpbnRIZXg6IDB4OTRhM2I4LFxuICAgIGNzc0NvbG9yOiAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjM1KScsXG4gIH0sXG4gIFdISVRFOiB7XG4gICAgbGFiZWw6ICdXaGl0ZSBQcmVjaXBpdGF0ZScsXG4gICAgc2hvcnRDb2RlOiAnVycsXG4gICAgdGludEhleDogMHhmOGZhZmMsXG4gICAgY3NzQ29sb3I6ICcjZjhmYWZjJyxcbiAgfSxcbiAgWUVMTE9XOiB7XG4gICAgbGFiZWw6ICdCcmlnaHQgWWVsbG93IFByZWNpcGl0YXRlJyxcbiAgICBzaG9ydENvZGU6ICdZJyxcbiAgICB0aW50SGV4OiAweGZhY2MxNSxcbiAgICBjc3NDb2xvcjogJyNmYWNjMTUnLFxuICB9LFxuICBCTFVFOiB7XG4gICAgbGFiZWw6ICdEZWVwIEJsdWUgUHJlY2lwaXRhdGUnLFxuICAgIHNob3J0Q29kZTogJ0InLFxuICAgIHRpbnRIZXg6IDB4MjU2M2ViLFxuICAgIGNzc0NvbG9yOiAnIzI1NjNlYicsXG4gIH0sXG4gIEJST1dOOiB7XG4gICAgbGFiZWw6ICdEYXJrIEJyb3duIFByZWNpcGl0YXRlJyxcbiAgICBzaG9ydENvZGU6ICdCcicsXG4gICAgdGludEhleDogMHg5MjQwMGUsXG4gICAgY3NzQ29sb3I6ICcjYjQ1MzA5JyxcbiAgfSxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBtaXhDb21wb3VuZHMoaWRBOiBzdHJpbmcsIGlkQjogc3RyaW5nKTogUmVhY3Rpb25SZXN1bHQge1xuICBjb25zdCBhID0gQ09NUE9VTkRfUE9PTFtpZEFdO1xuICBjb25zdCBiID0gQ09NUE9VTkRfUE9PTFtpZEJdO1xuICBpZiAoIWEgfHwgIWIgfHwgaWRBID09PSBpZEIpIHtcbiAgICBjb25zdCBtZXRhID0gQ09MT1JfTUVUQS5OUjtcbiAgICByZXR1cm4ge1xuICAgICAgaGFzUHJlY2lwaXRhdGU6IGZhbHNlLFxuICAgICAgY29sb3I6ICdOUicsXG4gICAgICBwcmVjaXBpdGF0ZUZvcm11bGE6ICcnLFxuICAgICAgY29sb3JMYWJlbDogbWV0YS5sYWJlbCxcbiAgICAgIHNob3J0Q29kZTogbWV0YS5zaG9ydENvZGUsXG4gICAgICB0aW50SGV4OiBtZXRhLnRpbnRIZXgsXG4gICAgICBjc3NDb2xvcjogbWV0YS5jc3NDb2xvcixcbiAgICB9O1xuICB9XG5cbiAgLy8gRG91YmxlIHJlcGxhY2VtZW50IHN3YXBzIHBhcnRuZXJzOiAoYS5jYXRpb24gKyBiLmFuaW9uKSBhbmQgKGIuY2F0aW9uICsgYS5hbmlvbilcbiAgY29uc3QgcDEgPSBJTlNPTFVCTEVfUFJPRFVDVFNbYCR7YS5jYXRpb259fCR7Yi5hbmlvbn1gXTtcbiAgY29uc3QgcDIgPSBJTlNPTFVCTEVfUFJPRFVDVFNbYCR7Yi5jYXRpb259fCR7YS5hbmlvbn1gXTtcblxuICBjb25zdCBmb3VuZDogSW5zb2x1YmxlUGFpcltdID0gW107XG4gIGlmIChwMSkgZm91bmQucHVzaChwMSk7XG4gIGlmIChwMikgZm91bmQucHVzaChwMik7XG5cbiAgaWYgKGZvdW5kLmxlbmd0aCA9PT0gMCkge1xuICAgIGNvbnN0IG1ldGEgPSBDT0xPUl9NRVRBLk5SO1xuICAgIHJldHVybiB7XG4gICAgICBoYXNQcmVjaXBpdGF0ZTogZmFsc2UsXG4gICAgICBjb2xvcjogJ05SJyxcbiAgICAgIHByZWNpcGl0YXRlRm9ybXVsYTogJycsXG4gICAgICBjb2xvckxhYmVsOiBtZXRhLmxhYmVsLFxuICAgICAgc2hvcnRDb2RlOiBtZXRhLnNob3J0Q29kZSxcbiAgICAgIHRpbnRIZXg6IG1ldGEudGludEhleCxcbiAgICAgIGNzc0NvbG9yOiBtZXRhLmNzc0NvbG9yLFxuICAgIH07XG4gIH1cblxuICAvLyBJZiBib3RoIHByb2R1Y3RzIHByZWNpcGl0YXRlLCB2aXZpZCBjaHJvbWF0aWMgY29sb3IgZG9taW5hdGVzIG92ZXIgd2hpdGVcbiAgY29uc3QgcHJpb3JpdHk6IFJlY29yZDxQcmVjaXBpdGF0ZUNvbG9yLCBudW1iZXI+ID0ge1xuICAgIE5SOiAwLFxuICAgIFdISVRFOiAxLFxuICAgIEJST1dOOiAyLFxuICAgIEJMVUU6IDMsXG4gICAgWUVMTE9XOiA0LFxuICB9O1xuICBmb3VuZC5zb3J0KCh4LCB5KSA9PiBwcmlvcml0eVt5LmNvbG9yXSAtIHByaW9yaXR5W3guY29sb3JdKTtcbiAgY29uc3QgZG9taW5hbnQgPSBmb3VuZFswXTtcbiAgY29uc3QgZm9ybXVsYXMgPSBmb3VuZC5tYXAoKGYpID0+IGYuZm9ybXVsYSkuam9pbignICsgJyk7XG4gIGNvbnN0IG1ldGEgPSBDT0xPUl9NRVRBW2RvbWluYW50LmNvbG9yXTtcblxuICByZXR1cm4ge1xuICAgIGhhc1ByZWNpcGl0YXRlOiB0cnVlLFxuICAgIGNvbG9yOiBkb21pbmFudC5jb2xvcixcbiAgICBwcmVjaXBpdGF0ZUZvcm11bGE6IGZvcm11bGFzLFxuICAgIGNvbG9yTGFiZWw6IG1ldGEubGFiZWwsXG4gICAgc2hvcnRDb2RlOiBtZXRhLnNob3J0Q29kZSxcbiAgICB0aW50SGV4OiBtZXRhLnRpbnRIZXgsXG4gICAgY3NzQ29sb3I6IG1ldGEuY3NzQ29sb3IsXG4gIH07XG59XG5cbi8vIFByZWNvbXB1dGUgYWxsIDYhID0gNzIwIHBlcm11dGF0aW9ucyBvZiBbMCwxLDIsMyw0LDVdIGZvciBpbnN0YW50IGF1dG9tb3JwaGlzbSB2ZXJpZmljYXRpb25cbmNvbnN0IFBFUk1VVEFUSU9OU182OiBudW1iZXJbXVtdID0gKCgpID0+IHtcbiAgY29uc3QgcmVzdWx0OiBudW1iZXJbXVtdID0gW107XG4gIGNvbnN0IHBlcm0gPSAoYXJyOiBudW1iZXJbXSwgbDogbnVtYmVyKSA9PiB7XG4gICAgaWYgKGwgPT09IGFyci5sZW5ndGgpIHtcbiAgICAgIHJlc3VsdC5wdXNoKGFyci5zbGljZSgpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IGw7IGkgPCBhcnIubGVuZ3RoOyBpKyspIHtcbiAgICAgIFthcnJbbF0sIGFycltpXV0gPSBbYXJyW2ldLCBhcnJbbF1dO1xuICAgICAgcGVybShhcnIsIGwgKyAxKTtcbiAgICAgIFthcnJbbF0sIGFycltpXV0gPSBbYXJyW2ldLCBhcnJbbF1dO1xuICAgIH1cbiAgfTtcbiAgcGVybShbMCwgMSwgMiwgMywgNCwgNV0sIDApO1xuICByZXR1cm4gcmVzdWx0O1xufSkoKTtcblxuLyoqXG4gKiBWZXJpZmllcyB0aGF0IGEgNi1jb21wb3VuZCBzZXQgaGFzIGFuIGF1dG9tb3JwaGlzbSBncm91cCBvZiBzaXplIDFcbiAqIHVuZGVyIHBhaXJ3aXNlIHByZWNpcGl0YXRlIGNvbG9yIG9ic2VydmF0aW9ucyBcdTIwMTQgZ3VhcmFudGVlaW5nIGV2ZXJ5IHR1YmVcbiAqIGlzIG1hdGhlbWF0aWNhbGx5IHVuaXF1ZWx5IGlkZW50aWZpYWJsZSFcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGlzVW5pcXVlbHlTb2x2YWJsZShjb21wb3VuZElkczogc3RyaW5nW10pOiBib29sZWFuIHtcbiAgaWYgKGNvbXBvdW5kSWRzLmxlbmd0aCAhPT0gNikgcmV0dXJuIGZhbHNlO1xuICBjb25zdCBtYXRyaXg6IFByZWNpcGl0YXRlQ29sb3JbXVtdID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogNiB9LCAoXywgaSkgPT5cbiAgICBBcnJheS5mcm9tKHsgbGVuZ3RoOiA2IH0sIChfLCBqKSA9PlxuICAgICAgaSA9PT0gaiA/ICdOUicgOiBtaXhDb21wb3VuZHMoY29tcG91bmRJZHNbaV0sIGNvbXBvdW5kSWRzW2pdKS5jb2xvclxuICAgIClcbiAgKTtcblxuICBsZXQgYXV0b21vcnBoaXNtcyA9IDA7XG4gIGZvciAobGV0IHBJZHggPSAwOyBwSWR4IDwgUEVSTVVUQVRJT05TXzYubGVuZ3RoOyBwSWR4KyspIHtcbiAgICBjb25zdCBwID0gUEVSTVVUQVRJT05TXzZbcElkeF07XG4gICAgbGV0IG1hdGNoZXMgPSB0cnVlO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNiAmJiBtYXRjaGVzOyBpKyspIHtcbiAgICAgIGZvciAobGV0IGogPSBpICsgMTsgaiA8IDY7IGorKykge1xuICAgICAgICBpZiAobWF0cml4W2ldW2pdICE9PSBtYXRyaXhbcFtpXV1bcFtqXV0pIHtcbiAgICAgICAgICBtYXRjaGVzID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKG1hdGNoZXMpIHtcbiAgICAgIGF1dG9tb3JwaGlzbXMrKztcbiAgICAgIGlmIChhdXRvbW9ycGhpc21zID4gMSkgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgfVxuICByZXR1cm4gYXV0b21vcnBoaXNtcyA9PT0gMTtcbn1cblxuZXhwb3J0IGNvbnN0IENVUkFURURfQ0FTRVM6IENhc2VEZWZpbml0aW9uW10gPSBbXG4gIHtcbiAgICBjYXNlTnVtYmVyOiAxLFxuICAgIHRpdGxlOiAnVGhlIEljb25pYyBTaXgnLFxuICAgIGNvbXBvdW5kSWRzOiBbJ0FnTk8zJywgJ05hQ2wnLCAnUGJOTzNfMicsICdLSScsICdDdVNPNCcsICdOYU9IJ10sXG4gIH0sXG4gIHtcbiAgICBjYXNlTnVtYmVyOiAyLFxuICAgIHRpdGxlOiAnU3VsZmF0ZSBUcmFpbCcsXG4gICAgY29tcG91bmRJZHM6IFsnQWdOTzMnLCAnQmFDbDInLCAnQ3VTTzQnLCAnTmFPSCcsICdLSScsICdOYTJTTzQnXSxcbiAgfSxcbiAge1xuICAgIGNhc2VOdW1iZXI6IDMsXG4gICAgdGl0bGU6ICdIZWF2eSBNZXRhbCBQYW5lbCcsXG4gICAgY29tcG91bmRJZHM6IFsnUGJOTzNfMicsICdCYUNsMicsICdOYTJTTzQnLCAnS0knLCAnQ3VOTzNfMicsICdOYU9IJ10sXG4gIH0sXG4gIHtcbiAgICBjYXNlTnVtYmVyOiA0LFxuICAgIHRpdGxlOiAnQ2FyYm9uYXRlIEV2aWRlbmNlJyxcbiAgICBjb21wb3VuZElkczogWydBZ05PMycsICdOYTJDTzMnLCAnQ2FDbDInLCAnQ3VTTzQnLCAnS0knLCAnTmFPSCddLFxuICB9LFxuICB7XG4gICAgY2FzZU51bWJlcjogNSxcbiAgICB0aXRsZTogJ0NyaW1lLUxhYiBGaW5hbGUnLFxuICAgIGNvbXBvdW5kSWRzOiBbJ1BiTk8zXzInLCAnQWdOTzMnLCAnQmFDbDInLCAnQ3VTTzQnLCAnTmEyQ08zJywgJ0tJJ10sXG4gIH0sXG5dO1xuXG5jb25zdCBBTExfQ09NUE9VTkRfSURTID0gT2JqZWN0LmtleXMoQ09NUE9VTkRfUE9PTCk7XG5cbmV4cG9ydCBmdW5jdGlvbiBzaHVmZmxlQXJyYXk8VD4oaXRlbXM6IFRbXSk6IFRbXSB7XG4gIGNvbnN0IGFyciA9IGl0ZW1zLnNsaWNlKCk7XG4gIGZvciAobGV0IGkgPSBhcnIubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICBbYXJyW2ldLCBhcnJbal1dID0gW2FycltqXSwgYXJyW2ldXTtcbiAgfVxuICByZXR1cm4gYXJyO1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyBhIGd1YXJhbnRlZWQgdW5pcXVlbHktc29sdmFibGUgNi1jb21wb3VuZCBmb3JlbnNpYyBjYXNlXG4gKiB3aXRoIHJpY2ggcHJlY2lwaXRhdGUgY29sb3IgdmFyaWV0eSAoYXQgbGVhc3QgMiBkaXN0aW5jdCBwcmVjaXBpdGF0ZSBjb2xvcnMpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVSYW5kb21DYXNlKGNhc2VOdW1iZXI6IG51bWJlcik6IENhc2VEZWZpbml0aW9uIHtcbiAgY29uc3QgdGl0bGVzID0gW1xuICAgICdDb2xkLUNhc2UgUmVhZ2VudCBSYWNrJyxcbiAgICAnRXZpZGVuY2UgTG9ja2VyIEF1ZGl0JyxcbiAgICAnVW5sYWJlbGVkIEFzc2F5JyxcbiAgICAnRm9yZW5zaWMgQmxpbmQgVGVzdCcsXG4gICAgJ1RveGljb2xvZ3kgU3dlZXAnLFxuICAgICdUcmFjZSBJb24gTXlzdGVyeScsXG4gIF07XG4gIGNvbnN0IHRpdGxlID0gdGl0bGVzWyhjYXNlTnVtYmVyIC0gMSkgJSB0aXRsZXMubGVuZ3RoXTtcblxuICBmb3IgKGxldCBhdHRlbXB0ID0gMDsgYXR0ZW1wdCA8IDIwMDsgYXR0ZW1wdCsrKSB7XG4gICAgY29uc3QgcGlja2VkID0gc2h1ZmZsZUFycmF5KEFMTF9DT01QT1VORF9JRFMpLnNsaWNlKDAsIDYpO1xuICAgIGlmICghaXNVbmlxdWVseVNvbHZhYmxlKHBpY2tlZCkpIGNvbnRpbnVlO1xuXG4gICAgLy8gUmVxdWlyZSBhdCBsZWFzdCAyIGRpc3RpbmN0IHByZWNpcGl0YXRlIGNvbG9ycyAoZS5nLiBZZWxsb3cgKyBXaGl0ZSBvciBCbHVlICsgV2hpdGUpXG4gICAgY29uc3QgY29sb3JzID0gbmV3IFNldDxQcmVjaXBpdGF0ZUNvbG9yPigpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICBmb3IgKGxldCBqID0gaSArIDE7IGogPCA2OyBqKyspIHtcbiAgICAgICAgY29uc3QgYyA9IG1peENvbXBvdW5kcyhwaWNrZWRbaV0sIHBpY2tlZFtqXSkuY29sb3I7XG4gICAgICAgIGlmIChjICE9PSAnTlInKSBjb2xvcnMuYWRkKGMpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoY29sb3JzLnNpemUgPj0gMikge1xuICAgICAgcmV0dXJuIHsgY2FzZU51bWJlciwgdGl0bGUsIGNvbXBvdW5kSWRzOiBwaWNrZWQgfTtcbiAgICB9XG4gIH1cblxuICAvLyBGYWxsYmFjayB0byBndWFyYW50ZWVkIGljb25pYyBzaXhcbiAgcmV0dXJuIHtcbiAgICBjYXNlTnVtYmVyLFxuICAgIHRpdGxlLFxuICAgIGNvbXBvdW5kSWRzOiBDVVJBVEVEX0NBU0VTWzBdLmNvbXBvdW5kSWRzLnNsaWNlKCksXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRDYXNlRGVmaW5pdGlvbihjYXNlTnVtYmVyOiBudW1iZXIsIGlzRW5kbGVzczogYm9vbGVhbik6IENhc2VEZWZpbml0aW9uIHtcbiAgaWYgKCFpc0VuZGxlc3MgJiYgY2FzZU51bWJlciA+PSAxICYmIGNhc2VOdW1iZXIgPD0gQ1VSQVRFRF9DQVNFUy5sZW5ndGgpIHtcbiAgICBjb25zdCBiYXNlID0gQ1VSQVRFRF9DQVNFU1tjYXNlTnVtYmVyIC0gMV07XG4gICAgLy8gVmVyaWZ5IGN1cmF0ZWQgY2FzZSBqdXN0IGluIGNhc2UsIGZhbGxiYWNrIHRvIHJhbmRvbSBpZiBuZWVkZWRcbiAgICBpZiAoaXNVbmlxdWVseVNvbHZhYmxlKGJhc2UuY29tcG91bmRJZHMpKSB7XG4gICAgICByZXR1cm4geyAuLi5iYXNlLCBjb21wb3VuZElkczogYmFzZS5jb21wb3VuZElkcy5zbGljZSgpIH07XG4gICAgfVxuICB9XG4gIHJldHVybiBnZW5lcmF0ZVJhbmRvbUNhc2UoY2FzZU51bWJlcik7XG59XG4iLCAiaW1wb3J0IHsgU2F2ZVJlY29yZHMgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAncHJlY2lwaXRhdGVfZGV0ZWN0aXZlX3JlY29yZHNfdjEnO1xuXG5jb25zdCBERUZBVUxUX1JFQ09SRFM6IFNhdmVSZWNvcmRzID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjYXNlc1NvbHZlZFRvdGFsOiAwLFxuICBiZXN0Q2FzZVNjb3JlOiAwLFxuICBiZXN0RW5kbGVzc1Njb3JlOiAwLFxuICBlbmRsZXNzQmVzdFN0cmVhazogMCxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgdW5rbm93bj4oKTtcblxuZnVuY3Rpb24gc2FmZUxvY2FsR2V0KGtleTogc3RyaW5nKTogdW5rbm93biB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gICAgcmV0dXJuIHJhdyA/IEpTT04ucGFyc2UocmF3KSA6IG51bGw7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBtZW1vcnlGYWxsYmFjay5nZXQoa2V5KSA/PyBudWxsO1xuICB9XG59XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbFNldChrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgbWVtb3J5RmFsbGJhY2suc2V0KGtleSwgdmFsdWUpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIEpTT04uc3RyaW5naWZ5KHZhbHVlKSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgXHUyMDE0IGtlZXAgaW4gbWVtb3J5RmFsbGJhY2sgb25seS5cbiAgfVxufVxuXG5mdW5jdGlvbiBzYW5pdGl6ZVJlY29yZHMocmF3OiB1bmtub3duKTogU2F2ZVJlY29yZHMge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfUkVDT1JEUyB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGNhc2VzU29sdmVkVG90YWw6IE51bWJlci5pc0Zpbml0ZShvYmouY2FzZXNTb2x2ZWRUb3RhbClcbiAgICAgID8gTWF0aC5tYXgoMCwgTnVtYmVyKG9iai5jYXNlc1NvbHZlZFRvdGFsKSlcbiAgICAgIDogMCxcbiAgICBiZXN0Q2FzZVNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RDYXNlU2NvcmUpXG4gICAgICA/IE1hdGgubWF4KDAsIE51bWJlcihvYmouYmVzdENhc2VTY29yZSkpXG4gICAgICA6IDAsXG4gICAgYmVzdEVuZGxlc3NTY29yZTogTnVtYmVyLmlzRmluaXRlKG9iai5iZXN0RW5kbGVzc1Njb3JlKVxuICAgICAgPyBNYXRoLm1heCgwLCBOdW1iZXIob2JqLmJlc3RFbmRsZXNzU2NvcmUpKVxuICAgICAgOiAwLFxuICAgIGVuZGxlc3NCZXN0U3RyZWFrOiBOdW1iZXIuaXNGaW5pdGUob2JqLmVuZGxlc3NCZXN0U3RyZWFrKVxuICAgICAgPyBNYXRoLm1heCgwLCBOdW1iZXIob2JqLmVuZGxlc3NCZXN0U3RyZWFrKSlcbiAgICAgIDogMCxcbiAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgY2xhc3MgUGxhdGZvcm1BZGFwdGVyIHtcbiAgcHJpdmF0ZSByZWNvcmRzOiBTYXZlUmVjb3JkcyA9IHsgLi4uREVGQVVMVF9SRUNPUkRTIH07XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgZ2V0UmVjb3JkcygpOiBTYXZlUmVjb3JkcyB7XG4gICAgcmV0dXJuIHsgLi4udGhpcy5yZWNvcmRzIH07XG4gIH1cblxuICBhc3luYyBoeWRyYXRlKCk6IFByb21pc2U8U2F2ZVJlY29yZHM+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgICAgaWYgKHN0b3JhZ2UpIHtcbiAgICAgICAgY29uc3QgbG9hZGVkID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgICBzdG9yYWdlLmdldDxTYXZlUmVjb3Jkcz4oU1RPUkFHRV9LRVksIERFRkFVTFRfUkVDT1JEUyksXG4gICAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgMTIwMCkpLFxuICAgICAgICBdKTtcbiAgICAgICAgdGhpcy5yZWNvcmRzID0gc2FuaXRpemVSZWNvcmRzKGxvYWRlZCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnJlY29yZHMgPSBzYW5pdGl6ZVJlY29yZHMoc2FmZUxvY2FsR2V0KFNUT1JBR0VfS0VZKSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLnJlY29yZHMgPSB7IC4uLkRFRkFVTFRfUkVDT1JEUyB9O1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5nZXRSZWNvcmRzKCk7XG4gIH1cblxuICByZWdpc3RlckF1dG9TYXZlKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKSB7XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAgICgpID0+ICh7IFtTVE9SQUdFX0tFWV06IHRoaXMucmVjb3JkcyB9KSxcbiAgICAgICAgeyBpbnRlcnZhbE1zOiAxNTAwMCB9XG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIHNhdmVSZWNvcmRzKHBhdGNoOiBQYXJ0aWFsPFNhdmVSZWNvcmRzPik6IFByb21pc2U8U2F2ZVJlY29yZHM+IHtcbiAgICB0aGlzLnJlY29yZHMgPSBzYW5pdGl6ZVJlY29yZHMoeyAuLi50aGlzLnJlY29yZHMsIC4uLnBhdGNoIH0pO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgICBpZiAoc3RvcmFnZSkge1xuICAgICAgICBhd2FpdCBzdG9yYWdlLnNldChTVE9SQUdFX0tFWSwgdGhpcy5yZWNvcmRzKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNhZmVMb2NhbFNldChTVE9SQUdFX0tFWSwgdGhpcy5yZWNvcmRzKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIE5vbi1mYXRhbCBzdG9yYWdlIGVycm9yXG4gICAgfVxuICAgIHJldHVybiB0aGlzLmdldFJlY29yZHMoKTtcbiAgfVxuXG4gIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkge1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBudWxsO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBDT01QT1VORF9QT09MLCBUVUJFX0xBQkVMUywgbWl4Q29tcG91bmRzIH0gZnJvbSAnLi4vY2hlbWlzdHJ5JztcbmltcG9ydCB7IFJlYWN0aW9uUmVzdWx0LCBUdWJlU3RhdGUsIFdlbGxTdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFR1YmVWaXN1YWwge1xuICBpbmRleDogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGdsb3dSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB2aWFsU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxldHRlckJnOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBsZXR0ZXJUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcGlwczogUGhhc2VyLkdhbWVPYmplY3RzLkFyY1tdO1xuICBhc3NpZ25lZFRhZzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xufVxuXG5pbnRlcmZhY2UgV2VsbFZpc3VhbCB7XG4gIHJvdzogbnVtYmVyO1xuICBjb2w6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgd2VsbFNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICByaW1IaWdobGlnaHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGxpcXVpZERpc2M6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGNsb3VkU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGJhZGdlVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBjbG91ZFR3ZWVuPzogUGhhc2VyLlR3ZWVucy5Ud2Vlbjtcbn1cblxuZXhwb3J0IGNsYXNzIExhYlNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIGV2ZW50c0J1cyE6IEV2ZW50RW1pdHRlcjtcblxuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmVuY2hHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmbGFzaE92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuXG4gIHByaXZhdGUgcmFja0JnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBsYXRlQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaGVhZGVyVGV4dHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBtaXJyb3Jab25lczogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmVbXSA9IFtdO1xuXG4gIHByaXZhdGUgdHViZVZpc3VhbHM6IFR1YmVWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIHdlbGxWaXN1YWxzOiBNYXA8c3RyaW5nLCBXZWxsVmlzdWFsPiA9IG5ldyBNYXAoKTtcblxuICBwcml2YXRlIHBpcGV0dGVDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHBpcGV0dGVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGlwZXR0ZURyb3BCZWFkITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcHJpdmF0ZSBwaXBldHRlVGFnITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSB0dWJlczogVHViZVN0YXRlW10gPSBbXTtcbiAgcHJpdmF0ZSB3ZWxsczogTWFwPHN0cmluZywgV2VsbFN0YXRlPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBhc3NpZ25tZW50czogKHN0cmluZyB8IG51bGwpW10gPSBbbnVsbCwgbnVsbCwgbnVsbCwgbnVsbCwgbnVsbCwgbnVsbF07XG4gIHByaXZhdGUgc2VsZWN0ZWRUdWJlOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpc1BsYXlpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc0FuaW1hdGluZ1F1aWNrTWl4ID0gZmFsc2U7XG5cbiAgLy8gTGF5b3V0IGNhY2hlXG4gIHByaXZhdGUgYmVuY2hSZWN0ID0geyB4OiAwLCB5OiAwLCB3OiA4MDAsIGg6IDYwMCB9O1xuICBwcml2YXRlIHR1YmVQb3NpdGlvbnM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgd2VsbENlbGxTaXplID0gNTY7XG4gIHByaXZhdGUgdmlhbFNpemUgPSA2NDtcblxuICAvLyBQb2ludGVyIHRyYWNraW5nIGZvciBzbW9vdGggcGlwZXR0ZSBnbGlkZVxuICBwcml2YXRlIHBvaW50ZXJUYXJnZXQgPSB7IHg6IDQwMCwgeTogMzAwIH07XG4gIHByaXZhdGUgcG9pbnRlckFjdGl2ZSA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTGFiU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdChkYXRhPzogeyBidXM/OiBFdmVudEVtaXR0ZXIgfSk6IHZvaWQge1xuICAgIGlmIChkYXRhPy5idXMpIHtcbiAgICAgIHRoaXMuZXZlbnRzQnVzID0gZGF0YS5idXM7XG4gICAgfVxuICAgIHRoaXMuc2VsZWN0ZWRUdWJlID0gbnVsbDtcbiAgICB0aGlzLmlzQW5pbWF0aW5nUXVpY2tNaXggPSBmYWxzZTtcbiAgICB0aGlzLnBvaW50ZXJBY3RpdmUgPSBmYWxzZTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsYWJfYmVuY2gnLCAnYXNzZXRzL2JhY2tncm91bmRzL2xhYl9iZW5jaC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Rlc3RfdHViZV92aWFsJywgJ2Fzc2V0cy9zcHJpdGVzL3Rlc3RfdHViZV92aWFsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWljcm9waXBldHRlJywgJ2Fzc2V0cy9zcHJpdGVzL21pY3JvcGlwZXR0ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Nwb3RfcGxhdGVfd2VsbCcsICdhc3NldHMvc3ByaXRlcy9zcG90X3BsYXRlX3dlbGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcmVjaXBpdGF0ZV9jbG91ZCcsICdhc3NldHMvc3ByaXRlcy9wcmVjaXBpdGF0ZV9jbG91ZC5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBHZW5lcmF0ZSBjcmlzcCByZXVzYWJsZSBwYXJ0aWNsZSBkb3QgdGV4dHVyZSBvbmNlXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3BhcmtfZG90JykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDgsIDgsIDcpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3NwYXJrX2RvdCcsIDE2LCAxNik7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGxhYiBiZW5jaFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsYWJfYmVuY2gnKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmJlbmNoR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIHRoaXMucmFja0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLnBsYXRlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgdGhpcy5jcmVhdGVUdWJlVmlzdWFscygpO1xuICAgIHRoaXMuY3JlYXRlV2VsbFZpc3VhbHMoKTtcbiAgICB0aGlzLmNyZWF0ZVBpcGV0dGVWaXN1YWwoKTtcblxuICAgIC8vIFNvZnQgc2NyZWVuIGZsYXNoIG92ZXJsYXkgZm9yIHB1bmNoeSByZWFjdGlvbiAvIHNvbHZlIGZlZWRiYWNrXG4gICAgdGhpcy5mbGFzaE92ZXJsYXkgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCB0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCwgMHgzOGJkZjgsIDApXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoNTApO1xuXG4gICAgLy8gVHJhY2sgcG9pbnRlciBmb3Igc21vb3RoIG1pY3JvcGlwZXR0ZSBtb3ZlbWVudFxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNQbGF5aW5nIHx8IHRoaXMuaXNBbmltYXRpbmdRdWlja01peCkgcmV0dXJuO1xuICAgICAgaWYgKHBvaW50ZXIueCA8IHRoaXMuYmVuY2hSZWN0LnggKyB0aGlzLmJlbmNoUmVjdC53ICsgMTApIHtcbiAgICAgICAgdGhpcy5wb2ludGVyQWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5wb2ludGVyVGFyZ2V0LnggPSBwb2ludGVyLng7XG4gICAgICAgIHRoaXMucG9pbnRlclRhcmdldC55ID0gcG9pbnRlci55O1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIDEtNiBvciBBLUYgdG8gc2VsZWN0IHR1YmVzXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24nLCAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc1BsYXlpbmcgfHwgdGhpcy5pc0FuaW1hdGluZ1F1aWNrTWl4KSByZXR1cm47XG4gICAgICBjb25zdCBrZXkgPSBldi5rZXkudG9VcHBlckNhc2UoKTtcbiAgICAgIGNvbnN0IGlkeCA9XG4gICAgICAgIGtleSA+PSAnMScgJiYga2V5IDw9ICc2J1xuICAgICAgICAgID8gTnVtYmVyKGtleSkgLSAxXG4gICAgICAgICAgOiBUVUJFX0xBQkVMUy5pbmRleE9mKGtleSBhcyAodHlwZW9mIFRVQkVfTEFCRUxTKVtudW1iZXJdKTtcbiAgICAgIGlmIChpZHggPj0gMCAmJiBpZHggPCA2KSB7XG4gICAgICAgIHRoaXMuaGFuZGxlVHViZUNsaWNrKGlkeCk7XG4gICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ0VTQ0FQRScpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RUdWJlKG51bGwpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gSW5pdGlhbCByZXNwb25zaXZlIGxheW91dCArIGxpc3RlbmVyXG4gICAgdGhpcy5sYXlvdXRCZW5jaCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5ldmVudHNCdXM/LmVtaXQoJ3NjZW5lOnJlYWR5Jyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zY2VuZSB8fCAhdGhpcy5iZ0ltYWdlKSByZXR1cm47XG4gICAgdGhpcy5sYXlvdXRCZW5jaChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVHViZVZpc3VhbHMoKTogdm9pZCB7XG4gICAgdGhpcy50dWJlVmlzdWFscyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTApO1xuXG4gICAgICBjb25zdCBnbG93UmluZyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCAzOCwgMHgzOGJkZjgsIDApLnNldFN0cm9rZVN0eWxlKDMsIDB4MzhiZGY4LCAwKTtcbiAgICAgIGNvbnN0IHZpYWxTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndGVzdF90dWJlX3ZpYWwnKS5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgbGV0dGVyQmcgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKDAsIDAsIDE0LCAweDBmMTcyYSwgMC44OClcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHg5NGEzYjgsIDAuOSk7XG4gICAgICBjb25zdCBsZXR0ZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgVFVCRV9MQUJFTFNbaV0sIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgcGlwczogUGhhc2VyLkdhbWVPYmplY3RzLkFyY1tdID0gW107XG4gICAgICBmb3IgKGxldCBwID0gMDsgcCA8IDU7IHArKykge1xuICAgICAgICBjb25zdCBwaXAgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMy4yLCAweDM4YmRmOCwgMSk7XG4gICAgICAgIHBpcHMucHVzaChwaXApO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBhc3NpZ25lZFRhZyA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNlMGYyZmUnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwZTc0OTAnLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUoMCwgMCwgNzQsIDg4KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmhhbmRsZVR1YmVDbGljayhpKSk7XG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuaXNQbGF5aW5nKSB7XG4gICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgIHRhcmdldHM6IHZpYWxTcHJpdGUsXG4gICAgICAgICAgICBzY2FsZTogKHRoaXMudmlhbFNpemUgLyAyNTYpICogMS4wNyxcbiAgICAgICAgICAgIGR1cmF0aW9uOiA5MCxcbiAgICAgICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogdmlhbFNwcml0ZSxcbiAgICAgICAgICBzY2FsZTogdGhpcy52aWFsU2l6ZSAvIDI1NixcbiAgICAgICAgICBkdXJhdGlvbjogMTAwLFxuICAgICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH0pO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtnbG93UmluZywgdmlhbFNwcml0ZSwgbGV0dGVyQmcsIGxldHRlclRleHQsIC4uLnBpcHMsIGFzc2lnbmVkVGFnLCBoaXRab25lXSk7XG5cbiAgICAgIHRoaXMudHViZVZpc3VhbHMucHVzaCh7XG4gICAgICAgIGluZGV4OiBpLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGdsb3dSaW5nLFxuICAgICAgICB2aWFsU3ByaXRlLFxuICAgICAgICBsZXR0ZXJCZyxcbiAgICAgICAgbGV0dGVyVGV4dCxcbiAgICAgICAgcGlwcyxcbiAgICAgICAgYXNzaWduZWRUYWcsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVdlbGxWaXN1YWxzKCk6IHZvaWQge1xuICAgIHRoaXMud2VsbFZpc3VhbHMuY2xlYXIoKTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IDY7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IHIgKyAxOyBjIDwgNjsgYysrKSB7XG4gICAgICAgIGNvbnN0IGtleSA9IGAke3J9LSR7Y31gO1xuICAgICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoOCk7XG5cbiAgICAgICAgY29uc3Qgd2VsbFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKDAsIDAsICdzcG90X3BsYXRlX3dlbGwnKVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAgIC5zZXRUaW50KDB4NjQ4OGE2KVxuICAgICAgICAgIC5zZXRBbHBoYSgwLjYyKTtcblxuICAgICAgICBjb25zdCByaW1IaWdobGlnaHQgPSB0aGlzLmFkZFxuICAgICAgICAgIC5jaXJjbGUoMCwgMCwgMjQsIDB4MzhiZGY4LCAwKVxuICAgICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLjUsIDB4MzhiZGY4LCAwKTtcblxuICAgICAgICBjb25zdCBsaXF1aWREaXNjID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDE1LCAweDM4YmRmOCwgMCk7XG5cbiAgICAgICAgY29uc3QgY2xvdWRTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAgIC5pbWFnZSgwLCAwLCAncHJlY2lwaXRhdGVfY2xvdWQnKVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAgIC5zZXRBbHBoYSgwKVxuICAgICAgICAgIC5zZXRTY2FsZSgwLjAxKTtcblxuICAgICAgICBjb25zdCBiYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KDAsIDAsIGAke1RVQkVfTEFCRUxTW3JdfSR7VFVCRV9MQUJFTFNbY119YCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgICAgICAgc3Ryb2tlOiAnIzBiMTMxZScsXG4gICAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAgICAgLnpvbmUoMCwgMCwgNTIsIDUyKVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmhhbmRsZVdlbGxDbGljayhyLCBjKSk7XG4gICAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICAgIGlmICh0aGlzLmlzUGxheWluZykge1xuICAgICAgICAgICAgcmltSGlnaGxpZ2h0LnNldFN0cm9rZVN0eWxlKDIuNSwgMHgzOGJkZjgsIDAuODUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5yZWZyZXNoV2VsbFZpc3VhbChyLCBjKTtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgY29udGFpbmVyLmFkZChbd2VsbFNwcml0ZSwgcmltSGlnaGxpZ2h0LCBsaXF1aWREaXNjLCBjbG91ZFNwcml0ZSwgYmFkZ2VUZXh0LCBoaXRab25lXSk7XG5cbiAgICAgICAgdGhpcy53ZWxsVmlzdWFscy5zZXQoa2V5LCB7XG4gICAgICAgICAgcm93OiByLFxuICAgICAgICAgIGNvbDogYyxcbiAgICAgICAgICB4OiAwLFxuICAgICAgICAgIHk6IDAsXG4gICAgICAgICAgY29udGFpbmVyLFxuICAgICAgICAgIHdlbGxTcHJpdGUsXG4gICAgICAgICAgcmltSGlnaGxpZ2h0LFxuICAgICAgICAgIGxpcXVpZERpc2MsXG4gICAgICAgICAgY2xvdWRTcHJpdGUsXG4gICAgICAgICAgYmFkZ2VUZXh0LFxuICAgICAgICAgIGhpdFpvbmUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGlwZXR0ZVZpc3VhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnBpcGV0dGVDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMzAwLCAyMjApLnNldERlcHRoKDM1KTtcblxuICAgIC8vIFRpcCBpcyBhdCBib3R0b20tbGVmdCBvZiB0aGUgMjU2eDI1NiBzcHJpdGUgKH40JSwgOTYlKVxuICAgIHRoaXMucGlwZXR0ZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ21pY3JvcGlwZXR0ZScpXG4gICAgICAuc2V0T3JpZ2luKDAuMDQsIDAuOTYpXG4gICAgICAuc2V0U2NhbGUoMC40Nik7XG5cbiAgICB0aGlzLnBpcGV0dGVEcm9wQmVhZCA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKDIsIC0yLCA1LCAweDM4YmRmOCwgMClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4ZTBmMmZlLCAwKTtcblxuICAgIHRoaXMucGlwZXR0ZVRhZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgyMiwgLTI0LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzBiMTMxZScsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMzOGJkZjgnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDEgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMucGlwZXR0ZUNvbnRhaW5lci5hZGQoW3RoaXMucGlwZXR0ZVNwcml0ZSwgdGhpcy5waXBldHRlRHJvcEJlYWQsIHRoaXMucGlwZXR0ZVRhZ10pO1xuICB9XG5cbiAgcHVibGljIGxheW91dEJlbmNoKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQ292ZXItc2NhbGUgYmFja2dyb3VuZFxuICAgIGlmICh0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIDIwNDgsIGhlaWdodCAvIDEwMjQpO1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZmxhc2hPdmVybGF5KSB7XG4gICAgICB0aGlzLmZsYXNoT3ZlcmxheS5zZXRTaXplKHdpZHRoLCBoZWlnaHQpO1xuICAgIH1cblxuICAgIGNvbnN0IGRvY2tXaWR0aCA9IHdpZHRoIDw9IDk2MCA/IDI5NiA6IDM2ODtcbiAgICBjb25zdCB0b3BNYXJnaW4gPSB3aWR0aCA8PSA5NjAgPyA0OCA6IDYyO1xuICAgIGNvbnN0IGJvdHRvbU1hcmdpbiA9IHdpZHRoIDw9IDk2MCA/IDQ0IDogNjI7XG4gICAgY29uc3QgbGVmdE1hcmdpbiA9IHdpZHRoIDw9IDk2MCA/IDEyIDogMjA7XG4gICAgY29uc3QgcmlnaHRNYXJnaW4gPSBkb2NrV2lkdGggKyAxNDtcblxuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDI2MCwgd2lkdGggLSBsZWZ0TWFyZ2luIC0gcmlnaHRNYXJnaW4pO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDIyMCwgaGVpZ2h0IC0gdG9wTWFyZ2luIC0gYm90dG9tTWFyZ2luKTtcblxuICAgIHRoaXMuYmVuY2hSZWN0ID0geyB4OiBsZWZ0TWFyZ2luLCB5OiB0b3BNYXJnaW4sIHc6IGF2YWlsVywgaDogYXZhaWxIIH07XG5cbiAgICAvLyBTcGxpdCB2ZXJ0aWNhbCBzcGFjZTogVG9wIH4yNCUgZm9yIFRlc3QgVHViZSBSYWNrLCBCb3R0b20gfjc0JSBmb3IgNng2IFNwb3QgUGxhdGVcbiAgICBjb25zdCByYWNrSCA9IE1hdGgubWF4KDcyLCBNYXRoLm1pbigxMTQsIGF2YWlsSCAqIDAuMjQpKTtcbiAgICBjb25zdCByYWNrQ2VudGVyWSA9IHRvcE1hcmdpbiArIHJhY2tIICogMC40ODtcbiAgICBjb25zdCByYWNrVyA9IE1hdGgubWluKGF2YWlsVyAtIDEyLCA2MjApO1xuICAgIGNvbnN0IHJhY2tMZWZ0ID0gbGVmdE1hcmdpbiArIChhdmFpbFcgLSByYWNrVykgLyAyO1xuXG4gICAgdGhpcy52aWFsU2l6ZSA9IE1hdGgubWF4KDQwLCBNYXRoLm1pbig2OCwgTWF0aC5taW4ocmFja1cgLyA2LjgsIHJhY2tIICogMC42OCkpKTtcblxuICAgIC8vIERyYXcgc2xlZWsgYnJ1c2hlZC1hbHVtaW51bSB0ZXN0IHR1YmUgcmFja1xuICAgIHRoaXMucmFja0JnLmNsZWFyKCk7XG4gICAgdGhpcy5yYWNrQmcuZmlsbFN0eWxlKDB4MTMyMDJlLCAwLjg2KTtcbiAgICB0aGlzLnJhY2tCZy5maWxsUm91bmRlZFJlY3QocmFja0xlZnQsIHJhY2tDZW50ZXJZIC0gcmFja0ggKiAwLjQ0LCByYWNrVywgcmFja0ggKiAwLjkyLCAxMCk7XG4gICAgdGhpcy5yYWNrQmcubGluZVN0eWxlKDEuNSwgMHg2NDc0OGIsIDAuNSk7XG4gICAgdGhpcy5yYWNrQmcuc3Ryb2tlUm91bmRlZFJlY3QocmFja0xlZnQsIHJhY2tDZW50ZXJZIC0gcmFja0ggKiAwLjQ0LCByYWNrVywgcmFja0ggKiAwLjkyLCAxMCk7XG5cbiAgICAvLyBQb3NpdGlvbiA2IHR1YmVzIGV2ZW5seSBpbnNpZGUgcmFja1xuICAgIHRoaXMudHViZVBvc2l0aW9ucyA9IFtdO1xuICAgIGNvbnN0IHR1YmVTcGFjaW5nID0gcmFja1cgLyA2O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICBjb25zdCB0eCA9IHJhY2tMZWZ0ICsgdHViZVNwYWNpbmcgKiAoaSArIDAuNSk7XG4gICAgICBjb25zdCB0eSA9IHJhY2tDZW50ZXJZIC0gNDtcbiAgICAgIHRoaXMudHViZVBvc2l0aW9ucy5wdXNoKHsgeDogdHgsIHk6IHR5IH0pO1xuXG4gICAgICBjb25zdCB0diA9IHRoaXMudHViZVZpc3VhbHNbaV07XG4gICAgICBpZiAoIXR2KSBjb250aW51ZTtcbiAgICAgIHR2LmNvbnRhaW5lci5zZXRQb3NpdGlvbih0eCwgdHkpO1xuICAgICAgdHYudmlhbFNwcml0ZS5zZXRTY2FsZSh0aGlzLnZpYWxTaXplIC8gMjU2KTtcbiAgICAgIHR2Lmdsb3dSaW5nLnNldFJhZGl1cyh0aGlzLnZpYWxTaXplICogMC41NCk7XG4gICAgICB0di5sZXR0ZXJCZy5zZXRSYWRpdXMoTWF0aC5tYXgoMTAsIHRoaXMudmlhbFNpemUgKiAwLjIyKSk7XG4gICAgICB0di5sZXR0ZXJUZXh0LnNldEZvbnRTaXplKGAke01hdGgubWF4KDExLCBNYXRoLnJvdW5kKHRoaXMudmlhbFNpemUgKiAwLjI0KSl9cHhgKTtcblxuICAgICAgY29uc3QgcGlwWSA9IHRoaXMudmlhbFNpemUgKiAwLjU2ICsgNDtcbiAgICAgIGNvbnN0IHBpcEdhcCA9IE1hdGgubWF4KDcsIHRoaXMudmlhbFNpemUgKiAwLjE0KTtcbiAgICAgIHR2LnBpcHMuZm9yRWFjaCgocGlwLCBpZHgpID0+IHtcbiAgICAgICAgcGlwLnNldFBvc2l0aW9uKChpZHggLSAyKSAqIHBpcEdhcCwgcGlwWSk7XG4gICAgICAgIHBpcC5zZXRSYWRpdXMoTWF0aC5tYXgoMi4zLCB0aGlzLnZpYWxTaXplICogMC4wNDgpKTtcbiAgICAgIH0pO1xuXG4gICAgICB0di5hc3NpZ25lZFRhZy5zZXRQb3NpdGlvbigwLCAtdGhpcy52aWFsU2l6ZSAqIDAuNTYgLSA0KTtcbiAgICAgIHR2LmFzc2lnbmVkVGFnLnNldEZvbnRTaXplKGAke3dpZHRoIDw9IDk2MCA/IDkgOiAxMX1weGApO1xuICAgICAgdHYuaGl0Wm9uZS5zZXRTaXplKHR1YmVTcGFjaW5nICogMC45MiwgcmFja0ggKiAwLjkpO1xuICAgIH1cblxuICAgIC8vIENvbXB1dGUgNng2IEdsYXNzIFNwb3QgUGxhdGUgYmVsb3cgcmFja1xuICAgIGNvbnN0IHBsYXRlVG9wID0gdG9wTWFyZ2luICsgcmFja0ggKyAod2lkdGggPD0gOTYwID8gNiA6IDEyKTtcbiAgICBjb25zdCBwbGF0ZUF2YWlsSCA9IE1hdGgubWF4KDE2MCwgdG9wTWFyZ2luICsgYXZhaWxIIC0gcGxhdGVUb3ApO1xuICAgIGNvbnN0IHBsYXRlQXZhaWxXID0gYXZhaWxXIC0gMTI7XG5cbiAgICBjb25zdCBncmlkQ29scyA9IDYuNzU7IC8vIDYgd2VsbHMgKyBoZWFkZXIgY29sdW1uXG4gICAgY29uc3QgZ3JpZFJvd3MgPSA2LjY1OyAvLyA2IHdlbGxzICsgaGVhZGVyIHJvd1xuICAgIHRoaXMud2VsbENlbGxTaXplID0gTWF0aC5tYXgoXG4gICAgICAyOCxcbiAgICAgIE1hdGgubWluKDcyLCBNYXRoLmZsb29yKE1hdGgubWluKHBsYXRlQXZhaWxXIC8gZ3JpZENvbHMsIHBsYXRlQXZhaWxIIC8gZ3JpZFJvd3MpKSlcbiAgICApO1xuXG4gICAgY29uc3QgaGVhZGVyT2Zmc2V0ID0gdGhpcy53ZWxsQ2VsbFNpemUgKiAwLjYyO1xuICAgIGNvbnN0IHBsYXRlVyA9IGhlYWRlck9mZnNldCArIHRoaXMud2VsbENlbGxTaXplICogNiArIDE4O1xuICAgIGNvbnN0IHBsYXRlSCA9IGhlYWRlck9mZnNldCArIHRoaXMud2VsbENlbGxTaXplICogNiArIDE0O1xuICAgIGNvbnN0IHBsYXRlTGVmdCA9IGxlZnRNYXJnaW4gKyAoYXZhaWxXIC0gcGxhdGVXKSAvIDI7XG4gICAgY29uc3QgcGxhdGVTdGFydFkgPSBwbGF0ZVRvcCArIChwbGF0ZUF2YWlsSCAtIHBsYXRlSCkgLyAyO1xuXG4gICAgLy8gQ2xlYXIgb2xkIGhlYWRlcnMgJiBtaXJyb3Igem9uZXNcbiAgICB0aGlzLmhlYWRlclRleHRzLmZvckVhY2goKHQpID0+IHQuZGVzdHJveSgpKTtcbiAgICB0aGlzLmhlYWRlclRleHRzID0gW107XG4gICAgdGhpcy5taXJyb3Jab25lcy5mb3JFYWNoKCh6KSA9PiB6LmRlc3Ryb3koKSk7XG4gICAgdGhpcy5taXJyb3Jab25lcyA9IFtdO1xuXG4gICAgLy8gRHJhdyB0cmFuc2x1Y2VudCBib3Jvc2lsaWNhdGUgZ2xhc3MgcGxhdGUgc2xhYlxuICAgIHRoaXMucGxhdGVCZy5jbGVhcigpO1xuICAgIHRoaXMucGxhdGVCZy5maWxsU3R5bGUoMHgxMDFjMjgsIDAuODQpO1xuICAgIHRoaXMucGxhdGVCZy5maWxsUm91bmRlZFJlY3QocGxhdGVMZWZ0LCBwbGF0ZVN0YXJ0WSwgcGxhdGVXLCBwbGF0ZUgsIDEyKTtcbiAgICB0aGlzLnBsYXRlQmcubGluZVN0eWxlKDIsIDB4N2RkM2ZjLCAwLjMyKTtcbiAgICB0aGlzLnBsYXRlQmcuc3Ryb2tlUm91bmRlZFJlY3QocGxhdGVMZWZ0LCBwbGF0ZVN0YXJ0WSwgcGxhdGVXLCBwbGF0ZUgsIDEyKTtcblxuICAgIGNvbnN0IGdyaWRPcmlnaW5YID0gcGxhdGVMZWZ0ICsgaGVhZGVyT2Zmc2V0ICsgODtcbiAgICBjb25zdCBncmlkT3JpZ2luWSA9IHBsYXRlU3RhcnRZICsgaGVhZGVyT2Zmc2V0ICsgNjtcblxuICAgIC8vIERyYXcgZXRjaGVkIHJvdyAmIGNvbHVtbiBoZWFkZXJzIEFcdTIwMTNGXG4gICAgY29uc3QgaGVhZGVyRm9udFNpemUgPSBgJHtNYXRoLm1heCgxMSwgTWF0aC5yb3VuZCh0aGlzLndlbGxDZWxsU2l6ZSAqIDAuMjgpKX1weGA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGN4ID0gZ3JpZE9yaWdpblggKyAoaSArIDAuNSkgKiB0aGlzLndlbGxDZWxsU2l6ZTtcbiAgICAgIGNvbnN0IGN5ID0gZ3JpZE9yaWdpblkgKyAoaSArIDAuNSkgKiB0aGlzLndlbGxDZWxsU2l6ZTtcblxuICAgICAgY29uc3QgY29sSGRyID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIHBsYXRlU3RhcnRZICsgaGVhZGVyT2Zmc2V0ICogMC41NiwgVFVCRV9MQUJFTFNbaV0sIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogaGVhZGVyRm9udFNpemUsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjN2RkM2ZjJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCg2KTtcblxuICAgICAgY29uc3Qgcm93SGRyID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQocGxhdGVMZWZ0ICsgaGVhZGVyT2Zmc2V0ICogMC41NiwgY3ksIFRVQkVfTEFCRUxTW2ldLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGhlYWRlckZvbnRTaXplLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoNik7XG5cbiAgICAgIHRoaXMuaGVhZGVyVGV4dHMucHVzaChjb2xIZHIsIHJvd0hkcik7XG5cbiAgICAgIC8vIFN1YnRsZSBkaWFnb25hbCAmIGxvd2VyLXRyaWFuZ2xlIGV0Y2hlZCBjZWxsc1xuICAgICAgZm9yIChsZXQgaiA9IDA7IGogPCA2OyBqKyspIHtcbiAgICAgICAgY29uc3QgY2VsbFggPSBncmlkT3JpZ2luWCArIChqICsgMC41KSAqIHRoaXMud2VsbENlbGxTaXplO1xuICAgICAgICBjb25zdCBjZWxsWSA9IGdyaWRPcmlnaW5ZICsgKGkgKyAwLjUpICogdGhpcy53ZWxsQ2VsbFNpemU7XG4gICAgICAgIGlmIChpID09PSBqKSB7XG4gICAgICAgICAgdGhpcy5wbGF0ZUJnLmZpbGxTdHlsZSgweDFlMjkzYiwgMC41NSk7XG4gICAgICAgICAgdGhpcy5wbGF0ZUJnLmZpbGxDaXJjbGUoY2VsbFgsIGNlbGxZLCB0aGlzLndlbGxDZWxsU2l6ZSAqIDAuMTYpO1xuICAgICAgICB9IGVsc2UgaWYgKGkgPiBqKSB7XG4gICAgICAgICAgLy8gU3VidGxlIGZyb3N0ZWQgbWlycm9yIGluZGljYXRvciBcdTIwMTQgY2xpY2tpbmcgZm9yd2FyZHMgdG8gY2Fub25pY2FsIChqLCBpKVxuICAgICAgICAgIHRoaXMucGxhdGVCZy5saW5lU3R5bGUoMSwgMHg0NzU1NjksIDAuMyk7XG4gICAgICAgICAgdGhpcy5wbGF0ZUJnLnN0cm9rZUNpcmNsZShjZWxsWCwgY2VsbFksIHRoaXMud2VsbENlbGxTaXplICogMC4yNCk7XG4gICAgICAgICAgY29uc3QgbVpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAgICAgLnpvbmUoY2VsbFgsIGNlbGxZLCB0aGlzLndlbGxDZWxsU2l6ZSAqIDAuODUsIHRoaXMud2VsbENlbGxTaXplICogMC44NSlcbiAgICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAgICAgLnNldERlcHRoKDcpXG4gICAgICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgICAgIGNvbnN0IGNhbm9uUiA9IGo7XG4gICAgICAgICAgY29uc3QgY2Fub25DID0gaTtcbiAgICAgICAgICBtWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmhhbmRsZVdlbGxDbGljayhjYW5vblIsIGNhbm9uQykpO1xuICAgICAgICAgIHRoaXMubWlycm9yWm9uZXMucHVzaChtWm9uZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQb3NpdGlvbiB0aGUgMTUgYWN0aXZlIHVwcGVyLXRyaWFuZ2xlIHdlbGxzXG4gICAgY29uc3Qgd2VsbFNwcml0ZVNjYWxlID0gKHRoaXMud2VsbENlbGxTaXplICogMC45KSAvIDI1NjtcbiAgICBjb25zdCBiYWRnZUZvbnRTaXplID0gYCR7TWF0aC5tYXgoOSwgTWF0aC5yb3VuZCh0aGlzLndlbGxDZWxsU2l6ZSAqIDAuMjIpKX1weGA7XG5cbiAgICB0aGlzLndlbGxWaXN1YWxzLmZvckVhY2goKHd2KSA9PiB7XG4gICAgICBjb25zdCB3eCA9IGdyaWRPcmlnaW5YICsgKHd2LmNvbCArIDAuNSkgKiB0aGlzLndlbGxDZWxsU2l6ZTtcbiAgICAgIGNvbnN0IHd5ID0gZ3JpZE9yaWdpblkgKyAod3Yucm93ICsgMC41KSAqIHRoaXMud2VsbENlbGxTaXplO1xuICAgICAgd3YueCA9IHd4O1xuICAgICAgd3YueSA9IHd5O1xuICAgICAgd3YuY29udGFpbmVyLnNldFBvc2l0aW9uKHd4LCB3eSk7XG4gICAgICB3di53ZWxsU3ByaXRlLnNldFNjYWxlKHdlbGxTcHJpdGVTY2FsZSk7XG4gICAgICB3di5yaW1IaWdobGlnaHQuc2V0UmFkaXVzKHRoaXMud2VsbENlbGxTaXplICogMC40Myk7XG4gICAgICB3di5saXF1aWREaXNjLnNldFJhZGl1cyh0aGlzLndlbGxDZWxsU2l6ZSAqIDAuMjcpO1xuICAgICAgd3YuYmFkZ2VUZXh0LnNldEZvbnRTaXplKGJhZGdlRm9udFNpemUpO1xuICAgICAgd3YuaGl0Wm9uZS5zZXRTaXplKHRoaXMud2VsbENlbGxTaXplICogMC45MiwgdGhpcy53ZWxsQ2VsbFNpemUgKiAwLjkyKTtcblxuICAgICAgLy8gS2VlcCBhY3RpdmUgcHJlY2lwaXRhdGUgY2xvdWQgc2NhbGVkIHByb3Blcmx5IG9uIHJlc2l6ZVxuICAgICAgY29uc3Qgc3RhdGUgPSB0aGlzLndlbGxzLmdldChgJHt3di5yb3d9LSR7d3YuY29sfWApO1xuICAgICAgaWYgKHN0YXRlPy5yZXN1bHQ/Lmhhc1ByZWNpcGl0YXRlKSB7XG4gICAgICAgIHd2LmNsb3VkU3ByaXRlLnNldFNjYWxlKCh0aGlzLndlbGxDZWxsU2l6ZSAqIDAuNjYpIC8gMjU2KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFNjYWxlIHBpcGV0dGUgcHJvcG9ydGlvbmFsbHlcbiAgICBpZiAodGhpcy5waXBldHRlU3ByaXRlKSB7XG4gICAgICBjb25zdCBwaXBTY2FsZSA9IE1hdGgubWF4KDAuMjgsIE1hdGgubWluKDAuNDYsIHRoaXMud2VsbENlbGxTaXplIC8gMTI4KSk7XG4gICAgICB0aGlzLnBpcGV0dGVTcHJpdGUuc2V0U2NhbGUocGlwU2NhbGUpO1xuICAgICAgaWYgKCF0aGlzLnBvaW50ZXJBY3RpdmUpIHtcbiAgICAgICAgdGhpcy5wb2ludGVyVGFyZ2V0LnggPSBwbGF0ZUxlZnQgKyBwbGF0ZVcgKiAwLjgyO1xuICAgICAgICB0aGlzLnBvaW50ZXJUYXJnZXQueSA9IHBsYXRlU3RhcnRZICsgcGxhdGVIICogMC43ODtcbiAgICAgICAgdGhpcy5waXBldHRlQ29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMucG9pbnRlclRhcmdldC54LCB0aGlzLnBvaW50ZXJUYXJnZXQueSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3Q2FzZSh0dWJlczogVHViZVN0YXRlW10pOiB2b2lkIHtcbiAgICB0aGlzLnR1YmVzID0gdHViZXM7XG4gICAgdGhpcy53ZWxscy5jbGVhcigpO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgNjsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gciArIDE7IGMgPCA2OyBjKyspIHtcbiAgICAgICAgdGhpcy53ZWxscy5zZXQoYCR7cn0tJHtjfWAsIHsgcm93OiByLCBjb2w6IGMsIGRyb3BzOiBbXSwgcmVzdWx0OiBudWxsIH0pO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmFzc2lnbm1lbnRzID0gW251bGwsIG51bGwsIG51bGwsIG51bGwsIG51bGwsIG51bGxdO1xuICAgIHRoaXMuc2VsZWN0ZWRUdWJlID0gbnVsbDtcbiAgICB0aGlzLmlzUGxheWluZyA9IHRydWU7XG4gICAgdGhpcy5pc0FuaW1hdGluZ1F1aWNrTWl4ID0gZmFsc2U7XG5cbiAgICB0aGlzLnJlZnJlc2hBbGxWaXN1YWxzKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGxheWluZyhhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmlzUGxheWluZyA9IGFjdGl2ZTtcbiAgICBpZiAoIWFjdGl2ZSkge1xuICAgICAgdGhpcy5zZWxlY3RUdWJlKG51bGwpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVBc3NpZ25tZW50cyhhc3NpZ25tZW50czogKHN0cmluZyB8IG51bGwpW10pOiB2b2lkIHtcbiAgICB0aGlzLmFzc2lnbm1lbnRzID0gYXNzaWdubWVudHMuc2xpY2UoKTtcbiAgICB0aGlzLnJlZnJlc2hUdWJlVmlzdWFscygpO1xuICB9XG5cbiAgcHVibGljIHJlc3RvY2tBbGxWaWFscygpOiB2b2lkIHtcbiAgICB0aGlzLnR1YmVzLmZvckVhY2goKHQpID0+IHtcbiAgICAgIHQuZHJvcHNSZW1haW5pbmcgPSB0Lm1heERyb3BzO1xuICAgIH0pO1xuICAgIHRoaXMucmVmcmVzaFR1YmVWaXN1YWxzKCk7XG4gICAgdGhpcy50cmlnZ2VyRmxhc2goMHgzOGJkZjgsIDAuMTYpO1xuICB9XG5cbiAgcHVibGljIHdhc2hQbGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLndlbGxzLmZvckVhY2goKHcpID0+IHtcbiAgICAgIHcuZHJvcHMgPSBbXTtcbiAgICAgIHcucmVzdWx0ID0gbnVsbDtcbiAgICB9KTtcbiAgICB0aGlzLndlbGxWaXN1YWxzLmZvckVhY2goKHd2KSA9PiB7XG4gICAgICBpZiAod3YuY2xvdWRUd2Vlbikge1xuICAgICAgICB3di5jbG91ZFR3ZWVuLnN0b3AoKTtcbiAgICAgICAgd3YuY2xvdWRUd2VlbiA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIHd2LmNsb3VkU3ByaXRlLnNldEFscGhhKDApLnNldFNjYWxlKDAuMDEpO1xuICAgIH0pO1xuICAgIHRoaXMucmVmcmVzaEFsbFZpc3VhbHMoKTtcbiAgICB0aGlzLnRyaWdnZXJGbGFzaCgweDdkZDNmYywgMC4xMik7XG4gIH1cblxuICBwdWJsaWMgZ2V0UGlwZXR0ZVBvc2l0aW9uKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IE1hdGgucm91bmQodGhpcy5waXBldHRlQ29udGFpbmVyPy54ID8/IDApLFxuICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnBpcGV0dGVDb250YWluZXI/LnkgPz8gMCksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTZWxlY3RlZFR1YmUoKTogbnVtYmVyIHwgbnVsbCB7XG4gICAgcmV0dXJuIHRoaXMuc2VsZWN0ZWRUdWJlO1xuICB9XG5cbiAgcHVibGljIGdldFdlbGxSZXN1bHRzKCk6IFdlbGxTdGF0ZVtdIHtcbiAgICByZXR1cm4gQXJyYXkuZnJvbSh0aGlzLndlbGxzLnZhbHVlcygpKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0VHViZShpbmRleDogbnVtYmVyIHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRUdWJlID0gaW5kZXg7XG4gICAgdGhpcy5yZWZyZXNoVHViZVZpc3VhbHMoKTtcblxuICAgIGlmIChpbmRleCAhPT0gbnVsbCAmJiB0aGlzLnR1YmVzW2luZGV4XSkge1xuICAgICAgdGhpcy5waXBldHRlRHJvcEJlYWQuc2V0RmlsbFN0eWxlKDB4MzhiZGY4LCAwLjk1KS5zZXRTdHJva2VTdHlsZSgxLjUsIDB4ZTBmMmZlLCAwLjk1KTtcbiAgICAgIHRoaXMucGlwZXR0ZVRhZy5zZXRUZXh0KFRVQkVfTEFCRUxTW2luZGV4XSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5waXBldHRlRHJvcEJlYWQuc2V0RmlsbFN0eWxlKDB4MzhiZGY4LCAwKS5zZXRTdHJva2VTdHlsZSgxLjUsIDB4ZTBmMmZlLCAwKTtcbiAgICAgIHRoaXMucGlwZXR0ZVRhZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gICAgdGhpcy5ldmVudHNCdXM/LmVtaXQoJ3R1YmU6c2VsZWN0ZWQnLCBpbmRleCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVR1YmVDbGljayhpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmlzUGxheWluZyB8fCB0aGlzLmlzQW5pbWF0aW5nUXVpY2tNaXgpIHJldHVybjtcbiAgICBjb25zdCB0dWJlID0gdGhpcy50dWJlc1tpbmRleF07XG4gICAgaWYgKCF0dWJlKSByZXR1cm47XG5cbiAgICBpZiAodHViZS5kcm9wc1JlbWFpbmluZyA8PSAwKSB7XG4gICAgICB0aGlzLmV2ZW50c0J1cz8uZW1pdCgndmlhbDplbXB0eScsIGluZGV4KTtcbiAgICAgIHRoaXMudHJpZ2dlckZsYXNoKDB4ZmI3MTg1LCAwLjE0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBNb3ZlIHBpcGV0dGUgc21vb3RobHkgdG8gdmlhbCBhbmQgYW5pbWF0ZSBkcmF3XG4gICAgY29uc3QgcG9zID0gdGhpcy50dWJlUG9zaXRpb25zW2luZGV4XTtcbiAgICBpZiAocG9zKSB7XG4gICAgICB0aGlzLnBvaW50ZXJUYXJnZXQueCA9IHBvcy54O1xuICAgICAgdGhpcy5wb2ludGVyVGFyZ2V0LnkgPSBwb3MueTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMucGlwZXR0ZUNvbnRhaW5lcixcbiAgICAgICAgeDogcG9zLngsXG4gICAgICAgIHk6IHBvcy55LFxuICAgICAgICBkdXJhdGlvbjogMTEwLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNlbGVjdGVkVHViZSA9PT0gaW5kZXgpIHtcbiAgICAgIHRoaXMuc2VsZWN0VHViZShudWxsKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnNlbGVjdFR1YmUoaW5kZXgpO1xuICAgIHRoaXMuZXZlbnRzQnVzPy5lbWl0KCdzZng6cGxheScsICdkcmF3Jyk7XG5cbiAgICAvLyBTdWJ0bGUgdmlhbCBwdWxzZVxuICAgIGNvbnN0IHR2ID0gdGhpcy50dWJlVmlzdWFsc1tpbmRleF07XG4gICAgaWYgKHR2KSB7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0di52aWFsU3ByaXRlLFxuICAgICAgICBzY2FsZTogKHRoaXMudmlhbFNpemUgLyAyNTYpICogMS4xMixcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgZHVyYXRpb246IDExMCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVdlbGxDbGljayhyOiBudW1iZXIsIGM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5pc1BsYXlpbmcgfHwgdGhpcy5pc0FuaW1hdGluZ1F1aWNrTWl4KSByZXR1cm47XG4gICAgY29uc3Qga2V5ID0gYCR7cn0tJHtjfWA7XG4gICAgY29uc3Qgd2VsbCA9IHRoaXMud2VsbHMuZ2V0KGtleSk7XG4gICAgY29uc3Qgd3YgPSB0aGlzLndlbGxWaXN1YWxzLmdldChrZXkpO1xuICAgIGlmICghd2VsbCB8fCAhd3YpIHJldHVybjtcblxuICAgIC8vIElmIHdlbGwgYWxyZWFkeSByZWFjdGVkLCByZS1hbm5vdW5jZSBpdHMgb2JzZXJ2YXRpb24gY2xlYW5seVxuICAgIGlmICh3ZWxsLnJlc3VsdCkge1xuICAgICAgdGhpcy5ldmVudHNCdXM/LmVtaXQoJ3dlbGw6aW5zcGVjdCcsIHsgcm93OiByLCBjb2w6IGMsIHJlc3VsdDogd2VsbC5yZXN1bHQgfSk7XG4gICAgICB0aGlzLmV2ZW50c0J1cz8uZW1pdCgnc2Z4OnBsYXknLCAnY2xpY2snKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDYXNlIEE6IFBpcGV0dGUgaG9sZHMgb25lIG9mIHRoZSB0d28gdHViZXMgZm9yIHRoaXMgd2VsbCAtPiBkaXNwZW5zZSBzaW5nbGUgZHJvcFxuICAgIGlmICh0aGlzLnNlbGVjdGVkVHViZSAhPT0gbnVsbCAmJiAodGhpcy5zZWxlY3RlZFR1YmUgPT09IHIgfHwgdGhpcy5zZWxlY3RlZFR1YmUgPT09IGMpKSB7XG4gICAgICBpZiAod2VsbC5kcm9wcy5pbmNsdWRlcyh0aGlzLnNlbGVjdGVkVHViZSkpIHtcbiAgICAgICAgLy8gQWxyZWFkeSBoYXMgdGhpcyB0dWJlJ3MgZHJvcDsgaGludCB0byBhZGQgdGhlIHBhcnRuZXJcbiAgICAgICAgY29uc3QgcGFydG5lciA9IHRoaXMuc2VsZWN0ZWRUdWJlID09PSByID8gYyA6IHI7XG4gICAgICAgIHRoaXMuZXZlbnRzQnVzPy5lbWl0KCd3ZWxsOmhpbnQnLCB7XG4gICAgICAgICAgbWVzc2FnZTogYFdlbGwgJHtUVUJFX0xBQkVMU1tyXX0rJHtUVUJFX0xBQkVMU1tjXX0gYWxyZWFkeSBoYXMgVHViZSAke1RVQkVfTEFCRUxTW3RoaXMuc2VsZWN0ZWRUdWJlXX0uIEFkZCBUdWJlICR7VFVCRV9MQUJFTFNbcGFydG5lcl19IWAsXG4gICAgICAgIH0pO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHR1YmUgPSB0aGlzLnR1YmVzW3RoaXMuc2VsZWN0ZWRUdWJlXTtcbiAgICAgIGlmICghdHViZSB8fCB0dWJlLmRyb3BzUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgdGhpcy5ldmVudHNCdXM/LmVtaXQoJ3ZpYWw6ZW1wdHknLCB0aGlzLnNlbGVjdGVkVHViZSk7XG4gICAgICAgIHRoaXMudHJpZ2dlckZsYXNoKDB4ZmI3MTg1LCAwLjE0KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmRpc3BlbnNlRHJvcEludG9XZWxsKHRoaXMuc2VsZWN0ZWRUdWJlLCByLCBjKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDYXNlIEI6IEVtcHR5IHBpcGV0dGUgb3IgaG9sZGluZyBhbm90aGVyIHR1YmUgLT4gU21vb3RoIFF1aWNrLU1peCBmb3IgbWlzc2luZyBkcm9wcyFcbiAgICBjb25zdCBuZWVkZWQ6IG51bWJlcltdID0gW107XG4gICAgaWYgKCF3ZWxsLmRyb3BzLmluY2x1ZGVzKHIpKSBuZWVkZWQucHVzaChyKTtcbiAgICBpZiAoIXdlbGwuZHJvcHMuaW5jbHVkZXMoYykpIG5lZWRlZC5wdXNoKGMpO1xuXG4gICAgZm9yIChjb25zdCB0aWQgb2YgbmVlZGVkKSB7XG4gICAgICBpZiAoIXRoaXMudHViZXNbdGlkXSB8fCB0aGlzLnR1YmVzW3RpZF0uZHJvcHNSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICB0aGlzLmV2ZW50c0J1cz8uZW1pdCgndmlhbDplbXB0eScsIHRpZCk7XG4gICAgICAgIHRoaXMudHJpZ2dlckZsYXNoKDB4ZmI3MTg1LCAwLjE0KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucnVuUXVpY2tNaXhTZXF1ZW5jZShuZWVkZWQsIHIsIGMpO1xuICB9XG5cbiAgcHJpdmF0ZSBydW5RdWlja01peFNlcXVlbmNlKG5lZWRlZFR1YmVzOiBudW1iZXJbXSwgcjogbnVtYmVyLCBjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3diA9IHRoaXMud2VsbFZpc3VhbHMuZ2V0KGAke3J9LSR7Y31gKTtcbiAgICBpZiAoIXd2IHx8IG5lZWRlZFR1YmVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgdGhpcy5pc0FuaW1hdGluZ1F1aWNrTWl4ID0gdHJ1ZTtcbiAgICB0aGlzLnNlbGVjdFR1YmUobnVsbCk7XG5cbiAgICBjb25zdCBzdGVwTmV4dCA9IChzdGVwSWR4OiBudW1iZXIpID0+IHtcbiAgICAgIGlmIChzdGVwSWR4ID49IG5lZWRlZFR1YmVzLmxlbmd0aCB8fCAhdGhpcy5pc1BsYXlpbmcpIHtcbiAgICAgICAgdGhpcy5pc0FuaW1hdGluZ1F1aWNrTWl4ID0gZmFsc2U7XG4gICAgICAgIHRoaXMuc2VsZWN0VHViZShudWxsKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3QgdGlkID0gbmVlZGVkVHViZXNbc3RlcElkeF07XG4gICAgICBjb25zdCB0UG9zID0gdGhpcy50dWJlUG9zaXRpb25zW3RpZF07XG4gICAgICBpZiAoIXRQb3MpIHtcbiAgICAgICAgdGhpcy5pc0FuaW1hdGluZ1F1aWNrTWl4ID0gZmFsc2U7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gR2xpZGUgdG8gdHViZSwgZHJhdywgdGhlbiBnbGlkZSB0byB3ZWxsIGFuZCBkaXNwZW5zZVxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5waXBldHRlQ29udGFpbmVyLFxuICAgICAgICB4OiB0UG9zLngsXG4gICAgICAgIHk6IHRQb3MueSxcbiAgICAgICAgZHVyYXRpb246IDExNSxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICBpZiAoIXRoaXMuaXNQbGF5aW5nKSB7XG4gICAgICAgICAgICB0aGlzLmlzQW5pbWF0aW5nUXVpY2tNaXggPSBmYWxzZTtcbiAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5zZWxlY3RUdWJlKHRpZCk7XG4gICAgICAgICAgdGhpcy5ldmVudHNCdXM/LmVtaXQoJ3NmeDpwbGF5JywgJ2RyYXcnKTtcblxuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiB0aGlzLnBpcGV0dGVDb250YWluZXIsXG4gICAgICAgICAgICB4OiB3di54LFxuICAgICAgICAgICAgeTogd3YueSxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAxMzAsXG4gICAgICAgICAgICBlYXNlOiAnUXVhZC5lYXNlSW5PdXQnLFxuICAgICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgICB0aGlzLnBvaW50ZXJUYXJnZXQueCA9IHd2Lng7XG4gICAgICAgICAgICAgIHRoaXMucG9pbnRlclRhcmdldC55ID0gd3YueTtcbiAgICAgICAgICAgICAgdGhpcy5kaXNwZW5zZURyb3BJbnRvV2VsbCh0aWQsIHIsIGMpO1xuICAgICAgICAgICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoOTAsICgpID0+IHN0ZXBOZXh0KHN0ZXBJZHggKyAxKSk7XG4gICAgICAgICAgICB9LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgfTtcblxuICAgIHN0ZXBOZXh0KDApO1xuICB9XG5cbiAgcHJpdmF0ZSBkaXNwZW5zZURyb3BJbnRvV2VsbCh0dWJlSW5kZXg6IG51bWJlciwgcjogbnVtYmVyLCBjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBrZXkgPSBgJHtyfS0ke2N9YDtcbiAgICBjb25zdCB3ZWxsID0gdGhpcy53ZWxscy5nZXQoa2V5KTtcbiAgICBjb25zdCB3diA9IHRoaXMud2VsbFZpc3VhbHMuZ2V0KGtleSk7XG4gICAgY29uc3QgdHViZSA9IHRoaXMudHViZXNbdHViZUluZGV4XTtcbiAgICBpZiAoIXdlbGwgfHwgIXd2IHx8ICF0dWJlIHx8IHR1YmUuZHJvcHNSZW1haW5pbmcgPD0gMCkgcmV0dXJuO1xuXG4gICAgdHViZS5kcm9wc1JlbWFpbmluZyAtPSAxO1xuICAgIHdlbGwuZHJvcHMucHVzaCh0dWJlSW5kZXgpO1xuICAgIHRoaXMuZXZlbnRzQnVzPy5lbWl0KCdkcm9wOmRpc3BlbnNlZCcsIHsgdHViZUluZGV4LCByb3c6IHIsIGNvbDogYyB9KTtcbiAgICB0aGlzLmV2ZW50c0J1cz8uZW1pdCgnc2Z4OnBsYXknLCAnZHJvcCcpO1xuXG4gICAgLy8gQW5pbWF0ZSBwaXBldHRlIHBsdW5nZXIgcHJlc3NcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5waXBldHRlQ29udGFpbmVyLFxuICAgICAgeTogd3YueSAtIDYsXG4gICAgICBkdXJhdGlvbjogNjUsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICAvLyBDbGVhciBwaXBldHRlIGlmIHR1YmUgcmFuIGRyeSBvciBhZnRlciBkaXNwZW5zaW5nXG4gICAgdGhpcy5zZWxlY3RUdWJlKG51bGwpO1xuICAgIHRoaXMucmVmcmVzaFR1YmVWaXN1YWxzKCk7XG5cbiAgICAvLyBDaGVjayBpZiBib3RoIGRyb3BzIGFyZSBub3cgaW4gdGhlIHdlbGwhXG4gICAgaWYgKHdlbGwuZHJvcHMubGVuZ3RoID09PSAyKSB7XG4gICAgICBjb25zdCBjb21wQSA9IHRoaXMudHViZXNbcl0uY29tcG91bmRJZDtcbiAgICAgIGNvbnN0IGNvbXBCID0gdGhpcy50dWJlc1tjXS5jb21wb3VuZElkO1xuICAgICAgY29uc3QgcmVhY3Rpb24gPSBtaXhDb21wb3VuZHMoY29tcEEsIGNvbXBCKTtcbiAgICAgIHdlbGwucmVzdWx0ID0gcmVhY3Rpb247XG4gICAgICB0aGlzLnBsYXlSZWFjdGlvbkFuaW1hdGlvbihyLCBjLCByZWFjdGlvbik7XG4gICAgICB0aGlzLmV2ZW50c0J1cz8uZW1pdCgnd2VsbDpyZWFjdGVkJywgeyByb3c6IHIsIGNvbDogYywgcmVzdWx0OiByZWFjdGlvbiB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZWZyZXNoV2VsbFZpc3VhbChyLCBjKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBsYXlSZWFjdGlvbkFuaW1hdGlvbihyOiBudW1iZXIsIGM6IG51bWJlciwgcmVzdWx0OiBSZWFjdGlvblJlc3VsdCk6IHZvaWQge1xuICAgIGNvbnN0IHd2ID0gdGhpcy53ZWxsVmlzdWFscy5nZXQoYCR7cn0tJHtjfWApO1xuICAgIGlmICghd3YpIHJldHVybjtcblxuICAgIHRoaXMucmVmcmVzaFdlbGxWaXN1YWwociwgYyk7XG5cbiAgICBpZiAocmVzdWx0Lmhhc1ByZWNpcGl0YXRlKSB7XG4gICAgICB0aGlzLmV2ZW50c0J1cz8uZW1pdCgnc2Z4OnBsYXknLCAncHJlY2lwaXRhdGUnKTtcbiAgICAgIHRoaXMudHJpZ2dlckZsYXNoKHJlc3VsdC50aW50SGV4LCAwLjE0KTtcblxuICAgICAgY29uc3QgdGFyZ2V0U2NhbGUgPSAodGhpcy53ZWxsQ2VsbFNpemUgKiAwLjY2KSAvIDI1NjtcbiAgICAgIHd2LmNsb3VkU3ByaXRlXG4gICAgICAgIC5zZXRUaW50KHJlc3VsdC50aW50SGV4KVxuICAgICAgICAuc2V0QWxwaGEoMC45NSlcbiAgICAgICAgLnNldFNjYWxlKHRhcmdldFNjYWxlICogMC4xOClcbiAgICAgICAgLnNldEFuZ2xlKFBoYXNlci5NYXRoLkJldHdlZW4oMCwgMzU5KSk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHd2LmNsb3VkU3ByaXRlLFxuICAgICAgICBzY2FsZTogdGFyZ2V0U2NhbGUsXG4gICAgICAgIGR1cmF0aW9uOiAzNDAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG5cbiAgICAgIC8vIEdlbnRsZSBvbmdvaW5nIHN3aXJsXG4gICAgICBpZiAod3YuY2xvdWRUd2Vlbikgd3YuY2xvdWRUd2Vlbi5zdG9wKCk7XG4gICAgICB3di5jbG91ZFR3ZWVuID0gdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogd3YuY2xvdWRTcHJpdGUsXG4gICAgICAgIGFuZ2xlOiB3di5jbG91ZFNwcml0ZS5hbmdsZSArIDM2MCxcbiAgICAgICAgZHVyYXRpb246IDE4MDAwLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgICBlYXNlOiAnTGluZWFyJyxcbiAgICAgIH0pO1xuXG4gICAgICAvLyBDcnlzdGFsbGluZSBwYXJ0aWNsZSBidXJzdFxuICAgICAgY29uc3QgZW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcyh3di54LCB3di55LCAnc3BhcmtfZG90Jywge1xuICAgICAgICBzcGVlZDogeyBtaW46IDE4LCBtYXg6IDY1IH0sXG4gICAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjU1LCBlbmQ6IDAgfSxcbiAgICAgICAgYWxwaGE6IHsgc3RhcnQ6IDAuOTUsIGVuZDogMCB9LFxuICAgICAgICBsaWZlc3BhbjogNDYwLFxuICAgICAgICB0aW50OiByZXN1bHQudGludEhleCxcbiAgICAgICAgcXVhbnRpdHk6IDE0LFxuICAgICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgICB9KTtcbiAgICAgIGVtaXR0ZXIuc2V0RGVwdGgoMjApO1xuICAgICAgZW1pdHRlci5leHBsb2RlKDE0KTtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg1MjAsICgpID0+IGVtaXR0ZXIuZGVzdHJveSgpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5ldmVudHNCdXM/LmVtaXQoJ3NmeDpwbGF5JywgJ2NsZWFyX25yJyk7XG4gICAgICAvLyBTdWJ0bGUgY2xlYXIgcmlwcGxlXG4gICAgICBjb25zdCByaXBwbGUgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKHd2LngsIHd2LnksIHRoaXMud2VsbENlbGxTaXplICogMC4xOCwgMHg5NGEzYjgsIDApXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDk0YTNiOCwgMC43KVxuICAgICAgICAuc2V0RGVwdGgoMTgpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcmlwcGxlLFxuICAgICAgICBzY2FsZTogMi4xLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDM2MCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHJpcHBsZS5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVZpY3RvcnlDZWxlYnJhdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLnRyaWdnZXJGbGFzaCgweDM0ZDM5OSwgMC4yNCk7XG4gICAgY29uc3QgY3ggPSB0aGlzLmJlbmNoUmVjdC54ICsgdGhpcy5iZW5jaFJlY3QudyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuYmVuY2hSZWN0LnkgKyB0aGlzLmJlbmNoUmVjdC5oICogMC40NTtcbiAgICBjb25zdCBlbWl0dGVyID0gdGhpcy5hZGQucGFydGljbGVzKGN4LCBjeSwgJ3NwYXJrX2RvdCcsIHtcbiAgICAgIHNwZWVkOiB7IG1pbjogNzAsIG1heDogMjIwIH0sXG4gICAgICBzY2FsZTogeyBzdGFydDogMC44LCBlbmQ6IDAgfSxcbiAgICAgIGFscGhhOiB7IHN0YXJ0OiAxLCBlbmQ6IDAgfSxcbiAgICAgIGxpZmVzcGFuOiA5NTAsXG4gICAgICB0aW50OiBbMHgzNGQzOTksIDB4MzhiZGY4LCAweGZhY2MxNSwgMHhmOGZhZmNdLFxuICAgICAgZW1pdHRpbmc6IGZhbHNlLFxuICAgIH0pO1xuICAgIGVtaXR0ZXIuc2V0RGVwdGgoNDUpO1xuICAgIGVtaXR0ZXIuZXhwbG9kZSgzOCk7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDEwNTAsICgpID0+IGVtaXR0ZXIuZGVzdHJveSgpKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyRmxhc2goY29sb3JIZXg6IG51bWJlciwgcGVha0FscGhhID0gMC4xNik6IHZvaWQge1xuICAgIGlmICghdGhpcy5mbGFzaE92ZXJsYXkpIHJldHVybjtcbiAgICB0aGlzLmZsYXNoT3ZlcmxheS5zZXRGaWxsU3R5bGUoY29sb3JIZXgsIHBlYWtBbHBoYSk7XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuZmxhc2hPdmVybGF5KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5mbGFzaE92ZXJsYXksXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAzNDAsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEFsbFZpc3VhbHMoKTogdm9pZCB7XG4gICAgdGhpcy5yZWZyZXNoVHViZVZpc3VhbHMoKTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IDY7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IHIgKyAxOyBjIDwgNjsgYysrKSB7XG4gICAgICAgIHRoaXMucmVmcmVzaFdlbGxWaXN1YWwociwgYyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoVHViZVZpc3VhbHMoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IHR2ID0gdGhpcy50dWJlVmlzdWFsc1tpXTtcbiAgICAgIGNvbnN0IHR1YmUgPSB0aGlzLnR1YmVzW2ldO1xuICAgICAgaWYgKCF0diB8fCAhdHViZSkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLnNlbGVjdGVkVHViZSA9PT0gaTtcbiAgICAgIHR2Lmdsb3dSaW5nLnNldEZpbGxTdHlsZSgweDM4YmRmOCwgaXNTZWxlY3RlZCA/IDAuMTYgOiAwKTtcbiAgICAgIHR2Lmdsb3dSaW5nLnNldFN0cm9rZVN0eWxlKDMsIDB4MzhiZGY4LCBpc1NlbGVjdGVkID8gMC45NSA6IDApO1xuICAgICAgdHYubGV0dGVyQmcuc2V0U3Ryb2tlU3R5bGUoXG4gICAgICAgIDIsXG4gICAgICAgIGlzU2VsZWN0ZWQgPyAweDM4YmRmOCA6IHR1YmUuZHJvcHNSZW1haW5pbmcgPT09IDAgPyAweGZiNzE4NSA6IDB4OTRhM2I4LFxuICAgICAgICAwLjk1XG4gICAgICApO1xuXG4gICAgICAvLyBVcGRhdGUgZHJvcCBwaXBzXG4gICAgICB0di5waXBzLmZvckVhY2goKHBpcCwgaWR4KSA9PiB7XG4gICAgICAgIGlmIChpZHggPCB0dWJlLmRyb3BzUmVtYWluaW5nKSB7XG4gICAgICAgICAgY29uc3QgY29sb3IgPSB0dWJlLmRyb3BzUmVtYWluaW5nID09PSAxID8gMHhmYmJmMjQgOiAweDM4YmRmODtcbiAgICAgICAgICBwaXAuc2V0RmlsbFN0eWxlKGNvbG9yLCAxKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBwaXAuc2V0RmlsbFN0eWxlKDB4MzM0MTU1LCAwLjU1KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIC8vIEFzc2lnbmVkIGNvbXBvdW5kIGxhYmVsIHBpbGxcbiAgICAgIGNvbnN0IGFzc2lnbmVkSWQgPSB0aGlzLmFzc2lnbm1lbnRzW2ldO1xuICAgICAgaWYgKGFzc2lnbmVkSWQgJiYgQ09NUE9VTkRfUE9PTFthc3NpZ25lZElkXSkge1xuICAgICAgICB0di5hc3NpZ25lZFRhZy5zZXRUZXh0KENPTVBPVU5EX1BPT0xbYXNzaWduZWRJZF0uZm9ybXVsYSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHR2LmFzc2lnbmVkVGFnLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFdlbGxWaXN1YWwocjogbnVtYmVyLCBjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBrZXkgPSBgJHtyfS0ke2N9YDtcbiAgICBjb25zdCB3ZWxsID0gdGhpcy53ZWxscy5nZXQoa2V5KTtcbiAgICBjb25zdCB3diA9IHRoaXMud2VsbFZpc3VhbHMuZ2V0KGtleSk7XG4gICAgaWYgKCF3ZWxsIHx8ICF3dikgcmV0dXJuO1xuXG4gICAgaWYgKHdlbGwucmVzdWx0KSB7XG4gICAgICBjb25zdCByZXMgPSB3ZWxsLnJlc3VsdDtcbiAgICAgIGlmIChyZXMuaGFzUHJlY2lwaXRhdGUpIHtcbiAgICAgICAgd3Yud2VsbFNwcml0ZS5zZXRUaW50KDB4OTRiOGQ0KS5zZXRBbHBoYSgwLjg1KTtcbiAgICAgICAgd3YucmltSGlnaGxpZ2h0LnNldFN0cm9rZVN0eWxlKDIuNSwgcmVzLnRpbnRIZXgsIDAuOSk7XG4gICAgICAgIHd2LmxpcXVpZERpc2Muc2V0RmlsbFN0eWxlKHJlcy50aW50SGV4LCAwLjIyKTtcbiAgICAgICAgd3YuYmFkZ2VUZXh0LnNldFRleHQocmVzLnNob3J0Q29kZSkuc2V0Q29sb3IoJyNmZmZmZmYnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHd2LndlbGxTcHJpdGUuc2V0VGludCgweDdhYTBiZCkuc2V0QWxwaGEoMC43Mik7XG4gICAgICAgIHd2LnJpbUhpZ2hsaWdodC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4NjQ3NDhiLCAwLjU1KTtcbiAgICAgICAgd3YubGlxdWlkRGlzYy5zZXRGaWxsU3R5bGUoMHhiYWU2ZmQsIDAuMTQpO1xuICAgICAgICB3di5iYWRnZVRleHQuc2V0VGV4dCgnTlInKS5zZXRDb2xvcignIzk0YTNiOCcpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAod2VsbC5kcm9wcy5sZW5ndGggPT09IDEpIHtcbiAgICAgIHd2LndlbGxTcHJpdGUuc2V0VGludCgweDhiYjZkNikuc2V0QWxwaGEoMC44KTtcbiAgICAgIHd2LnJpbUhpZ2hsaWdodC5zZXRTdHJva2VTdHlsZSgyLCAweDM4YmRmOCwgMC43KTtcbiAgICAgIHd2LmxpcXVpZERpc2Muc2V0RmlsbFN0eWxlKDB4MzhiZGY4LCAwLjI1KTtcbiAgICAgIHd2LmJhZGdlVGV4dC5zZXRUZXh0KGAke1RVQkVfTEFCRUxTW3dlbGwuZHJvcHNbMF1dfSs/YCkuc2V0Q29sb3IoJyM3ZGQzZmMnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgd3Yud2VsbFNwcml0ZS5zZXRUaW50KDB4NWI3Yzk5KS5zZXRBbHBoYSgwLjU4KTtcbiAgICAgIHd2LnJpbUhpZ2hsaWdodC5zZXRTdHJva2VTdHlsZSgyLCAweDM4YmRmOCwgMCk7XG4gICAgICB3di5saXF1aWREaXNjLnNldEZpbGxTdHlsZSgweDM4YmRmOCwgMCk7XG4gICAgICB3di5iYWRnZVRleHQuc2V0VGV4dChgJHtUVUJFX0xBQkVMU1tyXX0ke1RVQkVfTEFCRUxTW2NdfWApLnNldENvbG9yKCcjNjQ3NDhiJyk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwO1xuXG4gICAgLy8gR2VudGxlIGlkbGUgcGlwZXR0ZSBmb2xsb3cgb3IgZmxvYXRpbmcgc3dheSBvbiB0aXRsZSBzY3JlZW5cbiAgICBpZiAoIXRoaXMuaXNQbGF5aW5nICYmIHRoaXMucGlwZXR0ZUNvbnRhaW5lcikge1xuICAgICAgY29uc3QgdCA9IHRoaXMudGltZS5ub3cgKiAwLjAwMTQ7XG4gICAgICBjb25zdCBjeCA9IHRoaXMuYmVuY2hSZWN0LnggKyB0aGlzLmJlbmNoUmVjdC53ICogMC41NTtcbiAgICAgIGNvbnN0IGN5ID0gdGhpcy5iZW5jaFJlY3QueSArIHRoaXMuYmVuY2hSZWN0LmggKiAwLjU1O1xuICAgICAgdGhpcy5waXBldHRlQ29udGFpbmVyLnggPSBjeCArIE1hdGguY29zKHQpICogMjg7XG4gICAgICB0aGlzLnBpcGV0dGVDb250YWluZXIueSA9IGN5ICsgTWF0aC5zaW4odCAqIDEuMykgKiAxNDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5pc1BsYXlpbmcgJiYgIXRoaXMuaXNBbmltYXRpbmdRdWlja01peCAmJiB0aGlzLnBvaW50ZXJBY3RpdmUgJiYgdGhpcy5waXBldHRlQ29udGFpbmVyKSB7XG4gICAgICBjb25zdCBsZXJwID0gMSAtIE1hdGguZXhwKC0xOCAqIGR0KTtcbiAgICAgIHRoaXMucGlwZXR0ZUNvbnRhaW5lci54ICs9ICh0aGlzLnBvaW50ZXJUYXJnZXQueCAtIHRoaXMucGlwZXR0ZUNvbnRhaW5lci54KSAqIGxlcnA7XG4gICAgICB0aGlzLnBpcGV0dGVDb250YWluZXIueSArPSAodGhpcy5wb2ludGVyVGFyZ2V0LnkgLSB0aGlzLnBpcGV0dGVDb250YWluZXIueSkgKiBsZXJwO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBDT01QT1VORF9QT09MLCBUVUJFX0xBQkVMUyB9IGZyb20gJy4uL2NoZW1pc3RyeSc7XG5pbXBvcnQge1xuICBHYW1lTW9kZSxcbiAgUmVhY3Rpb25SZXN1bHQsXG4gIFNhdmVSZWNvcmRzLFxuICBTY29yZUJyZWFrZG93bixcbiAgU2NyZWVuU3RhdGUsXG4gIFR1YmVTdGF0ZSxcbiAgV2VsbFN0YXRlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBMYWJVSSB7XG4gIHByaXZhdGUgYnVzOiBFdmVudEVtaXR0ZXI7XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSByZXN1bHRPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1vdmVybGF5JykhO1xuICBwcml2YXRlIHRvcEh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtaHVkJykhO1xuICBwcml2YXRlIHJlYWN0aW9uQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWN0aW9uLWJhbm5lcicpITtcbiAgcHJpdmF0ZSBsYWJEb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhYi1kb2NrJykhO1xuXG4gIHByaXZhdGUgaHVkTW9kZUxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1tb2RlLWxhYmVsJykhO1xuICBwcml2YXRlIGh1ZENhc2VWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNhc2UtdmFsJykhO1xuICBwcml2YXRlIGh1ZFNjb3JlVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZS12YWwnKSE7XG4gIHByaXZhdGUgaHVkRHJvcHNWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRyb3BzLXZhbCcpITtcbiAgcHJpdmF0ZSBodWRUaW1lclBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpbWVyLXBpbGwnKSE7XG4gIHByaXZhdGUgaHVkVGltZXJWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpbWVyLXZhbCcpITtcblxuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG4gIHByaXZhdGUgYnRuTWVudSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWVudScpITtcblxuICBwcml2YXRlIHJlYWN0aW9uRG90ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWN0aW9uLWRvdCcpITtcbiAgcHJpdmF0ZSByZWFjdGlvblRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhY3Rpb24tdGV4dCcpITtcblxuICBwcml2YXRlIHRhYkRlZHVjdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWItZGVkdWN0aW9uJykhO1xuICBwcml2YXRlIHRhYlJ1bGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYi1ydWxlcycpITtcbiAgcHJpdmF0ZSBwYW5lbERlZHVjdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5lbC1kZWR1Y3Rpb24nKSE7XG4gIHByaXZhdGUgcGFuZWxSdWxlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5lbC1ydWxlcycpITtcblxuICBwcml2YXRlIHN1c3BlY3RQb29sRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VzcGVjdC1wb29sJykhO1xuICBwcml2YXRlIHR1YmVBc3NpZ25tZW50c0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R1YmUtYXNzaWdubWVudHMnKSE7XG4gIHByaXZhdGUgYXNzaWduZWRDb3VudEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Fzc2lnbmVkLWNvdW50JykhO1xuICBwcml2YXRlIGRpYWdub3Npc0ZlZWRiYWNrRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlhZ25vc2lzLWZlZWRiYWNrJykhO1xuXG4gIHByaXZhdGUgYnRuUmVzdG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdG9jaycpITtcbiAgcHJpdmF0ZSBidG5XYXNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi13YXNoJykhO1xuICBwcml2YXRlIGJ0blN1Ym1pdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3VibWl0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5TdGFydENhc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWNhc2UnKSE7XG4gIHByaXZhdGUgYnRuU3RhcnRFbmRsZXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1lbmRsZXNzJykhO1xuXG4gIHByaXZhdGUgcmVjQ2FzZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVjLWNhc2VzJykhO1xuICBwcml2YXRlIHJlY0Nhc2VTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWMtY2FzZS1zY29yZScpITtcbiAgcHJpdmF0ZSByZWNFbmRsZXNzU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVjLWVuZGxlc3Mtc2NvcmUnKSE7XG5cbiAgcHJpdmF0ZSByZXN1bHRFeWVicm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1leWVicm93JykhO1xuICBwcml2YXRlIHJlc3VsdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC10aXRsZScpITtcbiAgcHJpdmF0ZSByZXN1bHRTdWJ0aXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtc3VidGl0bGUnKSE7XG4gIHByaXZhdGUgcmVzdWx0VHViZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXR1YmVzJykhO1xuICBwcml2YXRlIHJlc3VsdEJyZWFrZG93biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtYnJlYWtkb3duJykhO1xuICBwcml2YXRlIGJ0blJlc3VsdFByaW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3VsdC1wcmltYXJ5JykhO1xuICBwcml2YXRlIGJ0blJlc3VsdE1lbnUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3VsdC1tZW51JykhO1xuXG4gIC8vIERlZHVjdGlvbiBVSSBzdGF0ZVxuICBwcml2YXRlIHN1c3BlY3RJZHM6IHN0cmluZ1tdID0gW107XG4gIHByaXZhdGUgYXNzaWdubWVudHM6IChzdHJpbmcgfCBudWxsKVtdID0gW251bGwsIG51bGwsIG51bGwsIG51bGwsIG51bGwsIG51bGxdO1xuICBwcml2YXRlIGFjdGl2ZVNsb3QgPSAwO1xuICBwcml2YXRlIHdlbGxPYnNlcnZhdGlvbnM6IFdlbGxTdGF0ZVtdID0gW107XG5cbiAgY29uc3RydWN0b3IoYnVzOiBFdmVudEVtaXR0ZXIpIHtcbiAgICB0aGlzLmJ1cyA9IGJ1cztcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0Q2FzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYnVzLmVtaXQoJ3VpOnN0YXJ0JywgJ2Nhc2UnKSk7XG4gICAgdGhpcy5idG5TdGFydEVuZGxlc3MuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmJ1cy5lbWl0KCd1aTpzdGFydCcsICdlbmRsZXNzJykpO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5idXMuZW1pdCgndWk6dG9nZ2xlTXV0ZScpKTtcbiAgICB0aGlzLmJ0bk1lbnUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmJ1cy5lbWl0KCd1aTptZW51JykpO1xuXG4gICAgdGhpcy50YWJEZWR1Y3Rpb24uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN3aXRjaFRhYignZGVkdWN0aW9uJykpO1xuICAgIHRoaXMudGFiUnVsZXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN3aXRjaFRhYigncnVsZXMnKSk7XG5cbiAgICB0aGlzLmJ0blJlc3RvY2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmJ1cy5lbWl0KCd1aTpyZXN0b2NrJykpO1xuICAgIHRoaXMuYnRuV2FzaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYnVzLmVtaXQoJ3VpOndhc2gnKSk7XG4gICAgdGhpcy5idG5TdWJtaXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmJ1cy5lbWl0KCd1aTpzdWJtaXQnLCB0aGlzLmFzc2lnbm1lbnRzLnNsaWNlKCkpKTtcblxuICAgIHRoaXMuYnRuUmVzdWx0UHJpbWFyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYnVzLmVtaXQoJ3VpOm5leHRDYXNlJykpO1xuICAgIHRoaXMuYnRuUmVzdWx0TWVudS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYnVzLmVtaXQoJ3VpOm1lbnUnKSk7XG4gIH1cblxuICBwdWJsaWMgc3dpdGNoVGFiKHRhYjogJ2RlZHVjdGlvbicgfCAncnVsZXMnKTogdm9pZCB7XG4gICAgY29uc3QgaXNEZWQgPSB0YWIgPT09ICdkZWR1Y3Rpb24nO1xuICAgIHRoaXMudGFiRGVkdWN0aW9uLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGlzRGVkKTtcbiAgICB0aGlzLnRhYlJ1bGVzLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsICFpc0RlZCk7XG4gICAgdGhpcy5wYW5lbERlZHVjdGlvbi5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNEZWQpO1xuICAgIHRoaXMucGFuZWxSdWxlcy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc0RlZCk7XG4gICAgdGhpcy5idXMuZW1pdCgnc2Z4OnBsYXknLCAnY2xpY2snKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTY3JlZW4oc2NyZWVuOiBTY3JlZW5TdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5yZXN1bHRPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3NvbHZlZCcgJiYgc2NyZWVuICE9PSAnZ2FtZW92ZXInKTtcblxuICAgIGNvbnN0IHNob3dHYW1lcGxheUNocm9tZSA9IHNjcmVlbiA9PT0gJ3BsYXlpbmcnIHx8IHNjcmVlbiA9PT0gJ3NvbHZlZCc7XG4gICAgdGhpcy50b3BIdWQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3dHYW1lcGxheUNocm9tZSk7XG4gICAgdGhpcy5yZWFjdGlvbkJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICdwbGF5aW5nJyk7XG4gICAgdGhpcy5sYWJEb2NrLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93R2FtZXBsYXlDaHJvbWUpO1xuICB9XG5cbiAgcHVibGljIHNldFJlY29yZHMocmVjb3JkczogU2F2ZVJlY29yZHMpOiB2b2lkIHtcbiAgICB0aGlzLnJlY0Nhc2VzLnRleHRDb250ZW50ID0gU3RyaW5nKHJlY29yZHMuY2FzZXNTb2x2ZWRUb3RhbCk7XG4gICAgdGhpcy5yZWNDYXNlU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcocmVjb3Jkcy5iZXN0Q2FzZVNjb3JlKTtcbiAgICB0aGlzLnJlY0VuZGxlc3NTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhyZWNvcmRzLmJlc3RFbmRsZXNzU2NvcmUpO1xuICAgIHRoaXMuc2V0TXV0ZUxhYmVsKHJlY29yZHMubXV0ZWQpO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVMYWJlbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NGWCBPRkYnIDogJ1NGWCBPTic7XG4gIH1cblxuICBwdWJsaWMgc2V0dXBDYXNlKFxuICAgIG1vZGU6IEdhbWVNb2RlLFxuICAgIGNhc2VOdW1iZXI6IG51bWJlcixcbiAgICBjYXNlVGl0bGU6IHN0cmluZyxcbiAgICBzdXNwZWN0SWRzOiBzdHJpbmdbXVxuICApOiB2b2lkIHtcbiAgICB0aGlzLnN1c3BlY3RJZHMgPSBzdXNwZWN0SWRzLnNsaWNlKCk7XG4gICAgdGhpcy5hc3NpZ25tZW50cyA9IFtudWxsLCBudWxsLCBudWxsLCBudWxsLCBudWxsLCBudWxsXTtcbiAgICB0aGlzLmFjdGl2ZVNsb3QgPSAwO1xuICAgIHRoaXMud2VsbE9ic2VydmF0aW9ucyA9IFtdO1xuICAgIHRoaXMuZGlhZ25vc2lzRmVlZGJhY2tFbC50ZXh0Q29udGVudCA9ICcnO1xuXG4gICAgdGhpcy5odWRNb2RlTGFiZWwudGV4dENvbnRlbnQgPSBtb2RlID09PSAnZW5kbGVzcycgPyAnRU5ETEVTUycgOiAnQ0FTRSc7XG4gICAgdGhpcy5odWRDYXNlVmFsLnRleHRDb250ZW50ID0gYCMke1N0cmluZyhjYXNlTnVtYmVyKS5wYWRTdGFydCgyLCAnMCcpfWA7XG4gICAgdGhpcy5odWRUaW1lclBpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgbW9kZSAhPT0gJ2VuZGxlc3MnKTtcblxuICAgIHRoaXMuc2V0T2JzZXJ2YXRpb25CYW5uZXIoXG4gICAgICAnIzM4YmRmOCcsXG4gICAgICBgJHtjYXNlVGl0bGV9IFx1MjAxNCBUYXAgYSB0dWJlIHRoZW4gYSB3ZWxsLCBvciB0YXAgYW55IHdlbGwgdG8gcXVpY2stbWl4IWBcbiAgICApO1xuICAgIHRoaXMuc3dpdGNoVGFiKCdkZWR1Y3Rpb24nKTtcbiAgICB0aGlzLnJlbmRlckRlZHVjdGlvblBhbmVsKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlSHVkKHNjb3JlOiBudW1iZXIsIGRyb3BzVXNlZDogbnVtYmVyLCB0aW1lUmVtYWluaW5nOiBudW1iZXIsIG1vZGU6IEdhbWVNb2RlKTogdm9pZCB7XG4gICAgdGhpcy5odWRTY29yZVZhbC50ZXh0Q29udGVudCA9IFN0cmluZyhzY29yZSk7XG4gICAgdGhpcy5odWREcm9wc1ZhbC50ZXh0Q29udGVudCA9IFN0cmluZyhkcm9wc1VzZWQpO1xuICAgIGlmIChtb2RlID09PSAnZW5kbGVzcycpIHtcbiAgICAgIGNvbnN0IHNlY3MgPSBNYXRoLm1heCgwLCBNYXRoLmNlaWwodGltZVJlbWFpbmluZykpO1xuICAgICAgdGhpcy5odWRUaW1lclZhbC50ZXh0Q29udGVudCA9IGAke3NlY3N9c2A7XG4gICAgICB0aGlzLmh1ZFRpbWVyVmFsLmNsYXNzTGlzdC50b2dnbGUoJ2RhbmdlcicsIHNlY3MgPD0gMTUpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRPYnNlcnZhdGlvbkJhbm5lcihkb3RDc3NDb2xvcjogc3RyaW5nLCB0ZXh0OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnJlYWN0aW9uRG90LnN0eWxlLmJhY2tncm91bmQgPSBkb3RDc3NDb2xvcjtcbiAgICB0aGlzLnJlYWN0aW9uVGV4dC50ZXh0Q29udGVudCA9IHRleHQ7XG4gIH1cblxuICBwdWJsaWMgc2V0RGlhZ25vc2lzRmVlZGJhY2sobWVzc2FnZTogc3RyaW5nLCBpc0Vycm9yID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMuZGlhZ25vc2lzRmVlZGJhY2tFbC5zdHlsZS5jb2xvciA9IGlzRXJyb3IgPyAndmFyKC0tYWNjZW50LXJvc2UpJyA6ICd2YXIoLS1hY2NlbnQtZW1lcmFsZCknO1xuICAgIHRoaXMuZGlhZ25vc2lzRmVlZGJhY2tFbC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlV2VsbE9ic2VydmF0aW9ucyh3ZWxsczogV2VsbFN0YXRlW10pOiB2b2lkIHtcbiAgICB0aGlzLndlbGxPYnNlcnZhdGlvbnMgPSB3ZWxscztcbiAgICB0aGlzLnJlbmRlclR1YmVSb3dzKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0QXNzaWdubWVudHMoKTogKHN0cmluZyB8IG51bGwpW10ge1xuICAgIHJldHVybiB0aGlzLmFzc2lnbm1lbnRzLnNsaWNlKCk7XG4gIH1cblxuICBwdWJsaWMgYXNzaWduU3VzcGVjdFRvQWN0aXZlU2xvdChjb21wb3VuZElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICAvLyBTd2FwIG9yIGNsZWFyIGlmIGFscmVhZHkgYXNzaWduZWQgZWxzZXdoZXJlIHNvIGVhY2ggY29tcG91bmQgaXMgdW5pcXVlXG4gICAgY29uc3QgZXhpc3RpbmdJZHggPSB0aGlzLmFzc2lnbm1lbnRzLmluZGV4T2YoY29tcG91bmRJZCk7XG4gICAgaWYgKGV4aXN0aW5nSWR4ICE9PSAtMSAmJiBleGlzdGluZ0lkeCAhPT0gdGhpcy5hY3RpdmVTbG90KSB7XG4gICAgICB0aGlzLmFzc2lnbm1lbnRzW2V4aXN0aW5nSWR4XSA9IHRoaXMuYXNzaWdubWVudHNbdGhpcy5hY3RpdmVTbG90XTtcbiAgICB9XG4gICAgdGhpcy5hc3NpZ25tZW50c1t0aGlzLmFjdGl2ZVNsb3RdID0gY29tcG91bmRJZDtcblxuICAgIC8vIEFkdmFuY2UgYWN0aXZlU2xvdCB0byBuZXh0IHVuYXNzaWduZWQgdHViZSBpZiBhbnlcbiAgICBjb25zdCBuZXh0RW1wdHkgPSB0aGlzLmFzc2lnbm1lbnRzLmZpbmRJbmRleCgoYSkgPT4gYSA9PT0gbnVsbCk7XG4gICAgaWYgKG5leHRFbXB0eSAhPT0gLTEpIHtcbiAgICAgIHRoaXMuYWN0aXZlU2xvdCA9IG5leHRFbXB0eTtcbiAgICB9XG5cbiAgICB0aGlzLmRpYWdub3Npc0ZlZWRiYWNrRWwudGV4dENvbnRlbnQgPSAnJztcbiAgICB0aGlzLmJ1cy5lbWl0KCdzZng6cGxheScsICdjbGljaycpO1xuICAgIHRoaXMuYnVzLmVtaXQoJ3VpOmFzc2lnbm1lbnRzQ2hhbmdlZCcsIHRoaXMuYXNzaWdubWVudHMuc2xpY2UoKSk7XG4gICAgdGhpcy5yZW5kZXJEZWR1Y3Rpb25QYW5lbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEZWR1Y3Rpb25QYW5lbCgpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlclN1c3BlY3RDaGlwcygpO1xuICAgIHRoaXMucmVuZGVyVHViZVJvd3MoKTtcbiAgICBjb25zdCBjb3VudCA9IHRoaXMuYXNzaWdubWVudHMuZmlsdGVyKChhKSA9PiBhICE9PSBudWxsKS5sZW5ndGg7XG4gICAgdGhpcy5hc3NpZ25lZENvdW50RWwudGV4dENvbnRlbnQgPSBgJHtjb3VudH0gLyA2YDtcbiAgICB0aGlzLmJ0blN1Ym1pdC5kaXNhYmxlZCA9IGNvdW50IDwgNjtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3VzcGVjdENoaXBzKCk6IHZvaWQge1xuICAgIHRoaXMuc3VzcGVjdFBvb2xFbC5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLnN1c3BlY3RJZHMuZm9yRWFjaCgoaWQpID0+IHtcbiAgICAgIGNvbnN0IGNvbXAgPSBDT01QT1VORF9QT09MW2lkXTtcbiAgICAgIGlmICghY29tcCkgcmV0dXJuO1xuICAgICAgY29uc3QgY2hpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY2hpcC5jbGFzc05hbWUgPSAnc3VzcGVjdC1jaGlwJztcbiAgICAgIGNvbnN0IGlzQXNzaWduZWQgPSB0aGlzLmFzc2lnbm1lbnRzLmluY2x1ZGVzKGlkKTtcbiAgICAgIGNvbnN0IGlzQWN0aXZlQXNzaWduZWQgPSB0aGlzLmFzc2lnbm1lbnRzW3RoaXMuYWN0aXZlU2xvdF0gPT09IGlkO1xuICAgICAgaWYgKGlzQXNzaWduZWQpIGNoaXAuY2xhc3NMaXN0LmFkZCgnYXNzaWduZWQnKTtcbiAgICAgIGlmIChpc0FjdGl2ZUFzc2lnbmVkKSBjaGlwLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG4gICAgICBjaGlwLnRleHRDb250ZW50ID0gY29tcC5mb3JtdWxhO1xuICAgICAgY2hpcC50aXRsZSA9IGNvbXAubmFtZTtcbiAgICAgIGNoaXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFzc2lnblN1c3BlY3RUb0FjdGl2ZVNsb3QoaWQpKTtcbiAgICAgIHRoaXMuc3VzcGVjdFBvb2xFbC5hcHBlbmRDaGlsZChjaGlwKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHViZVJvd3MoKTogdm9pZCB7XG4gICAgdGhpcy50dWJlQXNzaWdubWVudHNFbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gJ3R1YmUtcm93JyArIChpID09PSB0aGlzLmFjdGl2ZVNsb3QgPyAnIGFjdGl2ZS1zbG90JyA6ICcnKTtcblxuICAgICAgY29uc3QgYmFkZ2UgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGJhZGdlLmNsYXNzTmFtZSA9ICd0dWJlLWJhZGdlJztcbiAgICAgIGJhZGdlLnRleHRDb250ZW50ID0gVFVCRV9MQUJFTFNbaV07XG5cbiAgICAgIC8vIEdhdGhlciBvYnNlcnZlZCBwcmVjaXBpdGF0ZXMgaW52b2x2aW5nIFR1YmUgaVxuICAgICAgY29uc3QgY2x1ZXNEaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNsdWVzRGl2LmNsYXNzTmFtZSA9ICd0dWJlLWNsdWVzJztcbiAgICAgIGNvbnN0IG9ic2VydmVkQ29sb3JzOiBSZWFjdGlvblJlc3VsdFtdID0gW107XG4gICAgICB0aGlzLndlbGxPYnNlcnZhdGlvbnMuZm9yRWFjaCgodykgPT4ge1xuICAgICAgICBpZiAody5yZXN1bHQgJiYgKHcucm93ID09PSBpIHx8IHcuY29sID09PSBpKSkge1xuICAgICAgICAgIG9ic2VydmVkQ29sb3JzLnB1c2gody5yZXN1bHQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgaWYgKG9ic2VydmVkQ29sb3JzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBjb25zdCBlbXB0eVNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIGVtcHR5U3Bhbi5jbGFzc05hbWUgPSAnY2x1ZS1lbXB0eSc7XG4gICAgICAgIGVtcHR5U3Bhbi50ZXh0Q29udGVudCA9ICdVbnRlc3RlZCc7XG4gICAgICAgIGNsdWVzRGl2LmFwcGVuZENoaWxkKGVtcHR5U3Bhbik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTaG93IGNvbG9yZWQgcHJlY2lwaXRhdGUgcGlwcyBmaXJzdCwgdGhlbiBOUiBwaXBzXG4gICAgICAgIG9ic2VydmVkQ29sb3JzXG4gICAgICAgICAgLnNvcnQoKGEsIGIpID0+IE51bWJlcihiLmhhc1ByZWNpcGl0YXRlKSAtIE51bWJlcihhLmhhc1ByZWNpcGl0YXRlKSlcbiAgICAgICAgICAuZm9yRWFjaCgocmVzKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBwaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgICAgICBwaXAuY2xhc3NOYW1lID0gJ2NsdWUtcGlwJztcbiAgICAgICAgICAgIHBpcC5zdHlsZS5iYWNrZ3JvdW5kID0gcmVzLmNzc0NvbG9yO1xuICAgICAgICAgICAgcGlwLnRpdGxlID0gcmVzLmNvbG9yTGFiZWw7XG4gICAgICAgICAgICBjbHVlc0Rpdi5hcHBlbmRDaGlsZChwaXApO1xuICAgICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBhc3NpZ25lZFZhbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY29uc3QgYXNzaWduZWRJZCA9IHRoaXMuYXNzaWdubWVudHNbaV07XG4gICAgICBhc3NpZ25lZFZhbC5jbGFzc05hbWUgPSAndHViZS1hc3NpZ25lZC12YWwnICsgKGFzc2lnbmVkSWQgPyAnIGZpbGxlZCcgOiAnJyk7XG4gICAgICBhc3NpZ25lZFZhbC50ZXh0Q29udGVudCA9XG4gICAgICAgIGFzc2lnbmVkSWQgJiYgQ09NUE9VTkRfUE9PTFthc3NpZ25lZElkXSA/IENPTVBPVU5EX1BPT0xbYXNzaWduZWRJZF0uZm9ybXVsYSA6ICdBc3NpZ24uLi4nO1xuXG4gICAgICByb3cuYXBwZW5kQ2hpbGQoYmFkZ2UpO1xuICAgICAgcm93LmFwcGVuZENoaWxkKGNsdWVzRGl2KTtcbiAgICAgIHJvdy5hcHBlbmRDaGlsZChhc3NpZ25lZFZhbCk7XG5cbiAgICAgIHJvdy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hY3RpdmVTbG90ID0gaTtcbiAgICAgICAgdGhpcy5idXMuZW1pdCgnc2Z4OnBsYXknLCAnY2xpY2snKTtcbiAgICAgICAgdGhpcy5yZW5kZXJEZWR1Y3Rpb25QYW5lbCgpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMudHViZUFzc2lnbm1lbnRzRWwuYXBwZW5kQ2hpbGQocm93KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd0Nhc2VTb2x2ZWQoXG4gICAgbW9kZTogR2FtZU1vZGUsXG4gICAgY2FzZU51bWJlcjogbnVtYmVyLFxuICAgIGNhc2VUaXRsZTogc3RyaW5nLFxuICAgIHR1YmVzOiBUdWJlU3RhdGVbXSxcbiAgICBicmVha2Rvd246IFNjb3JlQnJlYWtkb3duLFxuICAgIHRvdGFsU2NvcmU6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICB0aGlzLnJlc3VsdEV5ZWJyb3cudGV4dENvbnRlbnQgPVxuICAgICAgbW9kZSA9PT0gJ2VuZGxlc3MnID8gYEVORExFU1MgU1RSRUFLIFx1MjAyMiBDQVNFICMke2Nhc2VOdW1iZXJ9YCA6IGBDQVNFICMke2Nhc2VOdW1iZXJ9IENMT1NFRGA7XG4gICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9ICdESUFHTk9TSVMgVkVSSUZJRUQhJztcbiAgICB0aGlzLnJlc3VsdFRpdGxlLnN0eWxlLmNvbG9yID0gJyMzNGQzOTknO1xuICAgIHRoaXMucmVzdWx0U3VidGl0bGUudGV4dENvbnRlbnQgPVxuICAgICAgbW9kZSA9PT0gJ2VuZGxlc3MnXG4gICAgICAgID8gYCR7Y2FzZVRpdGxlfSBzb2x2ZWQhICszNXMgYm9udXMgdGltZSBhZGRlZCB0byB5b3VyIGJlbmNoIGNsb2NrLmBcbiAgICAgICAgOiBgJHtjYXNlVGl0bGV9IFx1MjAxNCBBbGwgc2l4IHJlYWdlbnRzIHBvc2l0aXZlbHkgaWRlbnRpZmllZC5gO1xuXG4gICAgdGhpcy5yZW5kZXJSZXN1bHRUdWJlcyh0dWJlcyk7XG5cbiAgICBjb25zdCBsaW5lcyA9IFtcbiAgICAgIGA8ZGl2IGNsYXNzPVwic2NvcmUtbGluZVwiPjxzcGFuPkJhc2UgSWRlbnRpZmljYXRpb248L3NwYW4+PHNwYW4+KyR7YnJlYWtkb3duLmJhc2VTY29yZX08L3NwYW4+PC9kaXY+YCxcbiAgICAgIGA8ZGl2IGNsYXNzPVwic2NvcmUtbGluZVwiPjxzcGFuPlJlYWdlbnQgRWZmaWNpZW5jeSBCb251czwvc3Bhbj48c3Bhbj4rJHticmVha2Rvd24uZWZmaWNpZW5jeUJvbnVzfTwvc3Bhbj48L2Rpdj5gLFxuICAgIF07XG4gICAgaWYgKGJyZWFrZG93bi50aW1lQm9udXMgPiAwKSB7XG4gICAgICBsaW5lcy5wdXNoKFxuICAgICAgICBgPGRpdiBjbGFzcz1cInNjb3JlLWxpbmVcIj48c3Bhbj5TcGVlZCBCb251czwvc3Bhbj48c3Bhbj4rJHticmVha2Rvd24udGltZUJvbnVzfTwvc3Bhbj48L2Rpdj5gXG4gICAgICApO1xuICAgIH1cbiAgICBpZiAoYnJlYWtkb3duLnJlc3RvY2tQZW5hbHR5ID4gMCkge1xuICAgICAgbGluZXMucHVzaChcbiAgICAgICAgYDxkaXYgY2xhc3M9XCJzY29yZS1saW5lXCIgc3R5bGU9XCJjb2xvcjojZmJiZjI0O1wiPjxzcGFuPkZyZXNoIFZpYWwgUmVzdG9ja3M8L3NwYW4+PHNwYW4+LSR7YnJlYWtkb3duLnJlc3RvY2tQZW5hbHR5fTwvc3Bhbj48L2Rpdj5gXG4gICAgICApO1xuICAgIH1cbiAgICBpZiAoYnJlYWtkb3duLndyb25nR3Vlc3NQZW5hbHR5ID4gMCkge1xuICAgICAgbGluZXMucHVzaChcbiAgICAgICAgYDxkaXYgY2xhc3M9XCJzY29yZS1saW5lXCIgc3R5bGU9XCJjb2xvcjojZmI3MTg1O1wiPjxzcGFuPldyb25nIFN1Ym1pc3Npb25zPC9zcGFuPjxzcGFuPi0ke2JyZWFrZG93bi53cm9uZ0d1ZXNzUGVuYWx0eX08L3NwYW4+PC9kaXY+YFxuICAgICAgKTtcbiAgICB9XG4gICAgbGluZXMucHVzaChcbiAgICAgIGA8ZGl2IGNsYXNzPVwic2NvcmUtbGluZSB0b3RhbFwiPjxzcGFuPkNhc2UgU2NvcmUgKFRvdGFsOiAke3RvdGFsU2NvcmV9KTwvc3Bhbj48c3Bhbj4rJHticmVha2Rvd24uY2FzZVRvdGFsfTwvc3Bhbj48L2Rpdj5gXG4gICAgKTtcbiAgICB0aGlzLnJlc3VsdEJyZWFrZG93bi5pbm5lckhUTUwgPSBsaW5lcy5qb2luKCcnKTtcblxuICAgIHRoaXMuYnRuUmVzdWx0UHJpbWFyeS50ZXh0Q29udGVudCA9IG1vZGUgPT09ICdlbmRsZXNzJyA/ICdOZXh0IENhc2UgKCszNXMpJyA6ICdOZXh0IENhc2UnO1xuICAgIHRoaXMuc2V0U2NyZWVuKCdzb2x2ZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93RW5kbGVzc0dhbWVPdmVyKFxuICAgIGNhc2VzU29sdmVkOiBudW1iZXIsXG4gICAgdG90YWxTY29yZTogbnVtYmVyLFxuICAgIGJlc3RFbmRsZXNzU2NvcmU6IG51bWJlcixcbiAgICB0dWJlczogVHViZVN0YXRlW11cbiAgKTogdm9pZCB7XG4gICAgdGhpcy5yZXN1bHRFeWVicm93LnRleHRDb250ZW50ID0gJ0VORExFU1MgU0hJRlQgQ09NUExFVEUnO1xuICAgIHRoaXMucmVzdWx0VGl0bGUudGV4dENvbnRlbnQgPSAnVElNRSBFWFBJUkVEJztcbiAgICB0aGlzLnJlc3VsdFRpdGxlLnN0eWxlLmNvbG9yID0gJyNmYjcxODUnO1xuICAgIHRoaXMucmVzdWx0U3VidGl0bGUudGV4dENvbnRlbnQgPSBgWW91IHNvbHZlZCAke2Nhc2VzU29sdmVkfSBmb3JlbnNpYyBjYXNlJHtjYXNlc1NvbHZlZCA9PT0gMSA/ICcnIDogJ3MnfSB1bmRlciB0aW1lIHByZXNzdXJlLiBIZXJlIHdlcmUgdGhlIHJlbWFpbmluZyB0dWJlIGlkZW50aXRpZXM6YDtcblxuICAgIHRoaXMucmVuZGVyUmVzdWx0VHViZXModHViZXMpO1xuXG4gICAgdGhpcy5yZXN1bHRCcmVha2Rvd24uaW5uZXJIVE1MID0gW1xuICAgICAgYDxkaXYgY2xhc3M9XCJzY29yZS1saW5lXCI+PHNwYW4+Q2FzZXMgU29sdmVkPC9zcGFuPjxzcGFuPiR7Y2FzZXNTb2x2ZWR9PC9zcGFuPjwvZGl2PmAsXG4gICAgICBgPGRpdiBjbGFzcz1cInNjb3JlLWxpbmVcIj48c3Bhbj5GaW5hbCBFbmRsZXNzIFNjb3JlPC9zcGFuPjxzcGFuPiR7dG90YWxTY29yZX08L3NwYW4+PC9kaXY+YCxcbiAgICAgIGA8ZGl2IGNsYXNzPVwic2NvcmUtbGluZSB0b3RhbFwiPjxzcGFuPkJlc3QgRW5kbGVzcyBSZWNvcmQ8L3NwYW4+PHNwYW4+JHtiZXN0RW5kbGVzc1Njb3JlfTwvc3Bhbj48L2Rpdj5gLFxuICAgIF0uam9pbignJyk7XG5cbiAgICB0aGlzLmJ0blJlc3VsdFByaW1hcnkudGV4dENvbnRlbnQgPSAnUmV0cnkgRW5kbGVzcyc7XG4gICAgdGhpcy5zZXRTY3JlZW4oJ2dhbWVvdmVyJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJlc3VsdFR1YmVzKHR1YmVzOiBUdWJlU3RhdGVbXSk6IHZvaWQge1xuICAgIHRoaXMucmVzdWx0VHViZXMuaW5uZXJIVE1MID0gJyc7XG4gICAgdHViZXMuZm9yRWFjaCgodCkgPT4ge1xuICAgICAgY29uc3QgY29tcCA9IENPTVBPVU5EX1BPT0xbdC5jb21wb3VuZElkXTtcbiAgICAgIGNvbnN0IGRpdiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZGl2LmNsYXNzTmFtZSA9ICdyZXN1bHQtdHViZSc7XG4gICAgICBkaXYuaW5uZXJIVE1MID0gYDxzcGFuPlR1YmUgJHt0LmxhYmVsfTwvc3Bhbj48Yj4ke2NvbXAgPyBjb21wLmZvcm11bGEgOiB0LmNvbXBvdW5kSWR9PC9iPmA7XG4gICAgICB0aGlzLnJlc3VsdFR1YmVzLmFwcGVuZENoaWxkKGRpdik7XG4gICAgfSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJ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LFFBQ0EsU0FBZTtBQUNiLGVBQUssU0FBUztBQUFBLFFBQ2hCO0FBQUEsUUFDQSxZQUFrQjtBQUNoQixlQUFLLFNBQVMsTUFBTTtBQUFBLFFBQ3RCO0FBQUEsUUFDQSxlQUFxQjtBQUNuQixlQUFLLFNBQVMsU0FBUztBQUFBLFFBQ3pCO0FBQUEsUUFDQSxxQkFBb0Q7QUFDbEQsZ0JBQU0sTUFBTSxLQUFLLEdBQUcsZUFBZTtBQUNuQyxnQkFBTSxNQUFxQyxDQUFDO0FBQzVDLHNCQUFZLFFBQVEsQ0FBQyxLQUFLLFFBQVE7QUFDaEMsZ0JBQUksR0FBRyxJQUFJLElBQUksR0FBRyxLQUFLO0FBQUEsVUFDekIsQ0FBQztBQUNELGlCQUFPO0FBQUEsUUFDVDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE1BQU0sTUFBTSxJQUFJLHdCQUF3QjtBQUN4QyxNQUFJLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgImUiLCAiaSIsICJIb3dsIiwgIlNvdW5kIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIm1ldGEiLCAiXyIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
