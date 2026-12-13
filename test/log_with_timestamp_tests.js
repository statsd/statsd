var logger = require('../lib/logger')
  , util = require('util');

module.exports = {

  log_with_timestamp_uses_util_log_format: function (test) {
    test.expect(1);
    var RealDate = Date
      , realConsoleLog = console.log
      , lines = [];

    // Fix the clock to 5 Jan 07:08:09 local time and capture console.log.
    global.Date = function () { return new RealDate(2026, 0, 5, 7, 8, 9); };
    console.log = function () { lines.push(util.format.apply(util, arguments)); };
    try {
      logger.logWithTimestamp('server is up', 'INFO');
      new logger.Logger({}).log('reading config');
    } finally {
      global.Date = RealDate;
      console.log = realConsoleLog;
    }

    test.deepEqual(lines, [
      '5 Jan 07:08:09 - server is up INFO',
      '5 Jan 07:08:09 - DEBUG: reading config'
    ]);
    test.done();
  }
};
