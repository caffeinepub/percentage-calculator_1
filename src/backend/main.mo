import Array "mo:base/Array";
import Int "mo:base/Int";
import Time "mo:base/Time";
import Buffer "mo:base/Buffer";

actor {
  public type HistoryEntry = {
    id : Nat;
    calcType : Text;
    expression : Text;
    result : Float;
    timestamp : Int;
  };

  stable var history : [HistoryEntry] = [];
  stable var nextId : Nat = 1;

  public func addHistory(calcType : Text, expression : Text, result : Float) : async Nat {
    let id = nextId;
    nextId += 1;
    let entry : HistoryEntry = {
      id = id;
      calcType = calcType;
      expression = expression;
      result = result;
      timestamp = Time.now();
    };
    let buf = Buffer.fromArray<HistoryEntry>(history);
    buf.add(entry);
    let arr = Buffer.toArray(buf);
    let len = arr.size();
    history := if (len > 10) {
      Array.tabulate<HistoryEntry>(10, func(i) { arr[len - 10 + i] })
    } else {
      arr
    };
    id
  };

  public query func getHistory() : async [HistoryEntry] {
    let len = history.size();
    Array.tabulate<HistoryEntry>(len, func(i) { history[len - 1 - i] })
  };

  public func clearHistory() : async () {
    history := [];
  };
}
