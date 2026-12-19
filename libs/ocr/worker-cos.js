/* Construction-OS: loads the OCR worker and fetches the English model from a file name every host can serve. */
var _cosFetch=self.fetch;self.fetch=function(u,o){return _cosFetch.call(self,String(u).replace(/eng\.traineddata\.gz(\?.*)?$/,'eng-traineddata.wasm'),o)};
importScripts('worker.min.js');
