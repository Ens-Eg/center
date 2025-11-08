import GetDataInGroup from 'src/Components/GetDataInGroup'

function Group() {
  return (
    <div>
      <GetDataInGroup show={true} type='subject' />
      <GetDataInGroup show={false} type='group' />
    </div>
  )
}

export default Group
