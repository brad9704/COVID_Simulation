/* Serverless single-player: a socket.io-compatible stand-in that answers the
   same events server/index.js would, for a one-person team. */
function createLocalSocket() {
    const handlers = {};
    const hint = {};
    const player = {studentID: "solo", name: "Player", status: "OFFLINE", host: true};

    function dispatch(event, data) {
        setTimeout(() => (handlers[event] || []).forEach(fn => fn(data)), 0);
    }
    function students(extra) {
        return [Object.assign({
            studentID: player.studentID, name: player.name, status: player.status, host: player.host
        }, extra)];
    }

    const handlersByEvent = {
        login() {
            player.status = "ONLINE";
            dispatch("loginSuccess", {
                studentID: player.studentID,
                studentName: player.name,
                teamType: "COOP",
                team: "solo",
                host: true,
                hint: hint,
                students: students()
            });
        },
        gameReady(msg) {
            if (player.status === "ONLINE" || player.status === "READY") player.status = msg.is ? "READY" : "ONLINE";
            dispatch("updateUserLogin", {students: students()});
        },
        gameStart() {
            if (player.status !== "READY") return;
            player.status = "PLAYING";
            dispatch("gameStart", {students: students()});
        },
        turnReady(msg) {
            if (player.status === "PLAYING" || player.status === "WREADY") player.status = msg.is ? "WREADY" : "PLAYING";
            dispatch("turnReady", {students: students()});
        },
        turnStart() {
            if (player.status === "PLAYING") return;
            player.status = "PLAYING";
            dispatch("turnStart", {students: students({queue: []})});
        },
        weekOver(msg) {
            dispatch("weekOver", {
                studentID: player.studentID,
                result: {infected: msg.infected, ICU: msg.ICU, death: msg.death, GDP: msg.GDP, vaccine: msg.vaccine}
            });
        },
        gameOver() {
            player.status = "FINISHED";
            dispatch("gameOver", {students: students()});
        },
        gameReset() {
            dispatch("refresh");
        },
        hintFound(msg) {
            if (msg.type) hint[msg.type] = true;
            dispatch("hintFound", {HINT: hint});
        }
    };

    setTimeout(() => (handlers["connect"] || []).forEach(fn => fn()), 0);

    return {
        connected: true,
        on(event, fn) {
            (handlers[event] = handlers[event] || []).push(fn);
            return this;
        },
        emit(event, msg) {
            const handle = handlersByEvent[event];
            if (handle) handle(msg || {});
            return this;
        }
    };
}
