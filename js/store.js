'use strict';

/* Progress stays on the device. There is no account and no database. */
(function (root) {
  var KEY = 'tvt-progress-v1';

  function blank() {
    return {
      v: 1,
      lang: 'en',
      lessons: {},
      quizDaily: {},
      lastSelection: null,
      useWhisper: false,
      whisperCached: false
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return blank();
      var data = JSON.parse(raw);
      var base = blank();
      if (data.lang === 'en' || data.lang === 'ta') base.lang = data.lang;
      if (data.lessons && typeof data.lessons === 'object') base.lessons = data.lessons;
      if (data.quizDaily && typeof data.quizDaily === 'object') base.quizDaily = data.quizDaily;
      if (data.lastSelection && typeof data.lastSelection === 'object') base.lastSelection = data.lastSelection;
      /* build r: a short log of finished lessons (when, which, how many answered, stars) for My progress */
      if (Array.isArray(data.activity)) {
        base.activity = data.activity.filter(function (e) { return e && typeof e.at === 'string' && typeof e.lessonId === 'string'; }).slice(-300);
      }
      base.useWhisper = !!data.useWhisper;
      base.whisperCached = !!data.whisperCached;
      return base;
    } catch (err) {
      return blank();
    }
  }

  function save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (err) {
      /* Private mode and full storage still let the lesson finish. */
    }
  }

  root.TVTStore = { KEY: KEY, blank: blank, load: load, save: save };
})(typeof globalThis !== 'undefined' ? globalThis : this);
