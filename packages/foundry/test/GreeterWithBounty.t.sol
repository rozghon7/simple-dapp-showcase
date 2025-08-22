// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Test.sol";
import "../contracts/GreeterWithBounty.sol";

/// @notice This test is for the GreeterWithBounty contract.
contract GreeterWithBountyTest is Test {
    GreeterWithBounty public greeter;
    address public user1 = address(0x1);
    address public user2 = address(0x2);
    address public user3 = address(0x3);

    function setUp() public {
        vm.deal(user1, 10 ether);
        vm.deal(user2, 10 ether);
        vm.deal(user3, 10 ether);
    }

    function testConstructor() public {
        vm.startPrank(user1);
        greeter = new GreeterWithBounty{value: 0.1 ether}("Hello World!");
        vm.stopPrank();

        assertEq(greeter.getGreeting(), "Hello World!");
        (string memory greeting, address owner, uint256 price) = greeter.getLastGreetingInfo();
        assertEq(greeting, "Hello World!");
        assertEq(owner, user1);
        assertEq(price, 0.1 ether);
    }

    function testSetGreetingWithHigherBounty() public {
        vm.startPrank(user1);
        greeter = new GreeterWithBounty{value: 0.1 ether}("Hello World!");
        vm.stopPrank();

        vm.startPrank(user2);
        greeter.setGreeting{value: 0.2 ether}("Hello from User2!");
        vm.stopPrank();

        assertEq(greeter.getGreeting(), "Hello from User2!");
        (string memory greeting, address owner, uint256 price) = greeter.getLastGreetingInfo();
        assertEq(greeting, "Hello from User2!");
        assertEq(owner, user2);
        assertEq(price, 0.2 ether);
    }

    function test_RevertWhen_SetGreetingWithLowerBounty() public {
        vm.startPrank(user1);
        greeter = new GreeterWithBounty{value: 0.1 ether}("Hello World!");
        vm.stopPrank();

        vm.startPrank(user2);
        vm.expectRevert(GreeterWithBounty.NeedToPayMoreToUpdateGreeting.selector);
        greeter.setGreeting{value: 0.05 ether}("This should fail!");
        vm.stopPrank();
    }

    function testGetAllGreetingsInfo() public {
        vm.startPrank(user1);
        greeter = new GreeterWithBounty{value: 0.1 ether}("Hello World!");
        vm.stopPrank();

        vm.startPrank(user2);
        greeter.setGreeting{value: 0.2 ether}("Hello from User2!");
        vm.stopPrank();

        vm.startPrank(user3);
        greeter.setGreeting{value: 0.3 ether}("Hello from User3!");
        vm.stopPrank();

        GreeterWithBounty.GreetingInfo[] memory allGreetings = greeter.getAllGreetingsInfo();
        assertEq(allGreetings.length, 3);
        assertEq(allGreetings[0].greeting, "Hello World!");
        assertEq(allGreetings[0].owner, user1);
        assertEq(allGreetings[0].price, 0.1 ether);
        assertEq(allGreetings[2].greeting, "Hello from User3!");
        assertEq(allGreetings[2].owner, user3);
        assertEq(allGreetings[2].price, 0.3 ether);
    }

    function test_RevertWhen_ConstructorWithZeroValue() public {
        vm.startPrank(user1);
        vm.expectRevert(GreeterWithBounty.BountyValueMustBeGreaterThanZero.selector);
        new GreeterWithBounty{value: 0}("Hello World!");
        vm.stopPrank();
    }
}
