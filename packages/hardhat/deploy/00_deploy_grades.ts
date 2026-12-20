import { deployScript, artifacts } from "../rocketh/deploy.js";

export default deployScript(
  async ({ deploy, namedAccounts }) => {
    const { deployer } = namedAccounts;

    await deploy("GradesManager", {
      account: deployer,
      artifact: artifacts.GradesManager,
      args: [],
      log: true,
    });
  },
  { tags: ["GradesManager"] },
);
