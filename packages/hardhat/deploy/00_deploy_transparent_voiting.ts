import { deployScript, artifacts } from "../rocketh/deploy.js";

export default deployScript(
  async ({ deploy, namedAccounts }) => {
    const { deployer } = namedAccounts;

    await deploy("TransparentVoting", {
      account: deployer,
      artifact: artifacts.TransparentVoting,
      args: ["Поставить всем 100 баллов за курс?"],
      log: true,
    });
  },
  { tags: ["TransparentVoting"] },
);
