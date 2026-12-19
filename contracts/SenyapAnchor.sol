// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
/// Anchors Senyap payroll commitment roots on BNB Smart Chain.
/// Employees prove income by opening their commitment against the root;
/// no salary, name, or total payroll is ever stored on-chain.
contract SenyapAnchor {
    mapping(bytes32 => address) public batchEmployer;
    mapping(bytes32 => uint256) public batchTime;
    event BatchAnchored(bytes32 indexed root, address indexed employer, uint256 employeeCount);
    function anchor(bytes32 root, uint256 employeeCount) external {
        require(batchEmployer[root] == address(0), "root exists");
        batchEmployer[root] = msg.sender;
        batchTime[root] = block.timestamp;
        emit BatchAnchored(root, msg.sender, employeeCount);
    }
    function isAnchored(bytes32 root) external view returns (bool) {
        return batchEmployer[root] != address(0);
    }
}
