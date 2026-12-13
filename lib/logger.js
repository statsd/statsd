/*jshint node:true, laxcomma:true */

const Logger = function (config) {
  this.config  = config;
  this.backend = this.config.backend || 'stdout';
  this.level   = this.config.level || "LOG_INFO";
  if (this.backend == 'stdout') {
    this.util = require('util');
  } else {
    if (this.backend == 'syslog') {
      this.util = require('modern-syslog');
      this.util.init(config.application || 'statsd', this.util.LOG_PID | this.util.LOG_ODELAY, this.util.LOG_LOCAL0);
    } else {
      throw "Logger: Should be 'stdout' or 'syslog'.";
    }
  }
};

Logger.prototype = {
  log: function (msg, type) {
    if (this.backend == 'stdout') {
      if (!type) {
        type = 'DEBUG';
      }
      logWithTimestamp(type + ": " + msg);
    } else {
      let level;
      if (!type) {
        level = this.level;
      } else {
        level = "LOG_" + type.toUpperCase();
      }

      if (!this.util[level]) {
        throw "Undefined log level: " + level;
      }

      this.util.log(this.util[level], msg);
    }
  }
};

// util.log() was removed in Node.js 23. logWithTimestamp() prints the same
// line it did, for example "13 Dec 18:43:48 - server is up".
const util = require('util');
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function pad(n) {
  return String(n).padStart(2, '0');
}

function logWithTimestamp(...args) {
  const d = new Date();
  const timestamp = d.getDate() + ' ' + months[d.getMonth()] + ' ' +
    pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  console.log('%s - %s', timestamp, util.format(...args));
}

exports.Logger = Logger;
exports.logWithTimestamp = logWithTimestamp;
