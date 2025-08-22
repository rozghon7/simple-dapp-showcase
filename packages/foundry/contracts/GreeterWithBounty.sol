//SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title GreeterWithBounty.
/// @author Rozghon7.
/// @notice This contract is a simple greeter with a bounty system.
contract GreeterWithBounty {
    /// @notice Struct to store greeting information.
    struct GreetingInfo {
        string greeting;
        address owner;
        uint256 price;
    }

    /// @notice Array of greeting information.
    GreetingInfo[] public greetings;

    /// @notice Event emitted when a greeting is changed.
    event GreetingChanged(address indexed newOwner, string newGreeting, uint256 newPrice);

    /// @notice Error thrown when the bounty value is not greater than zero.
    error BountyValueMustBeGreaterThanZero();
    /// @notice Error thrown when the bounty value is not greater than the last greeting price.
    error NeedToPayMoreToUpdateGreeting();

    /// @notice Constructor to initialize the contract.
    constructor(string memory _greeting) payable {
        if (msg.value == 0) revert BountyValueMustBeGreaterThanZero();

        greetings.push(GreetingInfo({
            greeting: _greeting,
            owner: msg.sender,
            price: msg.value
        }));

        emit GreetingChanged(msg.sender, _greeting, msg.value);
    }

    /// @notice Function to set a new greeting.
    /// @param _greeting The new greeting.
    /// @dev The function will revert if the bounty value is not greater than the last greeting price.
    function setGreeting(string memory _greeting) external payable {
        GreetingInfo storage last = greetings[greetings.length - 1];
        if (msg.value <= last.price) revert NeedToPayMoreToUpdateGreeting();

        greetings.push(GreetingInfo({
            greeting: _greeting,
            owner: msg.sender,
            price: msg.value
        }));

        emit GreetingChanged(msg.sender, _greeting, msg.value);
    }

    /// @notice Function to get the last greeting.
    /// @return The last greeting.
    function getGreeting() external view returns (string memory) {
        return greetings[greetings.length - 1].greeting;
    }

    /// @notice Function to get all greetings information.
    /// @return The array of greeting information.
    function getAllGreetingsInfo() external view returns (GreetingInfo[] memory) {
        return greetings;
    }

    /// @notice Function to get the last greeting information.
    /// @return The last greeting information.
    function getLastGreetingInfo() external view returns (string memory, address, uint256) {
        GreetingInfo storage g = greetings[greetings.length - 1];
        return (g.greeting, g.owner, g.price);
    }
}
