// SPDX-License-Identifier: MIT
pragma solidity >=0.8.0 <0.9.0;

contract TransparentVoting {
    string public topic;
    uint256 public votesFor;
    uint256 public votesAgainst;
    address public owner;

    mapping(address => bool) public hasVoted;

    event Voted(address indexed voter, bool support);
    event TopicChanged(string newTopic);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }

    constructor(string memory _topic) {
        topic = _topic;
        owner = msg.sender;
    }

    function vote(bool _support) external {
        require(!hasVoted[msg.sender], "You have already voted");

        hasVoted[msg.sender] = true;
        if (_support) {
            votesFor += 1;
        } else {
            votesAgainst += 1;
        }

        emit Voted(msg.sender, _support);
    }

    function setTopic(string memory _newTopic) external onlyOwner {
        require(bytes(_newTopic).length > 0, "Topic cannot be empty");
        topic = _newTopic;
        emit TopicChanged(_newTopic);
    }

    function getResults() external view returns (uint256 _votesFor, uint256 _votesAgainst) {
        return (votesFor, votesAgainst);
    }

    function checkVoted(address _voter) external view returns (bool) {
        return hasVoted[_voter];
    }
}