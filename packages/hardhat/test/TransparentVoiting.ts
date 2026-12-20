import { expect } from "chai";
import hre from "hardhat";

describe("TransparentVoting", function () {
  const initialTopic = "Поставить всем 100 баллов за курс?";

  it("Засчитывает голоса 'За' и 'Против'", async function () {
    const { ethers } = await hre.network.connect();
    const [voter1, voter2] = await ethers.getSigners();
    const transparentVoting = await ethers.deployContract("TransparentVoting", [initialTopic]);

    await transparentVoting.connect(voter1).vote(true);
    await transparentVoting.connect(voter2).vote(false);

    const [votesFor, votesAgainst] = await transparentVoting.getResults();
    expect(votesFor).to.equal(1n);
    expect(votesAgainst).to.equal(1n);
    expect(await transparentVoting.checkVoted(voter1.address)).to.equal(true);
  });

  it("Отправляет событие Voted при голосовании", async function () {
    const { ethers } = await hre.network.connect();
    const [voter] = await ethers.getSigners();
    const transparentVoting = await ethers.deployContract("TransparentVoting", [initialTopic]);

    await expect(transparentVoting.connect(voter).vote(true))
      .to.emit(transparentVoting, "Voted")
      .withArgs(voter.address, true);
  });

  it("Запрещает повторное голосование с одного адреса", async function () {
    const { ethers } = await hre.network.connect();
    const [voter] = await ethers.getSigners();
    const transparentVoting = await ethers.deployContract("TransparentVoting", [initialTopic]);

    await transparentVoting.connect(voter).vote(true);

    await expect(transparentVoting.connect(voter).vote(false)).to.be.revertedWith("You have already voted");
  });
});
