import express from "express";
import Docker from "dockerode";

const docker = new Docker({
  socketPath: "/var/run/docker.sock",
});

docker.getEvents((err, stream) => {
  if (err) {
    console.log(`error is getting events ${err}`);
    return;
  }

  stream?.on("data", async (chunk) => {
    if (!chunk) {
      return;
    }
    const events = JSON.parse(chunk.toString());

    if (events.Type == "container" && events.action == "start") {
      const container = docker.getContainer(events.id);
      
    }
  });
});
const app = express();
app.use(express.json());

app.get("/container", async (req, res) => {
  try {
    const { image, tag = "latest" } = req.body;
    const images = await docker.listImages();
    let imageAlreadyExists = false;
    for (const img of images) {
      for (const systemTags of img.RepoTags!!) {
        if (systemTags == `${image}:${tag}`) {
          imageAlreadyExists = true;
          break;
        }
      }
      if (imageAlreadyExists) break;
    }
    if (!imageAlreadyExists) {
      await docker.pull(`${image}:${tag}`);
    }

    const container = await docker.createContainer({
      Image: `${image}:${tag}`,
      Tty: false,
      HostConfig: {
        AutoRemove: true,
      },
    });

    await container.start();

    return res.json({
      success: true,
      container: `${container.inspect.name}.localhost`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to list images" });
  }
});

app.listen(5002, () => {
  console.log("server is listening at PORT 5002");
});
