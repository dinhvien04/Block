import { expect } from "chai";
import { ethers } from "hardhat";

describe("TastContract", function () {
    let contract: any;
    let owner: any;
    let other: any;

    const NUM_TOTAL_TASTS = 100;

    beforeEach(async function () {
        const Factory = await ethers.getContractFactory("TastContract");
        [owner, other] = await ethers.getSigners();

        contract = await Factory.deploy();
        await contract.waitForDeployment(); // ethers v6

        // seed 100 tasks cho owner
        for (let i = 0; i < NUM_TOTAL_TASTS; i++) {
            const tx = await contract.addTask(`Task ${i}`);
            await tx.wait();
        }
    });

    it("addTask -> emit TaskCreated với id kế tiếp, text, isDelele=false", async function () {
        await expect(contract.addTask("Task 100"))
            .to.emit(contract, "TaskCreated")
            // event: (uint256 id, string taskTest, bool isDelele)
            .withArgs(BigInt(NUM_TOTAL_TASTS), "Task 100", false);
    });

    it("getTask trả về đúng số task của caller (undeleted)", async function () {
        const myTasks = await contract.connect(owner).getTask();
        expect(myTasks.length).to.equal(NUM_TOTAL_TASTS);

        const otherTasks = await contract.connect(other).getTask();
        expect(otherTasks.length).to.equal(0);
    });

    it("deleteTask (owner) -> emit TaskDeleted, đánh dấu xóa & ẩn khỏi getTask", async function () {
        const id = 5;

        await expect(contract.deleteTask(id, true))
            .to.emit(contract, "TaskDeleted")
            .withArgs(BigInt(id), true);

        // kiểm tra flag trong storage
        const t5 = await contract.tasks(id);
        expect(t5.isDelele).to.equal(true);

        // getTask của owner giảm 1 và không còn id=5
        const list = await contract.getTask();
        expect(list.length).to.equal(NUM_TOTAL_TASTS - 1);
        const has5 = list.some((t: any) => Number(t.id) === id);
        expect(has5).to.equal(false);
    });

    it("deleteTask từ non-owner: không emit event và không thay đổi trạng thái", async function () {
        const id = 0;

        // trước
        let t0 = await contract.tasks(id);
        expect(t0.isDelele).to.equal(false);

        // gọi từ tài khoản khác -> không emit
        await expect(contract.connect(other).deleteTask(id, true))
            .to.not.emit(contract, "TaskDeleted");

        // sau: vẫn chưa bị xóa
        t0 = await contract.tasks(id);
        expect(t0.isDelele).to.equal(false);

        // danh sách của owner vẫn đủ số lượng
        const myTasks = await contract.getTask();
        expect(myTasks.length).to.equal(NUM_TOTAL_TASTS);
    });
});
