"use client";

import { useState } from "react";
import type { NextPage } from "next";
import { useAccount } from "wagmi";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

const Home: NextPage = () => {
  const { address: connectedAddress } = useAccount();
  const [txStatus, setTxStatus] = useState<{ type: "idle" | "loading" | "success" | "error"; message: string }>({
    type: "idle",
    message: "",
  });

  const { data: topic } = useScaffoldReadContract({
    contractName: "TransparentVoting",
    functionName: "topic",
  });

  const { data: results } = useScaffoldReadContract({
    contractName: "TransparentVoting",
    functionName: "getResults",
  });

  const { data: hasVoted } = useScaffoldReadContract({
    contractName: "TransparentVoting",
    functionName: "checkVoted",
    args: [connectedAddress],
  });

  const { writeContractAsync: writeTransparentVotingAsync, isPending } = useScaffoldWriteContract({
    contractName: "TransparentVoting",
  });

  const votesFor = results ? Number(results[0]) : 0;
  const votesAgainst = results ? Number(results[1]) : 0;
  const totalVotes = votesFor + votesAgainst;
  const forPercent = totalVotes > 0 ? Math.round((votesFor / totalVotes) * 100) : 0;

  const handleVote = async (support: boolean) => {
    setTxStatus({ type: "loading", message: "Ожидание подтверждения транзакции в кошельке..." });
    try {
      await writeTransparentVotingAsync({
        functionName: "vote",
        args: [support],
      });
      setTxStatus({
        type: "success",
        message: `Ваш голос «${support ? "За" : "Против"}» успешно записан в блокчейн!`,
      });
    } catch (e: any) {
      const errorMsg = e?.shortMessage || e?.message || "Ошибка при отправке транзакции";
      setTxStatus({
        type: "error",
        message: `Ошибка: ${errorMsg}`,
      });
    }
  };

  return (
    <div className="flex items-center flex-col grow pt-10 px-5">
      <div className="max-w-2xl w-full bg-base-100 shadow-xl rounded-3xl p-8 border border-base-300">
        <h1 className="text-3xl font-bold text-center mb-2">Голосование</h1>
        <p className="text-center text-base-content/70 mb-6">
          Прозрачное голосование на смарт-контракте без возможности повторного голоса
        </p>

        <div className="bg-base-200 rounded-2xl p-5 mb-6 text-center">
          <span className="text-xs uppercase tracking-wider text-base-content/60">Тема голосования</span>
          <h2 className="text-xl font-semibold mt-1">{topic || "Загрузка темы..."}</h2>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="stat bg-success/10 rounded-2xl border border-success/30 text-center">
            <div className="stat-title text-success font-medium">Голосов «ЗА»</div>
            <div className="stat-value text-success">{votesFor}</div>
          </div>
          <div className="stat bg-error/10 rounded-2xl border border-error/30 text-center">
            <div className="stat-title text-error font-medium">Голосов «ПРОТИВ»</div>
            <div className="stat-value text-error">{votesAgainst}</div>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex justify-between text-sm mb-1">
            <span>За: {forPercent}%</span>
            <span>Всего голосов: {totalVotes}</span>
            <span>Против: {totalVotes > 0 ? 100 - forPercent : 0}%</span>
          </div>
          <progress className="progress progress-success w-full h-3" value={forPercent} max="100"></progress>
        </div>

        <div className="flex flex-col items-center mb-6 p-4 bg-base-200/60 rounded-2xl">
          <span className="text-sm mb-1">Подключённый адрес:</span>
          {connectedAddress ? (
            <>
              <span className="font-mono text-sm bg-base-300 px-3 py-1 rounded-lg">
                {connectedAddress.slice(0, 6)}...{connectedAddress.slice(-4)}
              </span>
              <div className="mt-2">
                {hasVoted ? (
                  <span className="badge badge-info badge-lg">Вы уже проголосовали</span>
                ) : (
                  <span className="badge badge-outline badge-lg">Вы ещё не голосовали</span>
                )}
              </div>
            </>
          ) : (
            <span className="text-warning font-medium">Подключите кошелёк (MetaMask) в правом верхнем углу</span>
          )}
        </div>

        <div className="flex gap-4 justify-center mb-6">
          <button
            className="btn btn-success flex-1 text-lg"
            onClick={() => handleVote(true)}
            disabled={!connectedAddress || isPending}
          >
            {isPending ? <span className="loading loading-spinner"></span> : "Проголосовать ЗА"}
          </button>
          <button
            className="btn btn-error flex-1 text-lg"
            onClick={() => handleVote(false)}
            disabled={!connectedAddress || isPending}
          >
            {isPending ? <span className="loading loading-spinner"></span> : "Проголосовать ПРОТИВ"}
          </button>
        </div>

        {txStatus.type !== "idle" && (
          <div
            className={`alert ${
              txStatus.type === "loading" ? "alert-info" : txStatus.type === "success" ? "alert-success" : "alert-error"
            }`}
          >
            <span>{txStatus.message}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
