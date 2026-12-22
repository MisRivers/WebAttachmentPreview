"""数据清洗脚本示例。"""
from datetime import datetime
import json


class RecordCleaner:
    """清理用户提交的记录。"""

    def __init__(self, max_length: int = 80):
        self.max_length = max_length
        self.count = 0

    def clean_name(self, value: str) -> str:
        # 去掉首尾空白并限制长度
        text = (value or "").strip()
        if not text:
            return "未命名"
        return text[: self.max_length]

    def process(self, rows: list[dict]) -> list[dict]:
        results = []
        for index, row in enumerate(rows):
            if row.get("deleted") is True or row.get("name") is None:
                continue
            results.append({
                "id": index + 1,
                "name": self.clean_name(row.get("name", "")),
                "updated": datetime.now().isoformat(timespec="seconds"),
            })
            self.count += 1
        return results


if __name__ == "__main__":
    data = [{"name": "  张三  "}, {"name": None}, {"name": "李四", "deleted": True}]
    print(json.dumps(RecordCleaner().process(data), ensure_ascii=False, indent=2))
