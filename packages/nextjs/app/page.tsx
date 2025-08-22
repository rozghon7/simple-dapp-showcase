"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { NextPage } from "next";
import { formatEther, parseEther } from "viem";
import { useAccount } from "wagmi";
import { BugAntIcon, HeartIcon, MagnifyingGlassIcon, SparklesIcon } from "@heroicons/react/24/outline";
import { Address, Balance } from "~~/components/scaffold-eth";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";
import { notification } from "~~/utils/scaffold-eth";

interface GreetingInfo {
  greeting: string;
  owner: string;
  price: string;
}

const Home: NextPage = () => {
  const [newGreeting, setNewGreeting] = useState("");
  const [bountyAmount, setBountyAmount] = useState("");
  const [greetings, setGreetings] = useState<GreetingInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const { address: connectedAddress } = useAccount();

  const { data: currentGreeting } = useScaffoldReadContract({
    contractName: "GreeterWithBounty",
    functionName: "getGreeting",
  });

  const { data: lastGreetingInfo } = useScaffoldReadContract({
    contractName: "GreeterWithBounty",
    functionName: "getLastGreetingInfo",
  });

  const { data: allGreetings } = useScaffoldReadContract({
    contractName: "GreeterWithBounty",
    functionName: "getAllGreetingsInfo",
  });

  const { writeContractAsync: setGreeting } = useScaffoldWriteContract({
    contractName: "GreeterWithBounty",
  });

  useEffect(() => {
    if (allGreetings) {
      const formattedGreetings = allGreetings.map(greeting => ({
        greeting: greeting.greeting,
        owner: greeting.owner,
        price: formatEther(greeting.price),
      }));
      // Reverse order: newest first, oldest last
      setGreetings(formattedGreetings.reverse());
    }
  }, [allGreetings]);

  const handleSetGreeting = async () => {
    if (!newGreeting.trim() || !bountyAmount) {
      notification.error("Please enter both greeting and bounty amount");
      return;
    }

    const bounty = parseFloat(bountyAmount);
    if (bounty <= 0) {
      notification.error("Bounty must be greater than 0");
      return;
    }

    setIsLoading(true);
    try {
      await setGreeting({
        functionName: "setGreeting",
        args: [newGreeting],
        value: parseEther(bountyAmount),
      });

      notification.success("Greeting set successfully!");
      setNewGreeting("");
      setBountyAmount("");

      // Refresh data
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error) {
      notification.error("Failed to set greeting");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const getCurrentBounty = () => {
    if (lastGreetingInfo && lastGreetingInfo.length >= 3) {
      return formatEther(lastGreetingInfo[2]);
    }
    return "0";
  };

  const nextBounty = () => {
    const current = parseFloat(getCurrentBounty());
    return (current + 0.001).toFixed(3);
  };

  // Helper function to check if address is valid
  const isValidAddress = (address: string) => {
    return address && address !== "0x0" && address.length === 42;
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex justify-center items-center gap-3 mb-6">
              <HeartIcon className="h-12 w-12 text-pink-500" />
              <SparklesIcon className="h-12 w-12 text-purple-500" />
              <HeartIcon className="h-12 w-12 text-blue-500" />
            </div>
            <h1 className="text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-6">
              Greeting Bounty
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Welcome to the most exciting greeting platform on Ethereum Sepolia! Set greetings with bounties and
              compete with others. Each new greeting must have a higher bounty than the previous one. Show your
              creativity and generosity!
            </p>

            {connectedAddress && (
              <div className="mt-6 inline-flex items-center gap-3 bg-white rounded-full px-6 py-3 shadow-lg border border-gray-100">
                <span className="text-gray-600">Connected:</span>
                <Address address={connectedAddress} />
                <span className="text-gray-400">|</span>
                <span className="text-gray-600">Balance:</span>
                <Balance address={connectedAddress} className="font-semibold text-green-600" />
              </div>
            )}
          </div>

          {/* Current Greeting Display */}
          <div className="bg-white rounded-3xl shadow-2xl p-10 mb-10 border border-gray-100 transform hover:scale-105 transition-all duration-300">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center justify-center gap-3">
                <SparklesIcon className="h-8 w-8 text-yellow-500" />
                Current Greeting
                <SparklesIcon className="h-8 w-8 text-yellow-500" />
              </h2>
              <div className="bg-gradient-to-r from-blue-100 via-purple-100 to-pink-100 rounded-2xl p-8 mb-6 border-2 border-purple-200">
                <p className="text-4xl font-bold text-gray-800 leading-relaxed">{currentGreeting || "Loading..."}</p>
              </div>
              <div className="flex justify-center items-center gap-6 text-sm text-gray-600">
                <span className="bg-blue-100 px-4 py-2 rounded-full">
                  Owner:{" "}
                  {lastGreetingInfo && lastGreetingInfo.length >= 2 && isValidAddress(lastGreetingInfo[1]) ? (
                    <Address address={lastGreetingInfo[1]} />
                  ) : (
                    <span className="text-gray-500">Loading...</span>
                  )}
                </span>
                <span className="bg-green-100 px-4 py-2 rounded-full font-semibold text-green-700">
                  Bounty: {getCurrentBounty()} ETH
                </span>
              </div>
            </div>
          </div>

          {/* Set New Greeting Form */}
          <div className="bg-white rounded-3xl shadow-2xl p-10 mb-10 border border-gray-100">
            <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center flex items-center justify-center gap-3">
              <HeartIcon className="h-8 w-8 text-pink-500" />
              Set New Greeting
              <HeartIcon className="h-8 w-8 text-pink-500" />
            </h2>

            <div className="max-w-lg mx-auto space-y-6">
              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-3">Your Amazing Greeting</label>
                <input
                  type="text"
                  placeholder="Enter your creative greeting..."
                  value={newGreeting}
                  onChange={e => setNewGreeting(e.target.value)}
                  className="w-full text-lg p-4 border-2 border-purple-200 focus:border-purple-500 rounded-xl focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-3">
                  Bounty Amount (ETH) - Min: {nextBounty()}
                </label>
                <input
                  type="number"
                  step="0.001"
                  placeholder={nextBounty()}
                  value={bountyAmount}
                  onChange={e => setBountyAmount(e.target.value)}
                  className="w-full text-lg p-4 border-2 border-green-200 focus:border-green-500 rounded-xl focus:outline-none"
                />
                <p className="text-sm text-gray-500 mt-2">Make it higher than the current bounty to succeed!</p>
              </div>

              <button
                onClick={handleSetGreeting}
                disabled={isLoading || !newGreeting.trim() || !bountyAmount}
                className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 hover:from-pink-600 hover:via-purple-600 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xl py-4 px-8 rounded-2xl transition-all duration-300 transform hover:scale-105 hover:shadow-2xl disabled:transform-none"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-3">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                    Setting Greeting...
                  </div>
                ) : (
                  "🚀 Set Greeting & Win! 🚀"
                )}
              </button>
            </div>
          </div>

          {/* Greetings History */}
          <div className="bg-white rounded-3xl shadow-2xl p-10 mb-10 border border-gray-100">
            <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center flex items-center justify-center gap-3">
              <SparklesIcon className="h-8 w-8 text-blue-500" />
              Greetings History
              <SparklesIcon className="h-8 w-8 text-blue-500" />
            </h2>

            <div className="grid gap-6 max-h-96 overflow-y-auto pr-4">
              {greetings.map((greeting, index) => (
                <div
                  key={index}
                  className={`p-6 rounded-2xl border-2 transition-all duration-300 transform hover:scale-105 ${
                    index === 0
                      ? "bg-gradient-to-r from-green-50 to-blue-50 border-green-300 shadow-lg"
                      : "bg-gray-50 border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="text-xl font-semibold text-gray-800 mb-3 leading-relaxed">{greeting.greeting}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="bg-blue-100 px-3 py-1 rounded-full">
                          Owner:{" "}
                          {isValidAddress(greeting.owner) ? (
                            <Address address={greeting.owner} />
                          ) : (
                            <span className="text-gray-500">Invalid Address</span>
                          )}
                        </span>
                        <span className="bg-green-100 px-3 py-1 rounded-full font-semibold text-green-700">
                          Bounty: {greeting.price} ETH
                        </span>
                      </div>
                    </div>
                    {index === 0 && (
                      <span className="bg-green-500 text-white text-xs font-bold px-3 py-2 rounded-full animate-pulse">
                        🏆 Current Champion
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Scaffold-ETH Links */}
          <div className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-3xl p-8 border border-blue-200">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Scaffold-ETH Tools</h3>
            <div className="flex justify-center items-center gap-8 flex-col md:flex-row">
              <Link href="/debug" passHref className="group">
                <div className="flex flex-col bg-white px-8 py-8 text-center items-center max-w-xs rounded-2xl shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                  <BugAntIcon className="h-10 w-10 fill-blue-500 text-blue-500 mb-4 group-hover:scale-110 transition-transform" />
                  <p className="font-semibold text-gray-800">
                    Debug your smart contract with the <span className="text-blue-600 font-bold">Debug Contracts</span>{" "}
                    tab.
                  </p>
                </div>
              </Link>
              <Link href="/blockexplorer" passHref className="group">
                <div className="flex flex-col bg-white px-8 py-8 text-center items-center max-w-xs rounded-2xl shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                  <MagnifyingGlassIcon className="h-10 w-10 fill-purple-500 text-purple-500 mb-4 group-hover:scale-110 transition-transform" />
                  <p className="font-semibold text-gray-800">
                    Explore your local transactions with the{" "}
                    <span className="text-purple-600 font-bold">Block Explorer</span> tab.
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Home;
