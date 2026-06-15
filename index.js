"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var dockerode_1 = require("dockerode");
var docker = new dockerode_1.default({
    socketPath: "/var/run/docker.sock",
});
docker.getEvents(function (err, stream) {
    if (err) {
        console.log("error is getting events ".concat(err));
        return;
    }
    stream === null || stream === void 0 ? void 0 : stream.on("data", function (chunk) { return __awaiter(void 0, void 0, void 0, function () {
        var events, container;
        return __generator(this, function (_a) {
            if (!chunk) {
                return [2 /*return*/];
            }
            events = JSON.parse(chunk.toString());
            if (events.Type == "container" && events.action == "start") {
                container = docker.getContainer(events.id);
            }
            return [2 /*return*/];
        });
    }); });
});
var app = (0, express_1.default)();
app.use(express_1.default.json());
app.get("/container", function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, image, _b, tag, images, imageAlreadyExists, _i, images_1, img, _c, _d, systemTags, container, error_1;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                _e.trys.push([0, 6, , 7]);
                _a = req.body, image = _a.image, _b = _a.tag, tag = _b === void 0 ? "latest" : _b;
                return [4 /*yield*/, docker.listImages()];
            case 1:
                images = _e.sent();
                imageAlreadyExists = false;
                for (_i = 0, images_1 = images; _i < images_1.length; _i++) {
                    img = images_1[_i];
                    for (_c = 0, _d = img.RepoTags; _c < _d.length; _c++) {
                        systemTags = _d[_c];
                        if (systemTags == "".concat(image, ":").concat(tag)) {
                            imageAlreadyExists = true;
                            break;
                        }
                    }
                    if (imageAlreadyExists)
                        break;
                }
                if (!!imageAlreadyExists) return [3 /*break*/, 3];
                return [4 /*yield*/, docker.pull("".concat(image, ":").concat(tag))];
            case 2:
                _e.sent();
                _e.label = 3;
            case 3: return [4 /*yield*/, docker.createContainer({
                    Image: "".concat(image, ":").concat(tag),
                    Tty: false,
                    HostConfig: {
                        AutoRemove: true,
                    },
                })];
            case 4:
                container = _e.sent();
                return [4 /*yield*/, container.start()];
            case 5:
                _e.sent();
                return [2 /*return*/, res.json({
                        success: true,
                        container: "".concat(container.inspect.name, ".localhost"),
                    })];
            case 6:
                error_1 = _e.sent();
                console.error(error_1);
                res.status(500).json({ error: "Failed to list images" });
                return [3 /*break*/, 7];
            case 7: return [2 /*return*/];
        }
    });
}); });
app.listen(5002, function () {
    console.log("server is listening at PORT 5002");
});
