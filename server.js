// Source - https://stackoverflow.com/q/6084360
// Posted by idophir, modified by community. See post 'Timeline' for change history
// Retrieved 2026-12-31, License - CC BY-SA 4.0

const path = require('path')

const url = require('url');


var http = require('http');
var fs = require('fs');

const port = process.env.PORT ?? 6767

http.createServer(function (req, res) {
    const parsed = url.parse(req.url, true);
    var filepath = parsed.pathname;
    if (filepath == '/') {
        filepath = '/index.html'
    }

    filepath = path.join(path.resolve('public'), path.normalize(filepath))
    if (fs.existsSync(filepath)) {
        res.end(fs.readFileSync(filepath));
    } else {
        res.writeHead(404)
        res.end('')
    }

}).listen(port);
