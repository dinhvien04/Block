pragma solidity ^0.8.0;
import "forge-std/Test.sol";
import "../contracts/TastContract.sol";

contract TastContract {
    event TaskCreated(uint256 id, string taskTest, bool isDelele);
    event TaskDeleted(uint256 id, bool isDelele);
    struct Tast {
        uint256 id;
        string taskTest;
        bool isDelele;
    }
    Tast[] public tasks;
    mapping(uint256 => address) public taskToOwner;

    function addTask(string memory _taskTest) public {
        uint256 taskId = tasks.length;
        tasks.push(Tast(taskId, _taskTest, false));
        taskToOwner[taskId] = msg.sender;
        emit TaskCreated(taskId, _taskTest, false);
    }
    function deleteTask(uint256 _id, bool _isDelele) external {
        if (taskToOwner[_id] == msg.sender) {
            tasks[_id].isDelele = _isDelele;
            emit TaskDeleted(_id, _isDelele);
        }
    }
    function getTask() public view returns (Tast[] memory) {
        Tast[] memory ret = new Tast[](tasks.length);
        uint256 counter = 0;
        for (uint256 i = 0; i < tasks.length; i++) {
            if (taskToOwner[i] == msg.sender && tasks[i].isDelele == false) {
                ret[counter] = tasks[i];
                counter++;
            }
        }
        Tast[] memory result = new Tast[](counter);
        for (uint256 i = 0; i < counter; i++) {
            result[i] = ret[i];
        }
        return result;
    }
}
